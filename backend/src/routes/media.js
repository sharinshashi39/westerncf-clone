const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');
const PUBLIC_ASSETS_DIR = path.join(__dirname, '..', '..', '..', 'frontend', 'western-cf', 'public', 'assets', 'img');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const safe = String(file.originalname || 'image.png').replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, Date.now() + '-' + safe);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }
    cb(null, true);
  },
});

function walkImages(dir, basePrefix) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkImages(full, basePrefix + '/' + entry.name));
    } else if (/\.(png|jpe?g|webp|gif|svg|img)$/i.test(entry.name)) {
      const stat = fs.statSync(full);
      results.push({
        name: entry.name,
        url: basePrefix + '/' + entry.name,
        size: stat.size,
        updatedAt: stat.mtime.toISOString(),
      });
    }
  }
  return results;
}

router.post('/upload', requireAuth, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Upload failed' });
    if (!req.file) return res.status(400).json({ error: 'No file provided' });
    return res.json({
      url: '/uploads/' + req.file.filename,
      name: req.file.filename,
      size: req.file.size,
    });
  });
});

router.get('/media', requireAuth, (req, res) => {
  const uploads = walkImages(UPLOADS_DIR, '/uploads').map((f) => ({ ...f, source: 'upload' }));
  const assets = walkImages(PUBLIC_ASSETS_DIR, 'assets/img').map((f) => ({ ...f, source: 'asset' }));
  uploads.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  return res.json({ uploads, assets });
});

router.delete('/media', requireAuth, (req, res) => {
  const name = path.basename(String(req.query.name || ''));
  if (!name) return res.status(400).json({ error: 'name is required' });
  const target = path.join(UPLOADS_DIR, name);
  if (!fs.existsSync(target)) return res.status(404).json({ error: 'File not found' });
  fs.unlinkSync(target);
  return res.json({ ok: true });
});

module.exports = router;
