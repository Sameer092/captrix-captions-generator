import { createRemoteJWKSet, jwtVerify } from 'jose';

const JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

export const LOCAL_USER = { uid: 'local' };

export const createFirebaseVerifier = (projectId) => {
  const keys = createRemoteJWKSet(new URL(JWKS_URL));
  return async (token) => {
    const { payload } = await jwtVerify(token, keys, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      algorithms: ['RS256'],
    });
    if (!payload.sub) throw new Error('Token has no subject');
    return { uid: payload.sub, email: payload.email };
  };
};

export const createAuth = ({ allowUnauthenticated, verifyToken }) => async (req, res, next) => {
  if (allowUnauthenticated) {
    req.user = LOCAL_USER;
    return next();
  }

  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return res.status(401).json({ error: 'missing_token' });

  try {
    req.user = await verifyToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'invalid_token' });
  }
};
