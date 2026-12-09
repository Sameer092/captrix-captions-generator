import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { UPLOADS, ensureDirs } from '../config/paths.js';

const EXTENSIONS = new Set(['.mp4', '.mov', '.m4v', '.webm', '.mkv', '.3gp', '.avi']);

export class UnsupportedMediaError extends Error {}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureDirs();
    cb(null, UPLOADS);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `${crypto.randomUUID()}${EXTENSIONS.has(ext) ? ext : '.mp4'}`);
  },
});

export const createUpload = ({ maxUploadMb }) =>
  multer({
    storage,
    limits: {
      fileSize: maxUploadMb * 1024 * 1024,
      files: 1,
      fields: 20,
      fieldSize: 5 * 1024 * 1024,
    },
    fileFilter: (_req, file, cb) => {
      if (/^video\//.test(file.mimetype)) cb(null, true);
      else cb(new UnsupportedMediaError('Only video files are accepted.'));
    },
  });
