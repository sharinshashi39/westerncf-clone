const express = require('express');
const { randomUUID } = require('crypto');
const { collections } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public form capture endpoint
router.post('/forms/submit', async (req, res, next) => {
  try {
    const body = req.body || {};
    const cols = await collections();
    const doc = {
      _id: 'lead-' + randomUUID().slice(0, 8),
      status: 'New',
      createdAt: new Date().toISOString(),
      page: body.page || '',
      formType: body.formType || 'Contact form',
      fields: body.fields || body,
    };
    await cols.leads.insertOne(doc);
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/leads', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const docs = await cols.leads.find({}, { sort: { createdAt: -1 } });
    return res.json(docs);
  } catch (err) {
    next(err);
  }
});

router.put('/leads', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const { _id, ...rest } = body;
    if (!_id) return res.status(400).json({ error: '_id is required' });
    const cols = await collections();
    await cols.leads.updateOne({ _id }, { $set: { ...rest, updatedAt: new Date().toISOString() } });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/leads', requireAuth, async (req, res, next) => {
  try {
    const id = req.query.id;
    if (!id) return res.status(400).json({ error: 'id is required' });
    const cols = await collections();
    await cols.leads.deleteOne({ _id: id });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
