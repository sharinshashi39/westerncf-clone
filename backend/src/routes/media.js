const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { collections } = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const safe = String(Date.now()) + '-' + file.originalname.replace(/\s+/g, '_');
    cb(null, safe);
  },
});

const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } });

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const files = fs.readdirSync(UPLOAD_DIR).map((f) => {
      const full = path.join(UPLOAD_DIR, f);
      const stat = fs.statSync(full);
      return { id: f, name: f, url: '/uploads/' + f, size: stat.size, uploadedAt: stat.mtimeMs };
    });
    files.sort((a, b) => b.uploadedAt - a.uploadedAt);
    return res.json(files);
  } catch (err) {
    next(err);
  }
});

router.post('/upload', requireAuth, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    return res.json({ id: req.file.filename, name: req.file.originalname, url: '/uploads/' + req.file.filename, size: req.file.size });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const full = path.join(UPLOAD_DIR, id);
    if (!fs.existsSync(full)) return res.status(404).json({ error: 'File not found' });
    fs.unlinkSync(full);
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
