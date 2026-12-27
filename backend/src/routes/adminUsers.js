const express = require('express');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');
const { collections } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const docs = await cols.adminUsers.find({});
    return res.json(docs.map(({ passwordHash, ...rest }) => rest));
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const email = String(body.email || '').trim().toLowerCase();
    if (!body.name || !email || !body.password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    const cols = await collections();
    const existing = await cols.adminUsers.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already exists' });

    const doc = {
      _id: 'admin-' + randomUUID().slice(0, 8),
      name: String(body.name).trim(),
      email,
      passwordHash: await bcrypt.hash(String(body.password), 10),
      role: body.role || 'admin',
      createdAt: new Date().toISOString(),
    };
    await cols.adminUsers.insertOne(doc);
    const { passwordHash, ...safe } = doc;
    return res.json(safe);
  } catch (err) {
    next(err);
  }
});

router.put('/', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const { _id, password, ...rest } = body;
    if (!_id) return res.status(400).json({ error: '_id is required' });
    const cols = await collections();
    const update = { ...rest, updatedAt: new Date().toISOString() };
    if (update.email) update.email = String(update.email).trim().toLowerCase();
    if (password && String(password).trim()) {
      update.passwordHash = await bcrypt.hash(String(password), 10);
    }
    await cols.adminUsers.updateOne({ _id }, { $set: update });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/', requireAuth, async (req, res, next) => {
  try {
    const id = req.query.id;
    if (!id) return res.status(400).json({ error: 'id is required' });
    if (id === req.adminSession._id) {
      return res.status(400).json({ error: 'Cannot delete the currently logged-in admin' });
    }
    const cols = await collections();
    await cols.adminUsers.deleteOne({ _id: id });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
