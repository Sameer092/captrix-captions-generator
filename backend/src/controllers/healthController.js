import fs from 'node:fs';

const exists = (file) => Boolean(file) && fs.existsSync(file);

export const createHealthController = ({ queues }) => (_req, res) => {
  res.json({
    ok: true,
    service: 'captrix-backend',
    time: new Date().toISOString(),
    whisper: {
      binExists: exists(process.env.WHISPER_BIN),
      modelExists: exists(process.env.WHISPER_MODEL),
    },
    queues: {
      transcribe: { active: queues.transcribe.active, pending: queues.transcribe.pending },
      export: { active: queues.export.active, pending: queues.export.pending },
    },
  });
};
