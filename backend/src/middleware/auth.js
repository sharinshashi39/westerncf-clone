const { SignJWT, jwtVerify } = require('jose');
const { collections } = require('../config/db');

const COOKIE_NAME = 'wcf_admin_session';

function getSecret() {
  return new TextEncoder().encode(
    process.env.ADMIN_SESSION_SECRET || 'westerncf-default-session-secret-change-me'
  );
}

async function createToken(admin) {
  return new SignJWT({ sub: admin._id, email: admin.email, name: admin.name, role: admin.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecret());
}

async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload;
  } catch {
    return null;
  }
}

async function getSession(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload) return null;
  const cols = await collections();
  const admin = await cols.adminUsers.findOne({ _id: payload.sub });
  if (!admin) return null;
  return { _id: admin._id, email: admin.email, name: admin.name, role: admin.role };
}

async function requireAuth(req, res, next) {
  try {
    const session = await getSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });
    req.adminSession = session;
    next();
  } catch (err) {
    next(err);
  }
}

function setSessionCookie(req, res, token) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: Boolean(isHttps),
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });
}

function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, path: '/' });
}

module.exports = {
  COOKIE_NAME,
  createToken,
  getSession,
  requireAuth,
  setSessionCookie,
  clearSessionCookie,
};
