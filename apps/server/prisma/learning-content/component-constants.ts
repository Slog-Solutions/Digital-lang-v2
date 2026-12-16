import { readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

/**
 * Reads literal constants written inside a .tsx component without running
 * it: the TypeScript parser builds the syntax tree and only plain literals
 * (strings, numbers, booleans, null, arrays, objects, spreads of other
 * constants, template strings without expressions) are evaluated.
 *
 * - a reference to another top-level constant in the same file is followed;
 * - an icon imported from lucide-react becomes its name ("Users"), so the
 *   screen can map it back to the icon component;
 * - an imported image/audio file becomes "ASSET:<path under src/>".
 * Anything else (function calls, JSX, props, state) is reported, and the
 * constant is not extracted.
 */

export interface ComponentConstants {
  values: Record<string, unknown>;
  /** constant name -> why it could not be read */
  problems: Record<string, string>;
  /** constant name -> JSON pointers that hold an icon name */
  icons: Record<string, string[]>;
}

class NotStatic extends Error {}

export function readComponentConstants(file: string, names: string[]): ComponentConstants {
  const src = readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const imports = new Map<string, { module: string; imported: string }>();
  const topLevel = new Map<string, ts.Expression>();
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st) && ts.isStringLiteral(st.moduleSpecifier) && st.importClause) {
      const mod = st.moduleSpecifier.text;
      if (st.importClause.name) imports.set(st.importClause.name.text, { module: mod, imported: 'default' });
      const nb = st.importClause.namedBindings;
      if (nb && ts.isNamedImports(nb))
        for (const el of nb.elements) imports.set(el.name.text, { module: mod, imported: (el.propertyName ?? el.name).text });
    }
    if (ts.isVariableStatement(st))
      for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && d.initializer) topLevel.set(d.name.text, d.initializer);
  }
  // constants declared inside function bodies (first occurrence wins)
  const inBody = new Map<string, ts.Expression>();
  const visit = (n: ts.Node, depth: number) => {
    if (ts.isVariableDeclaration(n) && depth > 0 && ts.isIdentifier(n.name) && n.initializer && !inBody.has(n.name.text)) inBody.set(n.name.text, n.initializer);
    const fn = ts.isFunctionDeclaration(n) || ts.isArrowFunction(n) || ts.isFunctionExpression(n);
    ts.forEachChild(n, (c) => visit(c, depth + (fn ? 1 : 0)));
  };
  visit(sf, 0);

  const srcRoot = file.replace(/\\/g, '/').replace(/\/src\/.*$/, '/src/');
  const resolving = new Set<string>();
  let iconPaths: string[] = [];

  const evalNode = (n: ts.Expression, pointer: string): unknown => {
    if (ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n) || ts.isTypeAssertionExpression(n)) return evalNode(n.expression, pointer);
    if (ts.isSatisfiesExpression(n)) return evalNode(n.expression, pointer);
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
    if (ts.isNumericLiteral(n)) return Number(n.text);
    if (n.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (n.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (n.kind === ts.SyntaxKind.NullKeyword) return null;
    if (ts.isPrefixUnaryExpression(n)) {
      const v = evalNode(n.operand, pointer);
      if (typeof v !== 'number') throw new NotStatic(`${pointer}: unary operator on a non-number`);
      if (n.operator === ts.SyntaxKind.MinusToken) return -v;
      if (n.operator === ts.SyntaxKind.PlusToken) return v;
      throw new NotStatic(`${pointer}: unsupported unary operator`);
    }
    if (ts.isTemplateExpression(n)) {
      let s = n.head.text;
      for (const span of n.templateSpans) {
        const v = evalNode(span.expression, pointer);
        if (typeof v !== 'string' && typeof v !== 'number') throw new NotStatic(`${pointer}: template expression is not a constant`);
        s += String(v) + span.literal.text;
      }
      return s;
    }
    if (ts.isArrayLiteralExpression(n)) {
      const out: unknown[] = [];
      n.elements.forEach((e) => {
        if (ts.isSpreadElement(e)) {
          const v = evalNode(e.expression, pointer);
          if (!Array.isArray(v)) throw new NotStatic(`${pointer}: spread of a non-array`);
          out.push(...v);
        } else out.push(evalNode(e, `${pointer}/${out.length}`));
      });
      return out;
    }
    if (ts.isObjectLiteralExpression(n)) {
      const out: Record<string, unknown> = {};
      for (const p of n.properties) {
        if (ts.isSpreadAssignment(p)) {
          const v = evalNode(p.expression, pointer);
          if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new NotStatic(`${pointer}: spread of a non-object`);
          Object.assign(out, v);
          continue;
        }
        let key: string;
        if (ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p)) {
          const nm = p.name;
          if (ts.isIdentifier(nm) || ts.isStringLiteral(nm) || ts.isNumericLiteral(nm)) key = nm.text;
          else throw new NotStatic(`${pointer}: computed property name`);
        } else throw new NotStatic(`${pointer}: method or accessor in object`);
        const childPointer = `${pointer}/${key.replace(/~/g, '~0').replace(/\//g, '~1')}`;
        out[key] = ts.isShorthandPropertyAssignment(p) ? evalIdentifier(p.name.text, childPointer) : evalNode(p.initializer, childPointer);
      }
      return out;
    }
    if (ts.isIdentifier(n)) return evalIdentifier(n.text, pointer);
    if (ts.isPropertyAccessExpression(n)) {
      const base = evalNode(n.expression, pointer);
      if (typeof base === 'object' && base !== null && n.name.text in base) return (base as Record<string, unknown>)[n.name.text];
      throw new NotStatic(`${pointer}: property access on a non-constant`);
    }
    throw new NotStatic(`${pointer}: ${ts.SyntaxKind[n.kind]} is not a constant value`);
  };

  const evalIdentifier = (name: string, pointer: string): unknown => {
    if (name === 'undefined') return undefined;
    const imp = imports.get(name);
    if (imp) {
      if (imp.module === 'lucide-react') {
        iconPaths.push(pointer);
        return imp.imported;
      }
      if (/\.(png|jpe?g|gif|webp|svg|mp3|mp4|wav|ogg|webm)$/i.test(imp.module)) {
        const abs = path.resolve(path.dirname(file), imp.module).replace(/\\/g, '/');
        return 'ASSET:' + (abs.startsWith(srcRoot) ? abs.slice(srcRoot.length) : abs);
      }
      throw new NotStatic(`${pointer}: "${name}" is imported from ${imp.module}`);
    }
    const init = topLevel.get(name);
    if (!init) throw new NotStatic(`${pointer}: "${name}" is not a top-level constant of this file`);
    if (resolving.has(name)) throw new NotStatic(`${pointer}: "${name}" refers to itself`);
    resolving.add(name);
    try {
      return evalNode(init, pointer);
    } finally {
      resolving.delete(name);
    }
  };

  const result: ComponentConstants = { values: {}, problems: {}, icons: {} };
  for (const name of names) {
    const init = topLevel.get(name) ?? inBody.get(name);
    if (!init) {
      result.problems[name] = 'not declared in this file';
      continue;
    }
    iconPaths = [];
    try {
      result.values[name] = evalNode(init, '');
      if (iconPaths.length) result.icons[name] = iconPaths;
    } catch (e) {
      if (e instanceof NotStatic) result.problems[name] = e.message;
      else throw e;
    }
  }
  return result;
}
