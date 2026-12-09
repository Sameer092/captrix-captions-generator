import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { FONTS } from '../config/paths.js';

const FFMPEG = process.env.FFMPEG_BIN?.trim() || 'ffmpeg';

const runFfmpeg = (args, label = 'ffmpeg') =>
  new Promise((resolve, reject) => {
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
        reject(new Error(`ffmpeg not found at "${FFMPEG}". Install with: brew install ffmpeg`));
      } else {
        reject(e);
      }
    });

    child.on('close', (code) => {
      if (code === 0) return resolve();
      const tail = stderr.split('\n').slice(-20).join('\n');
      reject(new Error(`ffmpeg exited with code ${code}\n${tail}`));
    });
  });

export const extractWav = async (
  videoPath,
  outDir,
  { captionStartMs = 0, captionEndMs = 0 } = {},
) => {
  const wavPath = path.join(outDir, `${path.basename(videoPath, path.extname(videoPath))}.wav`);
  const trimArgs = [];
  if (captionStartMs > 0) {
    trimArgs.push('-ss', (captionStartMs / 1000).toFixed(3));
  }
  if (captionEndMs > 0 && captionEndMs > captionStartMs) {
    trimArgs.push('-t', ((captionEndMs - captionStartMs) / 1000).toFixed(3));
  }
  await runFfmpeg(
    [
      '-y',
      '-accurate_seek',
      ...trimArgs,
      '-i', videoPath,
      '-ac', '1',
      '-ar', '16000',
      '-vn',
      '-acodec', 'pcm_s16le',
      '-f', 'wav',
      wavPath,
    ],
    'ffmpeg:extract',
  );
  return wavPath;
};

export const burnSubtitles = async (
  videoPath,
  subtitlePath,
  outDir,
  { preset = 'slow', crf = 16, trimStartMs = 0, trimEndMs = 0, keptRanges = null } = {},
) => {
  const outPath = path.join(outDir, `captrix-${crypto.randomUUID()}.mp4`);

  const escaped = subtitlePath
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/:/g, '\\:')
    .replace(/,/g, '\\,')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]');

  const fontsDir = FONTS;
  const escapeFilterArg = (s) =>
    s
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/:/g, '\\:')
      .replace(/,/g, '\\,')
      .replace(/\[/g, '\\[')
      .replace(/\]/g, '\\]');
  let fontsdirArg = '';
  try {
    if (
      fs.existsSync(fontsDir) &&
      fs.readdirSync(fontsDir).some((f) => f.toLowerCase().endsWith('.ttf'))
    ) {
      fontsdirArg = `:fontsdir='${escapeFilterArg(fontsDir)}'`;
    }
  } catch {
    fontsdirArg = '';
  }
  const vf = `subtitles=filename='${escaped}'${fontsdirArg}`;

  const encoder = process.env.FFMPEG_ENCODER || 'h264_videotoolbox';
  const codecArgs =
    encoder === 'libx264'
      ? ['-c:v', 'libx264', '-preset', preset, '-crf', String(crf), '-pix_fmt', 'yuv420p']
      : [
          '-c:v', 'h264_videotoolbox',
          '-q:v', String(process.env.VT_QUALITY || 60),
          '-pix_fmt', 'yuv420p',
        ];

  if (
    Array.isArray(keptRanges) &&
    keptRanges.length > 0 &&
    !(keptRanges.length === 1 && keptRanges[0].startMs === 0)
  ) {
    const parts = [];
    keptRanges.forEach((r, i) => {
      const s = (r.startMs / 1000).toFixed(3);
      const e = (r.endMs / 1000).toFixed(3);
      parts.push(`[0:v]trim=${s}:${e},setpts=PTS-STARTPTS[v${i}]`);
      parts.push(`[0:a]atrim=${s}:${e},asetpts=PTS-STARTPTS[a${i}]`);
    });
    const concatInputs = keptRanges.map((_, i) => `[v${i}][a${i}]`).join('');
    parts.push(`${concatInputs}concat=n=${keptRanges.length}:v=1:a=1[vc][ac]`);
    parts.push(`[vc]${vf}[vout]`);
    const filterComplex = parts.join(';');

    try {
      await runFfmpeg(
        [
          '-y',
          '-i', videoPath,
          '-filter_complex', filterComplex,
          '-map', '[vout]',
          '-map', '[ac]',
          ...codecArgs,
          '-c:a', 'aac',
          '-b:a', '192k',
          '-movflags', '+faststart',
          outPath,
        ],
        'ffmpeg:burn-cuts',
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
  }

  const trimArgs = [];
  if (trimStartMs > 0) {
    trimArgs.push('-ss', (trimStartMs / 1000).toFixed(3));
  }
  if (trimEndMs > 0 && trimEndMs > trimStartMs) {
    trimArgs.push('-t', ((trimEndMs - trimStartMs) / 1000).toFixed(3));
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
        '-fps_mode', 'passthrough',
        '-movflags', '+faststart',
        '-c:a', 'copy',
        outPath,
      ],
      'ffmpeg:burn',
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
