/**
 * Placeholder for a dataset that has not arrived from the server yet. Every
 * student screen renders inside <LearningContentGate>, so it is never read
 * in practice; if it were, the error names the dataset instead of failing
 * with "cannot read properties of undefined".
 */
export function notLoaded<T extends object>(name: string): T {
  return new Proxy({} as T, {
    get(_target, prop) {
      if (prop === Symbol.toStringTag) return `NotLoaded(${name})`;
      if (typeof prop === 'symbol' || prop === 'toJSON' || prop === 'then') return undefined;
      throw new Error(`${name} was read before the lesson content finished loading from the server`);
    },
  });
}
