const express = require('express');
const { collections } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const {
  listTemplates,
  readTemplate,
  extractMainBounds,
  extractSections,
  extractFields,
  renderPage,
  renderCountry,
} = require('../services/render');

const router = express.Router();

router.get('/pages', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const docs = await cols.pages.find({});
    const bySlug = Object.fromEntries(docs.map((d) => [d._id, d]));
    const list = listTemplates().map((slug) => {
      const doc = bySlug[slug];
      const updatedAt = doc?.updatedAt || null;
      const publishedAt = doc?.publishedAt || null;
      const hasDraftChanges = Boolean(
        doc &&
          doc.sections?.length &&
          (!publishedAt || (updatedAt && updatedAt > publishedAt))
      );
      return {
        slug,
        title: slug,
        published: Boolean(publishedAt),
        draft: hasDraftChanges,
        updatedAt,
        publishedAt,
      };
    });
    return res.json(list);
  } catch (err) {
    next(err);
  }
});

router.get('/pages/:slug', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const template = readTemplate(slug);
    if (!template) return res.status(404).json({ error: 'Not found' });

    const bounds = extractMainBounds(template);
    const mainContent = bounds ? template.slice(bounds.contentStart, bounds.contentEnd) : '';
    const originalSections = mainContent ? extractSections(mainContent) : [];

    let doc = await cols.pages.findOne({ _id: slug });
    if (!doc) {
      const sections = originalSections.map((s) => ({
        id: s.id,
        label: s.label,
        visible: true,
        order: parseInt(s.id.replace('sec-', ''), 10) - 1,
        fields: extractFields(s.html),
        values: {},
        customHtml: '',
      }));
      doc = {
        _id: slug,
        slug,
        sections,
        publishedSections: [],
        createdAt: new Date().toISOString(),
      };
      await cols.pages.insertOne(doc);
    }

    return res.json({
      slug,
      title: slug,
      originalSections,
      sections: doc.sections || [],
      publishedSections: doc.publishedSections || [],
      updatedAt: doc.updatedAt || null,
      publishedAt: doc.publishedAt || null,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/pages/:slug', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const existing = await cols.pages.findOne({ _id: slug });
    const now = new Date().toISOString();
    const merged = {
      _id: slug,
      slug,
      ...(existing || {}),
      sections: Array.isArray(req.body?.sections) ? req.body.sections : [],
      updatedAt: now,
    };
    if (existing) await cols.pages.updateOne({ _id: slug }, { $set: merged });
    else await cols.pages.insertOne(merged);
    return res.json({ ok: true, updatedAt: now });
  } catch (err) {
    next(err);
  }
});

router.post('/pages/:slug/publish', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const doc = await cols.pages.findOne({ _id: slug });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    const now = new Date().toISOString();
    await cols.pages.updateOne(
      { _id: slug },
      { $set: { publishedSections: doc.sections, publishedAt: now } }
    );
    return res.json({ ok: true, publishedAt: now });
  } catch (err) {
    next(err);
  }
});

router.get('/preview/:slug', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    let html;
    const countryDoc = await cols.studyCountries.findOne({ _id: slug });
    if (countryDoc) {
      html = await renderCountry(slug, cols, 'preview');
    } else {
      html = await renderPage(slug, cols, 'preview');
    }
    if (!html) return res.status(404).send('Not found');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(html);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
