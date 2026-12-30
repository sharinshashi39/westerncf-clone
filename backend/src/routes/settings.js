const express = require('express');
const { collections } = require('../config/db');
const { DEFAULT_SETTINGS } = require('../config/defaults');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const doc = await cols.settings.findOne({ _id: 'main' });
    const out = { ...DEFAULT_SETTINGS, ...(doc || {}) };
    delete out.instagram; delete out.tiktok;
    return res.json(out);
  } catch (err) {
    next(err);
  }
});

router.put('/', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const cols = await collections();
    const existing = await cols.settings.findOne({ _id: 'main' });
    const merged = {
      _id: 'main',
      ...DEFAULT_SETTINGS,
      ...(existing || {}),
      ...body,
      updatedAt: new Date().toISOString(),
    };
    if (existing) await cols.settings.updateOne({ _id: 'main' }, { $set: merged });
    else await cols.settings.insertOne(merged);
    return res.json(merged);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
