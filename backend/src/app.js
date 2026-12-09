import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { ensureDirs } from './config/paths.js';
import { createAuth, createFirebaseVerifier } from './middleware/auth.js';
import { createUpload } from './middleware/upload.js';
import { createJobLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { JobQueue } from './services/queue.js';
import { OutputRegistry } from './services/outputs.js';
import { extractWav, burnSubtitles } from './services/ffmpeg.js';
import { runWhisper } from './services/whisper.js';
import { createHealthRouter } from './routes/health.js';
import { createTranscribeRouter } from './routes/transcribe.js';
import { createExportRouter } from './routes/export.js';
import { createFilesRouter } from './routes/files.js';

export const createApp = (config, overrides = {}) => {
  ensureDirs();

  const media = overrides.media ?? { extractWav, runWhisper, burnSubtitles };
  const verifyToken =
    overrides.verifyToken ??
    (config.allowUnauthenticated ? null : createFirebaseVerifier(config.projectId));

  const queues = {
    transcribe: new JobQueue('transcribe', 1, config.maxQueued),
    export: new JobQueue('export', 2, config.maxQueued),
  };
  const outputs = new OutputRegistry(config.outputTtlMinutes * 60 * 1000);
  const auth = createAuth({ allowUnauthenticated: config.allowUnauthenticated, verifyToken });
  const limiter = createJobLimiter(config);
  const upload = createUpload(config);

  const app = express();
  app.locals.outputs = outputs;
  app.use(helmet());
  if (config.corsOrigins.length > 0) app.use(cors({ origin: config.corsOrigins }));
  app.use(express.json({ limit: '100kb' }));

  app.use('/health', createHealthRouter({ queues }));
  app.use('/transcribe', createTranscribeRouter({ auth, limiter, upload, queues, media }));
  app.use('/export', createExportRouter({ auth, limiter, upload, queues, media, outputs }));
  app.use('/files', createFilesRouter({ auth, outputs }));

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
