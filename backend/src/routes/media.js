const express = require('express');
const multer = require('multer');
const path = require('path');
const { requireAuth, requireRole } = require('../middleware/auth');
const { collections } = require('../config/db');
const { saveUpload, listUploads, deleteUpload } = require('../services/mediaStorage');

// Media library is for site assets. Block scriptable/executable uploads
// (html/js/svg/...) which would be served back from /uploads/.
const ALLOWED_EXTENSIONS = new Set([
  '.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif', '.ico',
  '.pdf', '.mp4', '.webm', '.mp3',
  '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.zip',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(String(file.originalname || '')).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error(`File type ${ext || '(none)'} is not allowed in the media library`));
    }
    return cb(null, true);
  },
});

const router = express.Router();

// Every image actually used on the website, scanned from page/settings/menu
// content in the database (cached 60s). This is what the Media Library shows
// alongside uploads, so admins see the real site assets, not an empty folder.
let siteCache = { at: 0, items: [] };
async function siteImages() {
  if (Date.now() - siteCache.at < 60000) return siteCache.items;
  const cols = await collections();
  const found = new Map();
  const IMG = /(?:https?:\/\/[^"'\s)]+|\/?[\w./%+-]+)\.(?:jpg|jpeg|png|gif|webp|avif|svg|ico)(?:\?[^"'\s)]*)?/gi;
  const scan = (text, where) => {
    if (!text) return;
    for (const m of String(text).matchAll(IMG)) {
      let url = m[0];
      if (!/^https?:\/\//.test(url) && !url.startsWith('/')) url = '/' + url;
      if (url.includes('..')) continue;
      if (!found.has(url)) found.set(url, new Set());
      found.get(url).add(where);
    }
  };
  const pages = await cols.pages.find({});
  for (const page of pages) scan(JSON.stringify(page.publishedSections || page.sections || []), page._id);
  const settings = await cols.settings.findOne({ _id: 'main' });
  if (settings) scan(JSON.stringify(settings), 'settings');
  const menus = await cols.menus.findOne({ _id: 'main' });
  if (menus) scan(JSON.stringify(menus), 'menus');
  const items = [...found.entries()].map(([url, usedOn]) => ({
    id: 'site:' + url,
    name: decodeURIComponent(url.split('/').pop().split('?')[0]),
    url,
    size: 0,
    source: 'site',
    external: /^https?:\/\//.test(url),
    usedOn: [...usedOn].slice(0, 20),
    usedCount: usedOn.size,
  })).sort((a, b) => b.usedCount - a.usedCount || a.name.localeCompare(b.name));
  siteCache = { at: Date.now(), items };
  return items;
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const files = req.query.source === 'site' ? [] : await listUploads();
    const site = req.query.source === 'upload' ? [] : await siteImages().catch(() => []);
    return res.json(req.query.source === 'site' ? site : [...files, ...site]);
  } catch (err) {
    next(err);
  }
});

router.post('/upload', requireAuth, (req, res, next) => {
  upload.single('file')(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    try {
      const saved = await saveUpload(req.file);
      return res.json(saved);
    } catch (saveErr) {
      return next(saveErr);
    }
  });
});

router.post('/upload/bulk', requireAuth, (req, res, next) => {
  upload.array('files', 50)(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    try {
      const files = [];
      for (const f of req.files || []) {
        const saved = await saveUpload(f);
        files.push({ ...saved, source: 'upload' });
      }
      return res.json({ ok: true, count: files.length, files });
    } catch (saveErr) {
      return next(saveErr);
    }
  });
});

router.delete('/:id', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    const removed = await deleteUpload(req.params.id);
    if (!removed) return res.status(404).json({ error: 'File not found' });
    return res.json({ ok: true });
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message });
    return next(err);
  }
});

module.exports = router;
