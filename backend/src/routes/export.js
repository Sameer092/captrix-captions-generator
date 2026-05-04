import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { uploadVideo } from '../middleware/upload.js';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { burnSubtitles } from '../services/ffmpeg.js';
import { segmentsToAss } from '../utils/ass.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');
const UPLOADS = path.join(ROOT, 'uploads');
const OUTPUTS = path.join(ROOT, 'outputs');

const router = Router();

router.post(
  '/',
  verifyFirebaseToken,
  uploadVideo.single('video'),
  async (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'no_video' });

    let segments;
    try {
      segments = JSON.parse(req.body.segments || '[]');
    } catch {
      return res.status(400).json({ error: 'invalid_segments' });
    }
    if (!Array.isArray(segments) || segments.length === 0) {
      return res.status(400).json({ error: 'segments_required' });
    }

    const jobDir = path.join(UPLOADS, `export-${Date.now()}`);
    fs.mkdirSync(jobDir, { recursive: true });
    const assPath = path.join(jobDir, 'captions.ass');
    fs.writeFileSync(assPath, segmentsToAss(segments), 'utf8');

    try {
      const out = await burnSubtitles(file.path, assPath, OUTPUTS);
      // strip absolute path; client downloads via /files/outputs/...
      const rel = '/files/outputs/' + path.basename(out);
      res.json({ file: rel });
    } catch (e) {
      console.error('[export] error:', e);
      res.status(500).json({ error: 'export_failed', detail: String(e?.message ?? e) });
    } finally {
      try {
        fs.rmSync(jobDir, { recursive: true, force: true });
      } catch {}
    }
  }
);

export default router;
