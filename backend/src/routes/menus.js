const express = require('express');
const { collections } = require('../config/db');
const { DEFAULT_NAV, DEFAULT_FOOTER_COLUMNS } = require('../config/defaults');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const doc = await cols.menus.findOne({ _id: 'main' });
    return res.json(doc || { _id: 'main', nav: DEFAULT_NAV, footerColumns: DEFAULT_FOOTER_COLUMNS, navCustomized: false, footerCustomized: false });
  } catch (err) {
    next(err);
  }
});

router.put('/', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const cols = await collections();
    const existing = await cols.menus.findOne({ _id: 'main' });
    const merged = {
      _id: 'main',
      ...(existing || {}),
      ...body,
      updatedAt: new Date().toISOString(),
      navCustomized: body.navCustomized !== undefined ? body.navCustomized : true,
      footerCustomized: body.footerCustomized !== undefined ? body.footerCustomized : true,
    };
    if (existing) await cols.menus.updateOne({ _id: 'main' }, { $set: merged });
    else await cols.menus.insertOne(merged);
    return res.json(merged);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
