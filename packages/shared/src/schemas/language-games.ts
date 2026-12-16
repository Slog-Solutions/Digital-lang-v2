import { z } from 'zod';

export const zLanguageGameStatus = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);

const zBooleanQueryFlag = z.preprocess(
  (v) => {
    if (typeof v === 'boolean') return v;
    if (v === 'true' || v === '1') return true;
    if (v === 'false' || v === '0') return false;
    return undefined;
  },
  z.boolean().optional(),
);

export const zLanguageGamesQuery = z.object({
  language: z.string().trim().min(1).max(16).optional(),
  category: z.string().trim().min(1).max(64).optional(),
  level: z.string().trim().min(1).max(32).optional(),
  q: z.string().trim().max(120).optional(),
  includeDrafts: zBooleanQueryFlag,
});
export type LanguageGamesQuery = z.infer<typeof zLanguageGamesQuery>;

export const zLanguageGameDetailQuery = z.object({
  includeDrafts: zBooleanQueryFlag,
});
export type LanguageGameDetailQuery = z.infer<typeof zLanguageGameDetailQuery>;

export const zUpdateLanguageGameStatusDto = z.object({
  status: zLanguageGameStatus,
});
export type UpdateLanguageGameStatusDto = z.infer<typeof zUpdateLanguageGameStatusDto>;

export const zRecordLanguageGameProgressDto = z.object({
  submissionId: z
    .string()
    .trim()
    .min(1, 'submissionId is required')
    .max(128, 'submissionId must be at most 128 characters')
    .regex(/^[A-Za-z0-9._:-]+$/, 'submissionId contains invalid characters'),
  score: z.coerce.number().int().min(0).max(10_000_000).default(0),
  totalQuestions: z.coerce.number().int().min(0).max(100_000).default(0),
  correctAnswers: z.coerce.number().int().min(0).max(100_000).default(0),
  wrongAnswers: z.coerce.number().int().min(0).max(100_000).default(0),
  maxStreak: z.coerce.number().int().min(0).max(100_000).default(0),
  durationSec: z.coerce.number().int().min(0).max(86_400).default(0),
  difficulty: z.string().trim().min(1).max(64).nullish(),
  mode: z.string().trim().min(1).max(64).nullish(),
  metadata: z
    .record(z.string(), z.unknown())
    .optional()
    .refine((v) => !v || JSON.stringify(v).length <= 8192, {
      message: 'Metadata payload exceeds maximum allowed size',
    }),
});
export type RecordLanguageGameProgressDto = z.infer<typeof zRecordLanguageGameProgressDto>;
