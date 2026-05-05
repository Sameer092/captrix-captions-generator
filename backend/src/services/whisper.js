import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { devToHinglish, hasDevanagari } from '../utils/transliterate.js';

/**
 * Run whisper.cpp on a 16kHz mono WAV and return parsed segments.
 *
 * whisper.cpp can output JSON natively (`-oj`) which we read after the run.
 * On Apple Silicon the binary should be built with `WHISPER_METAL=1` — see
 * scripts/setup-whisper.sh.
 *
 * @param {string} wavPath
 * @param {{language?: string, threads?: number}} opts
 */
export const runWhisper = (wavPath, opts = {}) =>
  new Promise((resolve, reject) => {
    const bin = process.env.WHISPER_BIN;
    const model = process.env.WHISPER_MODEL;
    if (!bin || !fs.existsSync(bin)) {
      return reject(
        new Error(
          `WHISPER_BIN not found at "${bin}". Run scripts/setup-whisper.sh first.`
        )
      );
    }
    if (!model || !fs.existsSync(model)) {
      return reject(
        new Error(
          `WHISPER_MODEL not found at "${model}". Run scripts/setup-whisper.sh first.`
        )
      );
    }

    const language =
      opts.language || process.env.WHISPER_LANGUAGE || 'auto';
    const threads = String(
      opts.threads || process.env.WHISPER_THREADS || 6
    );
    const transliterate =
      String(process.env.TRANSLITERATE || '').toLowerCase() === 'true';

    const outBase = path.join(
      path.dirname(wavPath),
      path.basename(wavPath, path.extname(wavPath))
    );

    // -ml 1 + -sow forces whisper to emit ONE WORD PER SEGMENT with the
    // word's true start/end timestamps (instead of sentence-level chunks
    // we then have to interpolate inside). Captions stay in sync with the
    // audio even when Whisper would otherwise round sentence boundaries
    // out to the nearest pause.
    const args = [
      '-m', model,
      '-f', wavPath,
      '-l', language,
      '-t', threads,
      '-oj',           // write JSON next to the WAV
      '-of', outBase,  // base name for the output files
      '-ml', '1',      // max segment length: 1 char (with -sow ⇒ 1 word/seg)
      '-sow',          // split on word boundary
      '-pp',           // print progress to stderr
    ];

    // An initial-prompt biases Whisper's vocabulary. For Hinglish (code-
    // switched Hindi+English) speech, seeding common Hinglish particles
    // dramatically reduces hallucination.
    if (process.env.WHISPER_PROMPT) {
      args.push('--prompt', process.env.WHISPER_PROMPT);
    }

    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });

    let stderr = '';
    child.stderr.on('data', (b) => {
      stderr += b.toString();
    });

    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        return reject(
          new Error(`whisper exited with code ${code}\n${stderr}`)
        );
      }
      const jsonPath = `${outBase}.json`;
      if (!fs.existsSync(jsonPath)) {
        return reject(new Error(`whisper finished but JSON not found at ${jsonPath}`));
      }
      try {
        const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        const segments = (raw.transcription || raw.segments || []).map(
          (s, i) => {
            const original = (s.text || '').trim();
            const text =
              transliterate && hasDevanagari(original)
                ? devToHinglish(original)
                : original;
            return {
              id: `seg_${i}`,
              startMs: parseTimeMs(s.timestamps?.from ?? s.t0 ?? s.start),
              endMs: parseTimeMs(s.timestamps?.to ?? s.t1 ?? s.end),
              text,
            };
          }
        ).filter((s) => s.text);
        const detectedLang = raw.result?.language || raw.language || 'auto';
        resolve({ language: detectedLang, segments, raw });
      } catch (e) {
        reject(e);
      }
    });
  });

/**
 * whisper.cpp's JSON sometimes uses "00:00:01,234" strings, sometimes
 * centiseconds (t0 / t1 in 10ms units). Handle both.
 */
const parseTimeMs = (val) => {
  if (val == null) return 0;
  if (typeof val === 'number') return val * 10; // centiseconds → ms
  // "HH:MM:SS,ms" or "HH:MM:SS.ms"
  const m = String(val).match(/(\d+):(\d+):(\d+)[.,](\d+)/);
  if (!m) return 0;
  const [, h, mm, s, ms] = m;
  return (
    Number(h) * 3600_000 +
    Number(mm) * 60_000 +
    Number(s) * 1000 +
    Number(ms.padEnd(3, '0').slice(0, 3))
  );
};
