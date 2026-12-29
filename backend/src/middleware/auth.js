const { jwtVerify, SignJWT } = require('jose');

// Never fall back to a known secret: if ADMIN_SESSION_SECRET is unset, use an
// ephemeral per-process secret (sessions reset on restart) and warn loudly.
if (!process.env.ADMIN_SESSION_SECRET) {
  console.warn('[auth] ADMIN_SESSION_SECRET is not set; using an ephemeral secret. Set it in .env.local.');
}
const secret = new TextEncoder().encode(
  process.env.ADMIN_SESSION_SECRET || require('crypto').randomBytes(32).toString('hex')
);

const COOKIE_NAME = 'westerncf_session';

async function signSession(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}

async function verifySession(token) {
  const { payload } = await jwtVerify(token, secret);
  return payload;
}

function sessionCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  };
}

async function requireAuth(req, res, next) {
  const token = req.cookies[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  try {
    req.user = await verifySession(token);
    next();
  } catch {
    res.clearCookie(COOKIE_NAME, { path: '/' });
    return res.status(401).json({ error: 'Invalid session' });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}

module.exports = {
  signSession,
  verifySession,
  sessionCookieOptions,
  COOKIE_NAME,
  requireAuth,
  requireRole,
};
