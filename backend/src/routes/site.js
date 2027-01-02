const express = require('express');
const { collections } = require('../config/db');
const { renderPage } = require('../services/render');

const router = express.Router();

router.get('/render/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const html = await renderPage(slug, cols, 'published', {
      tag: req.query && req.query.tag,
      category: req.query && req.query.category,
    });
    if (!html) {
      return res
        .status(404)
        .set('Content-Type', 'text/html; charset=utf-8')
        .send('<!DOCTYPE html><html><head><title>404</title></head><body><h1>404 Not Found</h1></body></html>');
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(html);
  } catch (err) {
    next(err);
  }
});

// Public, read-only access to a published page's structured document (title, seo,
// sections, group). Never exposes drafts or admin-only fields. Used by the
// Next.js public rendering path (Step B).
router.get('/page/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const doc = await cols.pages.findOne({ _id: slug });
    if (!doc || doc.status !== 'published') {
      return res.status(404).json({ error: 'Not found' });
    }
    const sections =
      Array.isArray(doc.publishedSections) && doc.publishedSections.length
        ? doc.publishedSections
        : (Array.isArray(doc.sections) ? doc.sections : []);
    return res.json({
      slug: doc._id,
      title: doc.title || doc._id,
      type: doc.type || 'page',
      group: doc.group || null,
      seo: doc.seo || {},
      sections,
      // Preserved baseline shell. Kept for fidelity during the migration; the
      // public rendering path will stop relying on these once sections are
      // converted to React components.
      shellHead: String(doc.shellHead || ''),
      shellTail: String(doc.shellTail || ''),
    });
  } catch (err) {
    next(err);
  }
});

// Public, read-only settings (logo, phone, WhatsApp, etc.) for the React public
// path. Never exposes admin-only data.
router.get('/settings', async (req, res, next) => {
  try {
    const cols = await collections();
    const { DEFAULT_SETTINGS } = require('../config/defaults');
    const doc = await cols.settings.findOne({ _id: 'main' });
    const out = { ...DEFAULT_SETTINGS, ...(doc || {}) };
    delete out.instagram; delete out.tiktok;
    return res.json(out);
  } catch (err) {
    next(err);
  }
});

// Public, read-only menus (nav + footer columns) for the React public path.
router.get('/menus', async (req, res, next) => {
  try {
    const cols = await collections();
    const { DEFAULT_NAV, DEFAULT_FOOTER_COLUMNS } = require('../config/defaults');
    const doc = await cols.menus.findOne({ _id: 'main' });
    return res.json(doc || { _id: 'main', nav: DEFAULT_NAV, footerColumns: DEFAULT_FOOTER_COLUMNS });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
