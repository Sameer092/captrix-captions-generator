import fs from 'node:fs';

const toBool = (value) => String(value ?? '').trim().toLowerCase() === 'true';

const toInt = (value, fallback, min, max) => {
  const n = parseInt(value, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

const projectIdFromServiceAccount = (file) => {
  if (!file || !fs.existsSync(file)) return '';
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')).project_id || '';
  } catch {
    return '';
  }
};

export const loadConfig = (env = process.env) => {
  const projectId =
    (env.FIREBASE_PROJECT_ID || '').trim() ||
    projectIdFromServiceAccount((env.FIREBASE_SERVICE_ACCOUNT || '').trim());
  const allowUnauthenticated = toBool(env.ALLOW_UNAUTHENTICATED);

  if (!projectId && !allowUnauthenticated) {
    throw new Error(
      'Auth is not configured. Set FIREBASE_PROJECT_ID in backend/.env so ID tokens can be verified, ' +
        'or set ALLOW_UNAUTHENTICATED=true to run without sign-in checks on a trusted network.',
    );
  }

  return {
    port: toInt(env.PORT, 4000, 1, 65535),
    host: (env.HOST || '0.0.0.0').trim(),
    projectId,
    allowUnauthenticated: !projectId && allowUnauthenticated,
    corsOrigins: (env.CORS_ORIGINS || '')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    maxUploadMb: toInt(env.MAX_UPLOAD_MB, 500, 1, 4096),
    rateLimitPerMinute: toInt(env.RATE_LIMIT_PER_MINUTE, 10, 1, 1000),
    maxQueued: toInt(env.MAX_QUEUED_JOBS, 10, 1, 1000),
    outputTtlMinutes: toInt(env.OUTPUT_TTL_MINUTES, 60, 1, 1440),
  };
};
