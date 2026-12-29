const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireAuth, requireRole } = require('../middleware/auth');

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
          uploadedAt: stat.mtimeMs,
        };
      });
    files.sort((a, b) => b.uploadedAt - a.uploadedAt);
    return res.json(files);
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
