import fs from 'node:fs';
import admin from 'firebase-admin';

let initialized = false;
let enabled = false;

const init = () => {
  if (initialized) return;
  initialized = true;
  const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (sa && fs.existsSync(sa)) {
    const serviceAccount = JSON.parse(fs.readFileSync(sa, 'utf8'));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    enabled = true;
    console.log('[captrix] Firebase Admin initialized — auth verification ON');
  } else {
    console.log(
      '[captrix] FIREBASE_SERVICE_ACCOUNT not set — auth verification DISABLED (dev mode)'
    );
  }
};

/**
 * Verify the Bearer token if Firebase Admin is configured. In dev mode
 * (no service account), this middleware is a no-op so you can iterate
 * quickly. Always configure auth before exposing the backend publicly.
 */
export const verifyFirebaseToken = async (req, res, next) => {
  init();
  if (!enabled) return next();

  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'missing_token' });

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (e) {
    res.status(401).json({ error: 'invalid_token', detail: String(e?.message ?? e) });
  }
};
