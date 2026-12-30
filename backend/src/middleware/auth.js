const { jwtVerify, SignJWT } = require('jose');

// Never fall back to a known secret: if ADMIN_SESSION_SECRET is unset, use an
// ephemeral per-process secret (sessions reset on restart) and warn loudly.
if (!process.env.ADMIN_SESSION_SECRET) {
  const msg = process.env.NODE_ENV === 'production'
    ? '[auth] CRITICAL: ADMIN_SESSION_SECRET is not set in production; sessions will reset on restart!'
    : '[auth] ADMIN_SESSION_SECRET is not set; using an ephemeral secret. Set it in .env.local.';
  console.error(msg);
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

function isHttpsRequest(req) {
  if (process.env.NODE_ENV === 'production') return true;
  if (!req) return false;
  return Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
}

function sessionCookieOptions(req) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(req),
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  };
}

function clearSessionCookieOptions(req) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(req),
    path: '/',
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
    res.clearCookie(COOKIE_NAME, clearSessionCookieOptions(req));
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
  clearSessionCookieOptions,
  COOKIE_NAME,
  requireAuth,
  requireRole,
};
