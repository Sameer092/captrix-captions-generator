import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const FFMPEG = process.env.FFMPEG_BIN?.trim() || 'ffmpeg';

/**
 * Run ffmpeg with an explicit argv array. We do NOT go through any wrapper
 * library — that way the args you see logged are exactly the args ffmpeg
 * receives. (fluent-ffmpeg has been observed to corrupt complex `-vf`
 * arguments on macOS; we sidestep it entirely.)
 */
const runFfmpeg = (args, label = 'ffmpeg') =>
  new Promise((resolve, reject) => {
    // Pretty-print the actual argv for the log. Anything containing a
    // space or filter-special char gets single-quoted so you can paste
    // the line into a shell verbatim and it'll still work.
    const printable = args
      .map((a) => (/[\s'"\\,:=&]/.test(a) ? `'${a.replace(/'/g, `'"'"'`)}'` : a))
      .join(' ');
    console.log(`[${label}] ${FFMPEG} ${printable}`);

    const child = spawn(FFMPEG, args, { stdio: ['ignore', 'pipe', 'pipe'] });

    let stderr = '';
    child.stderr.on('data', (b) => {
      stderr += b.toString();
    });

    child.on('error', (e) => {
      if (e.code === 'ENOENT') {
        reject(
          new Error(
            `ffmpeg not found at "${FFMPEG}". Install with: brew install ffmpeg`
          )
        );
      } else {
        reject(e);
      }
    });

    child.on('close', (code) => {
      if (code === 0) return resolve();
      // Last ~20 lines of stderr almost always contain the real error.
      const tail = stderr.split('\n').slice(-20).join('\n');
      reject(new Error(`ffmpeg exited with code ${code}\n${tail}`));
    });
  });

/**
 * Extract a 16kHz mono WAV from a video — what whisper.cpp expects.
 */
export const extractWav = async (videoPath, outDir) => {
  const wavPath = path.join(
    outDir,
    path.basename(videoPath, path.extname(videoPath)) + '.wav'
  );
  await runFfmpeg(
    [
      '-y',
      '-i', videoPath,
      '-ac', '1',
      '-ar', '16000',
      '-vn',
      '-acodec', 'pcm_s16le',
      '-f', 'wav',
      wavPath,
    ],
    'ffmpeg:extract'
  );
  return wavPath;
};

/**
 * Burn an ASS subtitle file into the video. Audio stream is copied
 * (bit-for-bit identical). Video is re-encoded once with x264 at near-
 * lossless settings.
 *
 * Two important details:
 *   1. We pass `-vf subtitles=filename=<path>` — using the explicit
 *      `filename=` key form. The bare `subtitles=<path>` form has been
 *      seen to confuse ffmpeg's filter parser when the path begins with
 *      a `/` because it tries to interpret "/Users/..." as an option name.
 *   2. The path is single-quoted with any embedded special chars escaped.
 *      ffmpeg's filter description parser treats `:` `,` `\` `'` `[` `]`
 *      as special even inside option values; quoting + backslash-escaping
 *      makes it bulletproof.
 */
export const burnSubtitles = async (
  videoPath,
  subtitlePath,
  outDir,
  { preset = 'slow', crf = 16, trimStartMs = 0, trimEndMs = 0 } = {}
) => {
  const outPath = path.join(outDir, `captrix-${Date.now()}.mp4`);

  // Escape characters that are special inside an ffmpeg filter value, then
  // wrap in single quotes. (Forward slashes are NOT special, but we keep
  // the path simple by escaping every shell-fragile character.)
  const escaped = subtitlePath
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/:/g, '\\:')
    .replace(/,/g, '\\,')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]');
  const vf = `subtitles=filename='${escaped}'`;

  // On Apple Silicon, prefer VideoToolbox hardware encoding by default —
  // it's 5-10× faster than libx264 on 4K @ 60fps with negligible quality
  // loss for our purpose (text overlay on a real-world video). Override
  // with FFMPEG_ENCODER=libx264 in .env to force CPU encoding.
  const encoder = process.env.FFMPEG_ENCODER || 'h264_videotoolbox';
  const codecArgs =
    encoder === 'libx264'
      ? [
          '-c:v', 'libx264',
          '-preset', preset,
          '-crf', String(crf),
          '-pix_fmt', 'yuv420p',
        ]
      : [
          '-c:v', 'h264_videotoolbox',
          // -q:v 50 ≈ visually lossless on VideoToolbox (range 1-100).
          '-q:v', String(process.env.VT_QUALITY || 60),
          '-pix_fmt', 'yuv420p',
        ];

  // Optional trim. ffmpeg accepts `-ss` BEFORE `-i` for fast keyframe seek.
  // We also pass `-accurate_seek` so the cut is sample-precise. The ASS file
  // has already been shifted to 0-relative timings (see utils/trim.js), so
  // captions stay aligned after the seek.
  const trimArgs = [];
  if (trimStartMs > 0) {
    trimArgs.push('-ss', (trimStartMs / 1000).toFixed(3));
  }
  if (trimEndMs > 0 && trimEndMs > trimStartMs) {
    const durationSec = (trimEndMs - trimStartMs) / 1000;
    trimArgs.push('-t', durationSec.toFixed(3));
  }

  try {
    await runFfmpeg(
      [
        '-y',
        '-accurate_seek',
        ...trimArgs,
        '-i', videoPath,
        '-vf', vf,
        ...codecArgs,
        // CRITICAL for lipsync on phone-recorded video: phones (Samsung
        // especially) record variable-frame-rate streams. Without this
        // flag the subtitles filter + encoder rebuild frame timing in a
        // way that drifts vs. the (unmodified, copied) audio stream.
        // `passthrough` keeps every input frame's PTS verbatim so audio
        // and video stay locked.
        '-fps_mode', 'passthrough',
        '-movflags', '+faststart',
        '-c:a', 'copy',
        outPath,
      ],
      'ffmpeg:burn'
    );
  } catch (e) {
    if (fs.existsSync(outPath)) {
      try {
        fs.unlinkSync(outPath);
      } catch {}
    }
    throw e;
  }

  return outPath;
};
