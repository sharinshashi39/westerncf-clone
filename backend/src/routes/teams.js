const express = require('express');
const { randomUUID } = require('crypto');
const { collections } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const docs = await cols.teams.find({}, { sort: { order: 1 } });
    return res.json(docs);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    if (!body.name || !String(body.name).trim()) {
      return res.status(400).json({ error: 'Team name is required' });
    }
    const cols = await collections();
    const doc = {
      _id: 'team-' + randomUUID().slice(0, 8),
      name: String(body.name).trim(),
      order: Number(body.order ?? 0),
      visible: body.visible !== false,
      createdAt: new Date().toISOString(),
    };
    await cols.teams.insertOne(doc);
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
    await cols.teams.updateOne({ _id }, { $set: update });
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
    await cols.teams.deleteOne({ _id: id });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
