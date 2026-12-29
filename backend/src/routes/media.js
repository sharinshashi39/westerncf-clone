const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireAuth, requireRole } = require('../middleware/auth');
const { collections } = require('../config/db');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Media library is for site assets. Block scriptable/executable uploads
// (html/js/svg/...) which would be served back from /uploads/.
const ALLOWED_EXTENSIONS = new Set([
  '.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif', '.ico',
  '.pdf', '.mp4', '.webm', '.mp3',
  '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.zip',
]);

function safeFilename(originalname) {
  const ext = path.extname(String(originalname || '')).toLowerCase();
  const base = path
    .basename(String(originalname || 'file'), ext)
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 80) || 'file';
  return `${Date.now()}-${base}${ext}`;
}

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => cb(null, safeFilename(file.originalname)),
});

const upload = multer({
  storage,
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
    const files = fs
      .readdirSync(UPLOAD_DIR, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => {
        const stat = fs.statSync(path.join(UPLOAD_DIR, entry.name));
        return {
          id: entry.name,
          name: entry.name,
          url: '/uploads/' + entry.name,
          size: stat.size,
          source: 'upload',
          usedOn: [],
          usedCount: 0,
          uploadedAt: stat.mtimeMs,
        };
      });
    files.sort((a, b) => b.uploadedAt - a.uploadedAt);
    const site = req.query.source === 'upload' ? [] : await siteImages().catch(() => []);
    return res.json(req.query.source === 'site' ? site : [...files, ...site]);
  } catch (err) {
    next(err);
  }
});

router.post('/upload', requireAuth, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    return res.json({
      id: req.file.filename,
      name: req.file.originalname,
      url: '/uploads/' + req.file.filename,
      size: req.file.size,
    });
  });
});

router.post('/upload/bulk', requireAuth, (req, res, next) => {
  upload.array('files', 50)(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    const files = (req.files || []).map((f) => ({
      id: f.filename, name: f.originalname, url: '/uploads/' + f.filename, size: f.size, source: 'upload',
    }));
    return res.json({ ok: true, count: files.length, files });
  });
});

router.delete('/:id', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    // Only ever delete a plain file directly inside UPLOAD_DIR.
    const id = path.basename(String(req.params.id || ''));
    const full = path.resolve(UPLOAD_DIR, id);
    if (!id || id.startsWith('.') || path.dirname(full) !== path.resolve(UPLOAD_DIR)) {
      return res.status(400).json({ error: 'Invalid file id' });
    }
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
      return res.status(404).json({ error: 'File not found' });
    }
    fs.unlinkSync(full);
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
