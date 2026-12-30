// Form submissions / leads pipeline.
// Public:  POST /api/forms/submit           (every website form posts here)
// Admin:   GET/PATCH/DELETE /api/submissions[/:id], bulk, export, stats
// Flow: validate -> spam checks -> STORE FIRST -> notify async -> admin pipeline.
const express = require('express');
const crypto = require('crypto');
const { collections } = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { notifySubmission } = require('../services/notify');

const router = express.Router();

const STATUSES = ['new', 'contacted', 'counseling', 'applied', 'enrolled', 'lost', 'spam', 'accepted', 'rejected'];
const FORM_TYPES = ['country-inquiry', 'student-inquiry', 'contact', 'apply-now', 'b2b-partnership', 'newsletter', 'booking', 'general'];

// WhatsApp template keys (allowed on PUT /api/whatsapp-templates).
const ALLOWED_WA_KEYS = ['received', 'accepted', 'rejected', 'documentsNeeded'];
const DEFAULT_WHATSAPP_TEMPLATES = {
  received: 'Hello {name}, thank you for contacting Western Consulting Firm. We have received your request and a counselor will reach out shortly.',
  accepted: 'Hello {name}, good news — your request has been accepted. We will follow up with the next steps.',
  rejected: 'Hello {name}, thank you for your interest. After review we are unable to move forward at this time. We wish you the best.',
  documentsNeeded: 'Hello {name}, to proceed we need the following documents: please reply with the requested items so we can continue.',
};

// Simple in-memory rate limit per IP (per instance; enough for free tier).
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, times] of hits.entries()) {
      const fresh = times.filter((t) => now - t < 10 * 60 * 1000);
      if (fresh.length) hits.set(k, fresh);
      else hits.delete(k);
    }
  }
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 8; // max 8 submissions / 10 min / IP
}

function hasValidProxySecret(req) {
  const expected = process.env.PROXY_SHARED_SECRET;
  const provided = req.headers['x-proxy-secret'];
  if (!expected || typeof provided !== 'string') return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(provided);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function resolveClientIp(req) {
  // Only trust forwarded visitor IP from our Next.js/Vercel proxy when the
  // shared secret matches; otherwise use req.ip (Render's 1-hop trusted peer).
  if (hasValidProxySecret(req)) {
    const forwarded = String(req.headers['x-forwarded-client-ip'] || '').split(',')[0].trim();
    if (forwarded) return clean(forwarded, 64);
  }
  return clean(req.ip || req.socket?.remoteAddress || 'unknown', 64);
}

function clean(v, max = 2000) {
  if (Array.isArray(v)) return v.slice(0, 30).map((x) => clean(x, 500));
  return String(v ?? '').trim().slice(0, max);
}

async function audit(cols, actor, action, targetId, detail) {
  try {
    await cols.auditLog.insertOne({
      _id: crypto.randomUUID(),
      actor: actor ? actor.email : 'public',
      action,
      targetType: 'submission',
      targetId,
      detail: detail || '',
      at: new Date().toISOString(),
    });
  } catch { /* audit is best-effort */ }
}

// Append an immutable history entry: { action, adminName, adminEmail, at }.
// The "WhatsApp opened" action label is exact and never "sent".
function appendHistory(sub, action, user, at) {
  const history = Array.isArray(sub.history) ? [...sub.history] : [];
  history.push({
    action,
    adminName: (user && (user.name || user.email)) || 'admin',
    adminEmail: (user && user.email) || '',
    at: at || new Date().toISOString(),
  });
  return history;
}

// Lazily seed the whatsappTemplates collection with defaults on first access.
async function ensureTemplates(cols) {
  let doc = await cols.whatsappTemplates.findOne({ _id: 'main' });
  if (!doc) {
    const now = new Date().toISOString();
    await cols.whatsappTemplates.insertOne({ _id: 'main', templates: DEFAULT_WHATSAPP_TEMPLATES, updatedAt: now });
    doc = await cols.whatsappTemplates.findOne({ _id: 'main' });
  }
  return doc;
}

// Combined filters shared by GET /submissions, stats source and export.csv.
function applySubmissionsFilter(all, query = {}) {
  let out = all;
  if (query.status) out = out.filter((s) => s.status === query.status);
  if (query.formType) out = out.filter((s) => s.formType === query.formType);
  if (query.sourcePage) out = out.filter((s) => s.sourcePage === query.sourcePage);
  if (query.assignedTo) out = out.filter((s) => s.assignedTo === query.assignedTo);
  if (query.q) {
    const needle = String(query.q).toLowerCase();
    out = out.filter((s) => JSON.stringify(s).toLowerCase().includes(needle));
  }
  return out;
}

// ---- Public capture -------------------------------------------------------
router.post('/forms/submit', async (req, res, next) => {
  try {
    const body = req.body || {};
    // Honeypot: bots fill the hidden field; pretend success, store nothing.
    if (body._hp) return res.json({ ok: true });
    const ip = resolveClientIp(req);
    if (rateLimited(ip)) return res.status(429).json({ error: 'Too many submissions. Please try again later.' });

    const rawFields = body.fields && typeof body.fields === 'object' ? body.fields : {};
    const fields = {};
    for (const [k, v] of Object.entries(rawFields).slice(0, 60)) {
      if (k === '_hp') continue;
      fields[clean(k, 80)] = clean(v);
    }
    const pick = (...keys) => {
      for (const k of keys) {
        const hit = Object.entries(fields).find(([fk]) => fk.toLowerCase().includes(k));
        if (hit && hit[1]) return Array.isArray(hit[1]) ? hit[1][0] : hit[1];
      }
      return '';
    };
    const name = clean(body.name || pick('name'), 200);
    const email = clean(body.email || pick('email'), 200).toLowerCase();
    const phone = clean(body.phone || pick('phone', 'mobile', 'number'), 60);
    if (!name && !email && !phone) return res.status(400).json({ error: 'Please fill in your name, email or phone.' });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });

    const cols = await collections();
    const now = new Date().toISOString();
    const sub = {
      _id: crypto.randomUUID(),
      formType: FORM_TYPES.includes(body.formType) ? body.formType : 'general',
      sourcePage: clean(body.sourcePage || '', 300),
      name, email, phone,
      fields,
      status: 'new',
      assignedTo: '',
      notes: [],
      history: [],
      followUpDate: '',
      consent: Boolean(body.consent),
      utm: body.utm && typeof body.utm === 'object' ? Object.fromEntries(Object.entries(body.utm).slice(0, 10).map(([k, v]) => [clean(k, 40), clean(v, 200)])) : {},
      ip,
      userAgent: clean(req.headers['user-agent'] || '', 300),
      createdAt: now,
      updatedAt: now,
    };
    await cols.submissions.insertOne(sub); // store first
    notifySubmission(sub).catch(() => {}); // notify second, async
    return res.status(201).json({ ok: true, id: sub._id, message: 'Thank you. We have received your request.' });
  } catch (err) { return next(err); }
});

// ---- Admin CRUD -----------------------------------------------------------
router.get('/submissions/stats', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const all = await cols.submissions.find({});
    const byStatus = {}; const byForm = {}; const byFormType = {};
    for (const s of all) {
      byStatus[s.status] = (byStatus[s.status] || 0) + 1;
      byForm[s.formType] = (byForm[s.formType] || 0) + 1;
      const key = FORM_TYPES.includes(s.formType) ? s.formType : 'other';
      byFormType[key] = (byFormType[key] || 0) + 1;
    }
    return res.json({ total: all.length, unread: byStatus.new || 0, new: byStatus.new || 0, byStatus, byForm, byFormType });
  } catch (err) { return next(err); }
});

router.get('/submissions/export.csv', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    let all = await cols.submissions.find({});
    all = applySubmissionsFilter(all, req.query);
    all.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['id', 'createdAt', 'formType', 'sourcePage', 'status', 'followUpDate', 'assignedTo', 'name', 'email', 'phone', 'fields'].join(',')];
    for (const s of all) rows.push([s._id, s.createdAt, s.formType, s.sourcePage, s.status, s.followUpDate || '', s.assignedTo, s.name, s.email, s.phone, JSON.stringify(s.fields || {})].map(q).join(','));
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="submissions.csv"');
    return res.send(rows.join('\n'));
  } catch (err) { return next(err); }
});

router.get('/submissions', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    let all = await cols.submissions.find({});
    all = applySubmissionsFilter(all, req.query);
    all.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
    return res.json({ total: all.length, page, limit, items: all.slice((page - 1) * limit, page * limit) });
  } catch (err) { return next(err); }
});

router.get('/submissions/:id', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const sub = await cols.submissions.findOne({ _id: req.params.id });
    if (!sub) return res.status(404).json({ error: 'Submission not found' });
    return res.json(sub);
  } catch (err) { return next(err); }
});

router.patch('/submissions/:id', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const sub = await cols.submissions.findOne({ _id: req.params.id });
    if (!sub) return res.status(404).json({ error: 'Submission not found' });
    const now = new Date().toISOString();
    const history = Array.isArray(sub.history) ? [...sub.history] : [];
    const addH = (action) => history.push({
      action,
      adminName: (req.user && (req.user.name || req.user.email)) || 'admin',
      adminEmail: (req.user && req.user.email) || '',
      at: now,
    });
    const set = { updatedAt: now };
    const changes = [];
    let dirty = false;

    if (req.body.status !== undefined) {
      if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: `status must be one of ${STATUSES.join(', ')}` });
      if (req.body.status !== sub.status) {
        set.status = req.body.status;
        changes.push(`status ${sub.status} -> ${set.status}`);
        addH(`status: ${sub.status} -> ${set.status}`);
        dirty = true;
      }
    }
    if (req.body.assignedTo !== undefined) {
      set.assignedTo = clean(req.body.assignedTo, 200);
      changes.push(`assignedTo=${set.assignedTo}`);
      dirty = true;
    }
    if (req.body.note !== undefined && req.body.note !== null && String(req.body.note).trim() !== '') {
      const text = clean(req.body.note, 2000);
      set.notes = [...(sub.notes || []), { text, by: req.user.email, at: now }];
      changes.push('note added');
      addH('note added');
      dirty = true;
    }
    if (req.body.followUpDate !== undefined) {
      const v = req.body.followUpDate;
      if (v === null || v === '') {
        set.followUpDate = '';
        changes.push('followUpDate cleared');
        addH('followUpDate: cleared');
        dirty = true;
      } else if (typeof v === 'string') {
        const trimmed = v.trim();
        if (isNaN(new Date(trimmed).getTime())) return res.status(400).json({ error: 'followUpDate must be a valid ISO date or empty' });
        set.followUpDate = trimmed;
        changes.push(`followUpDate -> ${trimmed}`);
        addH(`followUpDate: ${trimmed}`);
        dirty = true;
      } else {
        return res.status(400).json({ error: 'followUpDate must be an ISO date string or empty' });
      }
    }
    if (req.body.whatsappOpened === true) {
      changes.push('WhatsApp opened');
      addH('WhatsApp opened');
      dirty = true;
    }

    if (!dirty) return res.json(sub);

    set.history = history;
    await cols.submissions.updateOne({ _id: sub._id }, { $set: set });
    await audit(cols, req.user, 'submission.update', sub._id, changes.join('; '));
    const updated = await cols.submissions.findOne({ _id: sub._id });
    return res.json(updated);
  } catch (err) { return next(err); }
});

// Dedicated authenticated action to log "WhatsApp opened" (never "sent").
router.post('/submissions/:id/whatsapp-open', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const sub = await cols.submissions.findOne({ _id: req.params.id });
    if (!sub) return res.status(404).json({ error: 'Submission not found' });
    const now = new Date().toISOString();
    const history = appendHistory(sub, 'WhatsApp opened', req.user, now);
    await cols.submissions.updateOne({ _id: sub._id }, { $set: { history, updatedAt: now } });
    await audit(cols, req.user, 'submission.whatsappOpen', sub._id, 'WhatsApp opened');
    const updated = await cols.submissions.findOne({ _id: sub._id });
    return res.json(updated);
  } catch (err) { return next(err); }
});

router.post('/submissions/bulk', requireAuth, async (req, res, next) => {
  try {
    const { ids, action, status, assignedTo } = req.body || {};
    if (!Array.isArray(ids) || !ids.length) return res.status(400).json({ error: 'ids required' });
    const cols = await collections();
    let done = 0;
    for (const id of ids.slice(0, 500)) {
      if (action === 'delete') {
        if (req.user.role !== 'super-admin') return res.status(403).json({ error: 'Delete requires super-admin' });
        await cols.submissions.deleteOne({ _id: id }); done += 1;
      } else if (action === 'status' && STATUSES.includes(status)) {
        const sub = await cols.submissions.findOne({ _id: id });
        if (!sub) continue;
        const history = appendHistory(sub, `status: ${sub.status} -> ${status}`, req.user);
        await cols.submissions.updateOne({ _id: id }, { $set: { status, updatedAt: new Date().toISOString(), history } }); done += 1;
      } else if (action === 'assign') {
        await cols.submissions.updateOne({ _id: id }, { $set: { assignedTo: clean(assignedTo, 200), updatedAt: new Date().toISOString() } }); done += 1;
      }
    }
    await audit(cols, req.user, `submission.bulk.${action}`, ids.join(','), `${done} items`);
    return res.json({ ok: true, done });
  } catch (err) { return next(err); }
});

router.delete('/submissions/:id', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    const cols = await collections();
    await cols.submissions.deleteOne({ _id: req.params.id });
    await audit(cols, req.user, 'submission.delete', req.params.id, '');
    return res.json({ ok: true });
  } catch (err) { return next(err); }
});

// ---- WhatsApp templates (persisted; never sent email) -----------------------
router.get('/whatsapp-templates', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const doc = await ensureTemplates(cols);
    return res.json({ templates: doc.templates || DEFAULT_WHATSAPP_TEMPLATES });
  } catch (err) { return next(err); }
});

router.put('/whatsapp-templates', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const body = req.body || {};
    const updates = (body.templates && typeof body.templates === 'object') ? body.templates : body;
    const keys = Object.keys(updates);
    if (keys.length === 0) return res.status(400).json({ error: 'No templates provided' });
    for (const k of keys) {
      if (!ALLOWED_WA_KEYS.includes(k)) return res.status(400).json({ error: `Unknown template key: ${k}. Allowed: ${ALLOWED_WA_KEYS.join(', ')}` });
      const t = updates[k];
      if (typeof t !== 'string' || t.trim() === '') return res.status(400).json({ error: `Template '${k}' must be non-empty text` });
    }
    const doc = await ensureTemplates(cols);
    const merged = { ...(doc.templates || DEFAULT_WHATSAPP_TEMPLATES), ...updates };
    const now = new Date().toISOString();
    await cols.whatsappTemplates.updateOne({ _id: 'main' }, { $set: { templates: merged, updatedAt: now } });
    await audit(cols, req.user, 'whatsappTemplates.update', 'main', keys.join(','));
    const updated = await cols.whatsappTemplates.findOne({ _id: 'main' });
    return res.json({ templates: updated.templates });
  } catch (err) { return next(err); }
});

module.exports = router;
