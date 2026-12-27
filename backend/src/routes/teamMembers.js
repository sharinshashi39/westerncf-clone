const express = require('express');
const { randomUUID } = require('crypto');
const { collections } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const docs = await cols.teamMembers.find({}, { sort: { order: 1 } });
    return res.json(docs);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    if (!body.name || !String(body.name).trim()) {
      return res.status(400).json({ error: 'Member name is required' });
    }
    const cols = await collections();
    const doc = {
      _id: 'member-' + randomUUID().slice(0, 8),
      name: String(body.name).trim(),
      designation: String(body.designation || '').trim(),
      photo: String(body.photo || '').trim(),
      bio: String(body.bio || '').trim(),
      email: String(body.email || '').trim(),
      phone: String(body.phone || '').trim(),
      teamIds: Array.isArray(body.teamIds) ? body.teamIds : [],
      teamOrders: body.teamOrders && typeof body.teamOrders === 'object' ? body.teamOrders : {},
      order: Number(body.order ?? 0),
      visible: body.visible !== false,
      createdAt: new Date().toISOString(),
    };
    await cols.teamMembers.insertOne(doc);
    return res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.put('/', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const { _id, ...rest } = body;
    if (!_id) return res.status(400).json({ error: '_id is required' });
    const cols = await collections();
    const update = { ...rest, updatedAt: new Date().toISOString() };
    if (update.order !== undefined) update.order = Number(update.order);
    await cols.teamMembers.updateOne({ _id }, { $set: update });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/', requireAuth, async (req, res, next) => {
  try {
    const id = req.query.id;
    if (!id) return res.status(400).json({ error: 'id is required' });
    const cols = await collections();
    await cols.teamMembers.deleteOne({ _id: id });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
