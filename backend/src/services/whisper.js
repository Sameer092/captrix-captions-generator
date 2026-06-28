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
    // Default: word-level segments (good timing). Set
    // WHISPER_WORD_LEVEL=false in .env to use sentence-level — sometimes
    // helps when the prompt isn't sticking across the tight 1-word windows.
    const wordLevel =
      String(process.env.WHISPER_WORD_LEVEL ?? 'true').toLowerCase() !==
      'false';

    const outBase = path.join(
      path.dirname(wavPath),
      path.basename(wavPath, path.extname(wavPath))
    );

    const args = [
      '-m', model,
      '-f', wavPath,
      '-l', language,
      '-t', threads,
      '-oj',           // write JSON next to the WAV
      '-of', outBase,  // base name for the output files
      '-pp',           // print progress to stderr
    ];

    if (wordLevel) {
      // -ml 1 + -sow forces ONE WORD PER SEGMENT with the word's true
      // start/end timestamps. Captions stay in sync with the audio.
      args.push('-ml', '1', '-sow');
    }

    const prompt = process.env.WHISPER_PROMPT || '';
    if (prompt) args.push('--prompt', prompt);

    // -------- diagnostic logging --------
    const promptHasDevanagari = /[ऀ-ॿ]/.test(prompt);
    const promptHasLatin = /[a-zA-Z]/.test(prompt);
    console.log(`[whisper] model=${path.basename(model)}`);
    console.log(`[whisper] language=${language} threads=${threads}`);
    console.log(`[whisper] wordLevel=${wordLevel} transliterate=${transliterate}`);
    console.log(
      `[whisper] prompt.len=${prompt.length} ` +
        `devanagari=${promptHasDevanagari} latin=${promptHasLatin} ` +
        `preview="${prompt.slice(0, 60)}"`
    );
    if (prompt && promptHasLatin && !promptHasDevanagari && language === 'hi') {
      console.log(
        '[whisper] ⚠️  Latin-only prompt with -l hi will likely make Whisper TRANSLATE Hindi→English. Use a Devanagari prompt or set WHISPER_PROMPT= (empty).'
      );
    }
    // ------------------------------------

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
        const rawList = raw.transcription || raw.segments || [];

        // -------- diagnostic: show raw whisper output BEFORE transliteration --------
        const sample = rawList
          .slice(0, 8)
          .map((s) => (s.text || '').trim())
          .filter(Boolean);
        const joined = sample.join(' ');
        const rawHasDevanagari = /[ऀ-ॿ]/.test(joined);
        const rawHasLatin = /[a-zA-Z]/.test(joined);
        console.log(`[whisper] raw segments: ${rawList.length}`);
        console.log(
          `[whisper] raw sample: devanagari=${rawHasDevanagari} latin=${rawHasLatin}`
        );
        console.log(
          `[whisper] raw sample text: "${joined.slice(0, 160).replace(/\n/g, ' ')}"`
        );
        if (rawHasLatin && !rawHasDevanagari && transliterate) {
          console.log(
            '[whisper] ⚠️  Whisper output is Latin-only — looks like translation, not transcription. ' +
              'Check that WHISPER_PROMPT is in Devanagari (or empty), and that backend was restarted after edit.'
          );
        }
        // ---------------------------------------------------------------------------

        const segments = rawList
          .map((s, i) => {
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
          })
          .filter((s) => s.text);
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
