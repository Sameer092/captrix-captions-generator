import { z } from 'zod';

const MAX_MS = 6 * 60 * 60 * 1000;

const ms = z.number().finite().min(0).max(MAX_MS);
const msField = z.coerce.number().int().min(0).max(MAX_MS).catch(0);
const hex = z.string().regex(/^#?[0-9a-fA-F]{6}$/);
const position = z.enum(['top', 'middle', 'bottom']);
const customPosition = z.object({
  xPct: z.number().min(0).max(1),
  yPct: z.number().min(0).max(1),
});

const jsonField = (schema, fallback) =>
  z.preprocess((value, ctx) => {
    if (value === undefined || value === '') return fallback;
    if (typeof value !== 'string') return value;
    try {
      return JSON.parse(value);
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Invalid JSON' });
      return z.NEVER;
    }
  }, schema);

const segment = z.object({
  id: z.string().max(64).optional(),
  startMs: ms,
  endMs: ms,
  text: z.string().max(2000),
  position: position.nullish(),
  customPosition: customPosition.nullish(),
});

const word = z.object({
  id: z.string().max(64).optional(),
  startMs: ms,
  endMs: ms,
  text: z.string().max(200),
  position: position.nullish(),
  customPosition: customPosition.nullish(),
});

const style = z.object({
  preset: z.string().max(40).optional(),
  fontFamily: z
    .string()
    .regex(/^[A-Za-z0-9 _-]{1,60}$/)
    .optional(),
  fontSize: z.enum(['xs', 'sm', 'md', 'lg', 'xl']).optional(),
  position: position.optional(),
  animation: z.string().max(20).optional(),
  highlightColor: hex.optional(),
  baseColor: hex.optional(),
  outlineColor: hex.optional(),
  showBox: z.boolean().optional(),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  customPosition: customPosition.nullish(),
});

const cut = z.object({ startMs: ms, endMs: ms });

export const exportSchema = z.object({
  segments: jsonField(z.array(segment).min(1).max(5000), undefined),
  words: jsonField(z.array(word).max(60000), []),
  style: jsonField(style.nullable(), null),
  cuts: jsonField(z.array(cut).max(200), []),
  wordsPerCaption: z.coerce.number().int().min(0).max(20).catch(0),
  trimStartMs: msField,
  trimEndMs: msField,
  autoEmoji: z
    .string()
    .optional()
    .transform((v) => String(v ?? '').toLowerCase() === 'true'),
});

export const transcribeSchema = z.object({
  language: z
    .string()
    .regex(/^([a-z]{2,3}|auto)$/)
    .optional(),
  captionStartMs: msField,
  captionEndMs: msField,
});
