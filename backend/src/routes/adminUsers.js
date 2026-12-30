const express = require('express');
const bcrypt = require('bcryptjs');
const { collections } = require('../config/db');
const { requireAuth, requireRole, signSession, sessionCookieOptions, COOKIE_NAME } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const docs = await cols.adminUsers.find({});
    return res.json(docs.map((d) => ({ id: d._id, name: d.name, email: d.email, role: d.role, createdAt: d.createdAt })));
  } catch (err) {
    next(err);
  }
});

router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const { name, email } = req.body || {};
    if (!name || !String(name).trim()) return res.status(400).json({ error: 'Name is required' });
    if (!email || !String(email).trim()) return res.status(400).json({ error: 'Email is required' });
    const nameTrimmed = String(name).trim();
    const emailNorm = String(email).toLowerCase().trim();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(emailNorm)) return res.status(400).json({ error: 'Invalid email address' });
    const cols = await collections();
    const existing = await cols.adminUsers.findOne({ email: emailNorm });
    if (existing && String(existing._id) !== String(req.user.sub)) {
      return res.status(409).json({ error: 'Email already in use' });
    }
    await cols.adminUsers.updateOne(
      { _id: req.user.sub },
      { $set: { name: nameTrimmed, email: emailNorm, updatedAt: new Date().toISOString() } }
    );
    const user = await cols.adminUsers.findOne({ _id: req.user.sub });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const token = await signSession({
      sub: user._id,
      email: user.email,
      name: user.name,
      role: user.role || 'editor',
    });
    res.cookie(COOKIE_NAME, token, sessionCookieOptions(req));
    return res.json({ id: user._id, name: user.name, email: user.email, role: user.role || 'editor' });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ error: 'name, email, password required' });
    const cols = await collections();
    const existing = await cols.adminUsers.findOne({ email: String(email).toLowerCase() });
    if (existing) return res.status(409).json({ error: 'Email already in use' });
    const now = new Date().toISOString();
    const doc = {
      _id: 'admin-' + Date.now(),
      name,
      email: String(email).toLowerCase(),
      passwordHash: await bcrypt.hash(String(password), 10),
      role: role || 'editor',
      createdAt: now,
    };
    await cols.adminUsers.insertOne(doc);
    return res.json({ id: doc._id, name: doc.name, email: doc.email, role: doc.role, createdAt: doc.createdAt });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const cols = await collections();
    await cols.adminUsers.deleteOne({ _id: id });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
