const express = require('express');
const bcrypt = require('bcryptjs');
const { collections, dbMode } = require('../config/db');
const { createToken, getSession, setSessionCookie, clearSessionCookie } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const cols = await collections();
    const admin = await cols.adminUsers.findOne({ email: String(email).trim().toLowerCase() });
    if (!admin || !(await bcrypt.compare(String(password), admin.passwordHash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = await createToken(admin);
    setSessionCookie(req, res, token);
    return res.json({
      ok: true,
      session: { _id: admin._id, email: admin.email, name: admin.name, role: admin.role },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  return res.json({ ok: true });
});

router.get('/me', async (req, res, next) => {
  try {
    const session = await getSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });
    return res.json({ session, dbMode: await dbMode() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
