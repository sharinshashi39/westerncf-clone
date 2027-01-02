const express = require('express');
const { collections } = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { listUploads } = require('../services/mediaStorage');
const { syncBlogToPublicPages } = require('../services/blogSync');

const router = express.Router();
const CASINO = /1xbet|jack\s*casino|gdfplay|la\s*casino|volk\s*casino|wincity|zooma|зеркало|казино|ставк|promo\s*code|бонус|скачать/i;

function sanitizeHtml(html) {
  return String(html ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, 'blocked:')
    .replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, '')
    .replace(/<embed\b[^>]*>/gi, '');
}

function plainText(s) {
  return String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

function slugify(s) {
  return String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function newId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

async function listMediaFiles() {
  try {
    const uploads = await listUploads();
    return uploads.map((f) => ({ id: f.id, name: f.name, url: f.url }));
  } catch {
    return [];
  }
}

function serializeDoc(doc) {
  const { _id, ...rest } = doc || {};
  return { id: _id, ...rest };
}

// Simple CRUD factory for writers / categories / tags
function simpleCollection(name, extra = () => ({})) {
  router.get('/' + name, requireAuth, async (req, res, next) => {
    try {
      const cols = await collections();
      const docs = await cols[name].find({});
      res.json(docs.map(serializeDoc));
    } catch (e) { next(e); }
  });

  router.post('/' + name, requireAuth, async (req, res, next) => {
    try {
      const cols = await collections();
      const nameVal = String(req.body?.name || '').trim();
      if (!nameVal) return res.status(400).json({ error: 'Name is required' });
      if (name === 'categories') {
        const slug = slugify(req.body?.slug || nameVal);
        const existing = (await cols.categories.find({})).find((c) => String(c.slug || slugify(c.name)) === slug);
        if (existing) return res.json(serializeDoc(existing));
      }
      if (name === 'tags') {
        const existing = (await cols.tags.find({})).find((t) => String(t.name || '').toLowerCase() === nameVal.toLowerCase());
        if (existing) return res.json(serializeDoc(existing));
      }
      const id = slugify(nameVal) + '-' + newId();
      const doc = { _id: id, name: nameVal, ...extra(nameVal), ...req.body, _id: id, createdAt: new Date().toISOString() };
      delete doc.id;
      await cols[name].insertOne(doc);
      await syncBlogToPublicPages(cols);
      res.status(201).json(serializeDoc(doc));
    } catch (e) { next(e); }
  });

  router.put('/' + name + '/:id', requireAuth, async (req, res, next) => {
    try {
      const cols = await collections();
      const existing = await cols[name].findOne({ _id: req.params.id });
      if (!existing) return res.status(404).json({ error: 'Not found' });
      const update = { ...req.body };
      delete update._id;
      delete update.id;
      if (update.name !== undefined) update.name = String(update.name).trim();
      if (name === 'categories' && update.name && !update.slug) update.slug = slugify(update.name);
      await cols[name].updateOne({ _id: req.params.id }, { $set: { ...update, updatedAt: new Date().toISOString() } });
      const doc = await cols[name].findOne({ _id: req.params.id });
      await syncBlogToPublicPages(cols);
      res.json(serializeDoc(doc));
    } catch (e) { next(e); }
  });

  router.delete('/' + name + '/:id', requireAuth, requireRole('super-admin'), async (req, res, next) => {
    try {
      const cols = await collections();
      await cols[name].deleteOne({ _id: req.params.id });
      await syncBlogToPublicPages(cols);
      res.json({ ok: true });
    } catch (e) { next(e); }
  });
}

simpleCollection('writers');
simpleCollection('categories', (n) => ({ slug: slugify(n) }));
simpleCollection('tags');

// Metadata / lookup panels for bulk upload
router.get('/meta', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const [writers, categories, tags, posts, media] = await Promise.all([
      cols.writers.find({}), cols.categories.find({}), cols.tags.find({}), cols.blogPosts.find({}), listMediaFiles(),
    ]);
    res.json({
      writers: writers.map(serializeDoc),
      categories: categories.map(serializeDoc),
      tags: tags.map(serializeDoc),
      media,
      postCount: posts.length,
    });
  } catch (e) { next(e); }
});

async function validatePosts(rawPosts, cols) {
  const [writers, categories, tags, existing] = await Promise.all([
    cols.writers.find({}), cols.categories.find({}), cols.tags.find({}), cols.blogPosts.find({}),
  ]);
  const writerIds = new Set(writers.map((w) => String(w._id)));
  const categoryIds = new Set(categories.map((c) => String(c._id)));
  const tagIds = new Set(tags.map((t) => String(t._id)));
  const seenKeys = new Set(existing.map((p) => String(p.title || '').trim().toLowerCase() + '|' + String(p.category_id || '')));

  const valid = [];
  const errors = [];
  let duplicates = 0;

  (rawPosts || []).forEach((raw, i) => {
    const p = raw || {};
    const row = i + 1;
    const required = ['title', 'description', 'category_id', 'writer_id', 'image_url', 'image_caption'];
    const missing = required.filter((k) => p[k] === undefined || p[k] === null || String(p[k]).trim() === '');
    if (missing.length) { errors.push(`Row ${row}: missing required fields: ${missing.join(', ')}`); return; }
    if (!categoryIds.has(String(p.category_id))) { errors.push(`Row ${row}: unknown category_id "${p.category_id}"`); return; }
    if (!writerIds.has(String(p.writer_id))) { errors.push(`Row ${row}: unknown writer_id "${p.writer_id}"`); return; }

    const imageUrl = String(p.image_url).trim();
    const validImage = /^\/uploads\//.test(imageUrl) || /^\/?assets\/img\//.test(imageUrl) || /^https?:\/\//i.test(imageUrl);
    if (!validImage) { errors.push(`Row ${row}: image_url must be a valid Media Library / local image URL`); return; }

    const summary = plainText(p.summary || '').slice(0, 5000);
    if (summary.length > 5000) { errors.push(`Row ${row}: summary exceeds 5000 characters`); return; }
    if (p.youtube_video_id && !/^[A-Za-z0-9_-]{11}$/.test(String(p.youtube_video_id))) {
      errors.push(`Row ${row}: youtube_video_id must be an 11-character ID`);
      return;
    }
    const postType = p.post_type === undefined || p.post_type === '' ? 0 : Number(p.post_type);
    const status = p.status === undefined || p.status === '' ? 0 : Number(p.status);
    if (![0, 1, 2].includes(postType)) { errors.push(`Row ${row}: post_type must be 0, 1 or 2`); return; }
    if (![0, 1, 2].includes(status)) { errors.push(`Row ${row}: status must be 0, 1 or 2`); return; }

    if (CASINO.test([p.title, p.sub_title, p.description, p.summary, p.image_caption].join(' '))) {
      errors.push(`Row ${row}: casino/betting content is not allowed`);
      return;
    }
    const key = String(p.title).trim().toLowerCase() + '|' + String(p.category_id);
    if (seenKeys.has(key)) { duplicates++; return; }
    seenKeys.add(key);

    valid.push({
      title: String(p.title).trim(),
      sub_title: String(p.sub_title || '').trim(),
      description: sanitizeHtml(String(p.description)),
      summary,
      category_id: String(p.category_id),
      tag_ids: (Array.isArray(p.tag_ids) ? p.tag_ids : []).map(String).filter((id) => tagIds.has(id)),
      writer_id: String(p.writer_id),
      image_url: imageUrl,
      image_caption: String(p.image_caption).trim(),
      youtube_video_id: String(p.youtube_video_id || ''),
      post_type: postType,
      views: Number(p.views) || 0,
      status,
      pinned_post: p.pinned_post ? 1 : 0,
      featured_post: p.featured_post ? 1 : 0,
      recent_news: p.recent_news ? 1 : 0,
      date: p.date || new Date().toISOString().slice(0, 10),
    });
  });

  return { valid, errors, duplicates };
}

// Bulk validate (writes NOTHING)
router.post('/bulk/validate', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const posts = req.body?.posts;
    if (!Array.isArray(posts)) return res.status(400).json({ error: 'posts must be a JSON array' });
    if (posts.length > 50) return res.status(400).json({ error: 'Maximum 50 posts per batch' });
    const result = await validatePosts(posts, cols);
    res.json(result);
  } catch (e) { next(e); }
});

// Bulk import (auth required; duplicates skipped; status 1 only publishes)
router.post('/bulk/import', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const posts = req.body?.posts;
    if (!Array.isArray(posts)) return res.status(400).json({ error: 'posts must be a JSON array' });
    if (posts.length > 50) return res.status(400).json({ error: 'Maximum 50 posts per batch' });
    const { valid, errors, duplicates } = await validatePosts(posts, cols);
    if (errors.length) return res.status(400).json({ error: 'Validation failed', errors });
    const created = [];
    for (const p of valid) {
      const doc = { _id: newId(), ...p, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      await cols.blogPosts.insertOne(doc);
      created.push(serializeDoc(doc));
    }
    if (created.length) await syncBlogToPublicPages(cols);
    res.status(201).json({ created: created.length, duplicates, posts: created });
  } catch (e) { next(e); }
});

// Blog posts CRUD
router.get('/posts', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    let docs = await cols.blogPosts.find({});
    const { q, status, category_id } = req.query;
    if (q) {
      const s = String(q).toLowerCase();
      docs = docs.filter((d) => String(d.title || '').toLowerCase().includes(s) || plainText(d.description).toLowerCase().includes(s));
    }
    if (status !== undefined && status !== '') docs = docs.filter((d) => Number(d.status) === Number(status));
    if (category_id) docs = docs.filter((d) => String(d.category_id) === String(category_id));
    docs.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const total = docs.length;
    const items = docs.slice((page - 1) * limit, page * limit).map(serializeDoc);
    res.json({ items, total, page, limit });
  } catch (e) { next(e); }
});

router.get('/posts/:id', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const doc = await cols.blogPosts.findOne({ _id: req.params.id });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json(serializeDoc(doc));
  } catch (e) { next(e); }
});

function normalizePostBody(body, existing = {}) {
  const out = { ...existing };
  const fields = ['title', 'sub_title', 'description', 'summary', 'image_url', 'image_caption', 'category_id', 'writer_id', 'youtube_video_id', 'date'];
  for (const f of fields) if (body[f] !== undefined) out[f] = body[f];
  for (const f of ['views', 'post_type', 'status', 'pinned_post', 'featured_post', 'recent_news']) {
    if (body[f] !== undefined) out[f] = Number(body[f]) || 0;
  }
  if (Array.isArray(body.tag_ids)) out.tag_ids = body.tag_ids.map(String);
  out.title = String(out.title || '').trim();
  if (!out.title) throw Object.assign(new Error('Title is required'), { status: 400 });
  if (CASINO.test([out.title, out.sub_title, out.description, out.summary, out.image_caption].join(' '))) {
    throw Object.assign(new Error('Casino/betting content is not allowed'), { status: 400 });
  }
  out.description = sanitizeHtml(String(out.description || ''));
  out.summary = plainText(out.summary || '').slice(0, 5000);
  out.image_caption = String(out.image_caption || '');
  if (out.image_url && !(/^\/uploads\//.test(out.image_url) || /^\/?assets\/img\//.test(out.image_url) || /^https?:\/\//i.test(out.image_url))) {
    throw Object.assign(new Error('image_url must be a valid local / Media Library URL'), { status: 400 });
  }
  if (out.youtube_video_id && !/^[A-Za-z0-9_-]{11}$/.test(String(out.youtube_video_id))) {
    throw Object.assign(new Error('youtube_video_id must be an 11-character ID'), { status: 400 });
  }
  if (![0, 1, 2].includes(Number(out.post_type || 0))) throw Object.assign(new Error('Invalid post_type'), { status: 400 });
  if (![0, 1, 2].includes(Number(out.status || 0))) throw Object.assign(new Error('Invalid status'), { status: 400 });
  return out;
}

router.post('/posts', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const data = normalizePostBody(req.body || {});
    const doc = { _id: newId(), ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    await cols.blogPosts.insertOne(doc);
    await syncBlogToPublicPages(cols);
    res.status(201).json(serializeDoc(await cols.blogPosts.findOne({ _id: doc._id })));
  } catch (e) { next(e); }
});

router.put('/posts/:id', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const existing = await cols.blogPosts.findOne({ _id: req.params.id });
    if (!existing) return res.status(404).json({ error: 'Not found' });
    const data = normalizePostBody(req.body || {}, existing);
    delete data._id;
    delete data.id;
    await cols.blogPosts.updateOne({ _id: req.params.id }, { $set: { ...data, updatedAt: new Date().toISOString() } });
    await syncBlogToPublicPages(cols);
    const doc = await cols.blogPosts.findOne({ _id: req.params.id });
    res.json(serializeDoc(doc));
  } catch (e) { next(e); }
});

router.delete('/posts/:id', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    const cols = await collections();
    await cols.blogPosts.deleteOne({ _id: req.params.id });
    await syncBlogToPublicPages(cols);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
