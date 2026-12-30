// Persistent upload storage: stores files in MongoDB GridFS when Atlas/MongoDB
// is connected (survives Render free-tier restarts/ephemeral disk wipes), and
// falls back to backend/uploads/ on disk in local-only mode.
const path = require('path');
const fs = require('fs');
const { Readable } = require('stream');
const { GridFSBucket } = require('mongodb');
const { getDatabase } = require('../config/db');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.zip': 'application/zip',
};

function safeFilename(originalname) {
  const ext = path.extname(String(originalname || '')).toLowerCase();
  const base = path
    .basename(String(originalname || 'file'), ext)
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 80) || 'file';
  return `${Date.now()}-${base}${ext}`;
}

async function getBucket() {
  const { db } = await getDatabase();
  return db ? new GridFSBucket(db, { bucketName: 'uploads' }) : null;
}

async function saveUpload(file) {
  const filename = safeFilename(file.originalname);
  const bucket = await getBucket();
  if (bucket) {
    await new Promise((resolve, reject) => {
      const uploadStream = bucket.openUploadStream(filename, {
        contentType: file.mimetype || MIME_BY_EXT[path.extname(filename).toLowerCase()] || 'application/octet-stream',
        metadata: { originalname: file.originalname, size: file.size },
      });
      Readable.from(file.buffer).pipe(uploadStream)
        .on('error', reject)
        .on('finish', resolve);
    });
  } else {
    fs.writeFileSync(path.join(UPLOAD_DIR, filename), file.buffer);
  }
  return {
    id: filename,
    name: file.originalname,
    url: '/uploads/' + filename,
    size: file.size,
  };
}

async function listUploads() {
  const byId = new Map();
  const bucket = await getBucket();
  if (bucket) {
    const docs = await bucket.find({}).sort({ uploadDate: -1 }).toArray();
    for (const doc of docs) {
      byId.set(doc.filename, {
        id: doc.filename,
        name: doc.filename,
        url: '/uploads/' + doc.filename,
        size: doc.length || 0,
        source: 'upload',
        usedOn: [],
        usedCount: 0,
        uploadedAt: doc.uploadDate ? new Date(doc.uploadDate).getTime() : 0,
      });
    }
  }
  if (fs.existsSync(UPLOAD_DIR)) {
    const entries = fs.readdirSync(UPLOAD_DIR, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'));
    for (const entry of entries) {
      if (byId.has(entry.name)) continue;
      const stat = fs.statSync(path.join(UPLOAD_DIR, entry.name));
      byId.set(entry.name, {
        id: entry.name,
        name: entry.name,
        url: '/uploads/' + entry.name,
        size: stat.size,
        source: 'upload',
        usedOn: [],
        usedCount: 0,
        uploadedAt: stat.mtimeMs,
      });
    }
  }
  return [...byId.values()].sort((a, b) => b.uploadedAt - a.uploadedAt);
}

async function deleteUpload(rawId) {
  const id = path.basename(String(rawId || ''));
  const full = path.resolve(UPLOAD_DIR, id);
  if (!id || id.startsWith('.') || path.dirname(full) !== path.resolve(UPLOAD_DIR)) {
    const err = new Error('Invalid file id');
    err.status = 400;
    throw err;
  }
  let removed = false;
  if (fs.existsSync(full) && fs.statSync(full).isFile()) {
    fs.unlinkSync(full);
    removed = true;
  }
  const bucket = await getBucket();
  if (bucket) {
    const docs = await bucket.find({ filename: id }).toArray();
    for (const doc of docs) {
      await bucket.delete(doc._id);
      removed = true;
    }
  }
  return removed;
}

async function serveUpload(req, res, next) {
  try {
    const filename = path.basename(String(req.params.filename || ''));
    if (!filename || filename.startsWith('.')) return next();
    const full = path.resolve(UPLOAD_DIR, filename);
    if (path.dirname(full) === path.resolve(UPLOAD_DIR) && fs.existsSync(full) && fs.statSync(full).isFile()) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.sendFile(full);
    }
    const bucket = await getBucket();
    if (!bucket) return next();
    const [doc] = await bucket.find({ filename }).limit(1).toArray();
    if (!doc) return next();
    const ext = path.extname(filename).toLowerCase();
    res.setHeader('Content-Type', doc.contentType || MIME_BY_EXT[ext] || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    const stream = bucket.openDownloadStream(doc._id);
    stream.on('error', next);
    return stream.pipe(res);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  UPLOAD_DIR,
  saveUpload,
  listUploads,
  deleteUpload,
  serveUpload,
};
