import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import type { CatalogTag, CatalogUnit } from './types';
import type { Worksheet } from './writing/worksheets';

export interface BackchainSet {
  key: string;
  title: string;
  cefr: 'A2' | 'B1' | 'B2';
  sentences: string[];
  topic?: string;
}

interface A2Pathway {
  A2_GRAMMAR_UNIT: CatalogUnit;
  A2_GRAMMAR_TAGS: Record<string, CatalogTag>;
  A2_LISTENING_UNIT: CatalogUnit;
  A2_LISTENING_TAGS: Record<string, CatalogTag>;
  A2_SPEAKING_UNIT: CatalogUnit;
  A2_BACKCHAIN_SETS: BackchainSet[];
  A2_READING_UNITS: CatalogUnit[];
  A2_VOCAB_TAGS: Record<string, CatalogTag>;
  A2_WORKSHEETS: Worksheet[];
}

// The private pathway is absent from Git checkouts. A partial or broken
// installation must still fail, so only the missing directory is optional.
function loadPathway(): A2Pathway | undefined {
  if (!existsSync(join(__dirname, 'a2'))) return undefined;

  const load = createRequire(__filename);
  // Vitest runs the catalog from source. Its transform does not cover require().
  if (__filename.endsWith('.ts')) {
    const { require: loadTs } = load('tsx/cjs/api') as typeof import('tsx/cjs/api');
    return { ...loadTs('./a2/index.ts', __filename), ...loadTs('./a2/worksheets.ts', __filename) };
  }
  return { ...load('./a2/index.js'), ...load('./a2/worksheets.js') };
}

export const a2 = loadPathway();
