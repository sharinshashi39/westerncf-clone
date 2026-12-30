const express = require('express');
const bcrypt = require('bcryptjs');
const { collections } = require('../config/db');
const { signSession, sessionCookieOptions, clearSessionCookieOptions, COOKIE_NAME, requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    const cols = await collections();
    const user = await cols.adminUsers.findOne({ email: String(email).toLowerCase() });
    if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = await signSession({
      sub: user._id,
      email: user.email,
      name: user.name,
      role: user.role || 'editor',
    });
    res.cookie(COOKIE_NAME, token, sessionCookieOptions(req));
    return res.json({
      ok: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role || 'editor' },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', requireAuth, (req, res) => {
  res.clearCookie(COOKIE_NAME, clearSessionCookieOptions(req));
  return res.json({ ok: true });
});

router.get('/me', requireAuth, async (req, res) => {
  return res.json({
    user: {
      id: req.user.sub,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

router.post('/change-password', requireAuth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password required' });
    }
    const cols = await collections();
    const user = await cols.adminUsers.findOne({ _id: req.user.sub });
    if (!user || !(await bcrypt.compare(String(currentPassword), user.passwordHash))) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    await cols.adminUsers.updateOne(
      { _id: req.user.sub },
      { $set: { passwordHash: await bcrypt.hash(String(newPassword), 10), updatedAt: new Date().toISOString() } }
    );
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Email required' });
  return res.json({ ok: true, message: 'If an account exists, a reset link has been sent.' });
});

module.exports = router;
