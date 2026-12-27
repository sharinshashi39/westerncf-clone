const express = require('express');
const { collections } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { buildCountrySections } = require('../services/render');

const router = express.Router();

function slugify(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/^study in\s*/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    || 'country';
}

router.get('/study-countries', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const docs = await cols.studyCountries.find({}, { sort: { order: 1 } });
    return res.json(
      docs.map((d) => ({
        slug: d.slug || d._id,
        label: d.label,
        countryName: d.countryName,
        order: d.order,
        visible: d.visible,
        builtin: d.builtin,
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.get('/study-countries/:slug', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const doc = await cols.studyCountries.findOne({ _id: slug });
    if (!doc) return res.status(404).json({ error: 'Country not found' });
    return res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.post('/study-countries', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const { name, slug: inputSlug } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Country name is required' });
    }
    const countryName = String(name).trim();
    const slug = (inputSlug && String(inputSlug).trim()) || slugify(countryName);
    const existing = await cols.studyCountries.findOne({ _id: slug });
    if (existing) {
      return res.status(409).json({ error: 'A country with this slug already exists' });
    }
    const now = new Date().toISOString();
    const doc = {
      _id: slug,
      slug,
      countryName,
      label: `Study in ${countryName}`,
      templateSlug: null,
      order: (await cols.studyCountries.countDocuments({})),
      visible: true,
      builtin: false,
      sections: buildCountrySections(countryName),
      publishedSections: [],
      createdAt: now,
      updatedAt: now,
    };
    await cols.studyCountries.insertOne(doc);
    return res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

router.put('/study-countries/:slug', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const existing = await cols.studyCountries.findOne({ _id: slug });
    if (!existing) return res.status(404).json({ error: 'Country not found' });
    const now = new Date().toISOString();
    const update = { updatedAt: now };
    if (Array.isArray(req.body.sections)) update.sections = req.body.sections;
    if (req.body.countryName) update.countryName = req.body.countryName;
    if (req.body.label) update.label = req.body.label;
    if (typeof req.body.visible === 'boolean') update.visible = req.body.visible;
    if (typeof req.body.order === 'number') update.order = req.body.order;
    await cols.studyCountries.updateOne({ _id: slug }, { $set: update });
    return res.json({ ok: true, updatedAt: now });
  } catch (err) {
    next(err);
  }
});

router.post('/study-countries/:slug/publish', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const doc = await cols.studyCountries.findOne({ _id: slug });
    if (!doc) return res.status(404).json({ error: 'Country not found' });
    const now = new Date().toISOString();
    await cols.studyCountries.updateOne(
      { _id: slug },
      { $set: { publishedSections: doc.sections, publishedAt: now, updatedAt: now } }
    );
    return res.json({ ok: true, publishedAt: now });
  } catch (err) {
    next(err);
  }
});

router.post('/study-countries/:slug/duplicate', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { name, slug: newSlug } = req.body || {};
    const cols = await collections();
    const source = await cols.studyCountries.findOne({ _id: slug });
    if (!source) return res.status(404).json({ error: 'Country not found' });
    const countryName = String(name || `${source.countryName} Copy`).trim();
    const targetSlug = (newSlug && String(newSlug).trim()) || slugify(countryName);
    const existing = await cols.studyCountries.findOne({ _id: targetSlug });
    if (existing) return res.status(409).json({ error: 'A country with this slug already exists' });
    const now = new Date().toISOString();
    const count = await cols.studyCountries.countDocuments({});
    const copy = {
      _id: targetSlug,
      slug: targetSlug,
      countryName,
      label: `Study in ${countryName}`,
      templateSlug: null,
      order: count,
      visible: true,
      builtin: false,
      sections: JSON.parse(JSON.stringify(source.sections || [])),
      publishedSections: [],
      createdAt: now,
      updatedAt: now,
    };
    await cols.studyCountries.insertOne(copy);
    return res.status(201).json(copy);
  } catch (err) {
    next(err);
  }
});

router.delete('/study-countries/:slug', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const doc = await cols.studyCountries.findOne({ _id: slug });
    if (!doc) return res.status(404).json({ error: 'Country not found' });
    if (doc.builtin) return res.status(403).json({ error: 'Built-in countries cannot be deleted' });
    await cols.studyCountries.deleteOne({ _id: slug });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
