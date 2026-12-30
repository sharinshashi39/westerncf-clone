// Employees + Teams: the employee directory is the storage system
// (like Media for images). Admin creates employees once, then builds
// any number of teams by picking existing employees, and chooses which
// team(s) show on the public Team page.
const express = require('express');
const crypto = require('crypto');
const { collections } = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
const now = () => new Date().toISOString();
const clean = (v, max = 300) => String(v ?? '').trim().slice(0, max);

function employeeBody(body = {}) {
  const out = {};
  if (body.name !== undefined) out.name = clean(body.name, 120);
  if (body.designation !== undefined) out.designation = clean(body.designation, 160);
  if (body.photo !== undefined) out.photo = clean(body.photo, 600);
  if (body.bio !== undefined) out.bio = clean(body.bio, 1000);
  if (body.email !== undefined) out.email = clean(body.email, 160);
  if (body.phone !== undefined) out.phone = clean(body.phone, 60);
  if (body.visible !== undefined) out.visible = body.visible !== false;
  if (body.order !== undefined) out.order = Number(body.order) || 0;
  if (Array.isArray(body.teamIds)) out.teamIds = [...new Set(body.teamIds.map(String))];
  return out;
}

async function audit(cols, req, action, detail) {
  try {
    await cols.auditLog.insertOne({
      _id: crypto.randomUUID(), at: now(), actor: req.user?.email || '', action, detail,
    });
  } catch { /* audit never blocks the operation */ }
}

// ---------- Employees ----------
router.get('/employees', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const [employees, teams] = await Promise.all([cols.teamMembers.find({}), cols.teams.find({})]);
    employees.sort((a, b) => (a.order || 0) - (b.order || 0) || String(a.name).localeCompare(String(b.name)));
    teams.sort((a, b) => (a.order || 0) - (b.order || 0));
    return res.json({ employees, teams });
  } catch (err) { return next(err); }
});

router.post('/employees', requireAuth, async (req, res, next) => {
  try {
    const body = employeeBody(req.body);
    if (!body.name) return res.status(400).json({ error: 'Employee name is required' });
    const cols = await collections();
    const all = await cols.teamMembers.find({});
    const doc = {
      _id: 'emp-' + crypto.randomUUID().slice(0, 8),
      designation: '', photo: '', bio: '', email: '', phone: '',
      teamIds: [], teamOrders: {}, visible: true,
      order: all.length ? Math.max(...all.map((e) => e.order || 0)) + 1 : 1,
      ...body,
      createdAt: now(), updatedAt: now(),
    };
    await cols.teamMembers.insertOne(doc);
    await audit(cols, req, 'employee.create', doc.name);
    return res.status(201).json(doc);
  } catch (err) { return next(err); }
});

router.patch('/employees/:id', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const existing = await cols.teamMembers.findOne({ _id: req.params.id });
    if (!existing) return res.status(404).json({ error: 'Employee not found' });
    const patch = { ...employeeBody(req.body), updatedAt: now() };
    if (patch.name !== undefined && !patch.name) return res.status(400).json({ error: 'Employee name is required' });
    await cols.teamMembers.updateOne({ _id: req.params.id }, { $set: patch });
    await audit(cols, req, 'employee.update', existing.name);
    return res.json({ ...existing, ...patch });
  } catch (err) { return next(err); }
});

router.delete('/employees/:id', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    const cols = await collections();
    const existing = await cols.teamMembers.findOne({ _id: req.params.id });
    if (!existing) return res.status(404).json({ error: 'Employee not found' });
    await cols.teamMembers.deleteOne({ _id: req.params.id });
    await audit(cols, req, 'employee.delete', existing.name);
    return res.json({ ok: true });
  } catch (err) { return next(err); }
});

// ---------- Teams ----------
router.get('/teams', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const [teams, employees] = await Promise.all([cols.teams.find({}), cols.teamMembers.find({})]);
    teams.sort((a, b) => (a.order || 0) - (b.order || 0));
    const byId = Object.fromEntries(employees.map((e) => [e._id, e]));
    const withMembers = teams.map((t) => ({
      ...t,
      members: employees
        .filter((e) => (e.teamIds || []).includes(t._id))
        .sort((a, b) => ((a.teamOrders || {})[t._id] ?? a.order ?? 0) - ((b.teamOrders || {})[t._id] ?? b.order ?? 0))
        .map((e) => e._id),
    }));
    return res.json({ teams: withMembers, employees: employees.sort((a, b) => (a.order || 0) - (b.order || 0)), byId });
  } catch (err) { return next(err); }
});

router.post('/teams', requireAuth, async (req, res, next) => {
  try {
    const name = clean(req.body?.name, 120);
    if (!name) return res.status(400).json({ error: 'Team name is required' });
    const cols = await collections();
    const all = await cols.teams.find({});
    const doc = {
      _id: 'team-' + crypto.randomUUID().slice(0, 8),
      name,
      order: all.length ? Math.max(...all.map((t) => t.order || 0)) + 1 : 1,
      visible: true,
      showOnWebsite: false,
      createdAt: now(), updatedAt: now(),
    };
    await cols.teams.insertOne(doc);
    await audit(cols, req, 'team.create', name);
    return res.status(201).json(doc);
  } catch (err) { return next(err); }
});

router.patch('/teams/:id', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const existing = await cols.teams.findOne({ _id: req.params.id });
    if (!existing) return res.status(404).json({ error: 'Team not found' });
    const patch = { updatedAt: now() };
    if (req.body?.name !== undefined) {
      patch.name = clean(req.body.name, 120);
      if (!patch.name) return res.status(400).json({ error: 'Team name is required' });
    }
    if (req.body?.visible !== undefined) patch.visible = req.body.visible !== false;
    if (req.body?.showOnWebsite !== undefined) patch.showOnWebsite = Boolean(req.body.showOnWebsite);
    if (req.body?.order !== undefined) patch.order = Number(req.body.order) || 0;
    await cols.teams.updateOne({ _id: req.params.id }, { $set: patch });
    await audit(cols, req, 'team.update', existing.name);
    return res.json({ ...existing, ...patch });
  } catch (err) { return next(err); }
});

router.delete('/teams/:id', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    const cols = await collections();
    const existing = await cols.teams.findOne({ _id: req.params.id });
    if (!existing) return res.status(404).json({ error: 'Team not found' });
    // Employees stay in the directory; only the team grouping goes.
    const members = await cols.teamMembers.find({});
    for (const e of members.filter((m) => (m.teamIds || []).includes(req.params.id))) {
      await cols.teamMembers.updateOne(
        { _id: e._id },
        { $set: { teamIds: e.teamIds.filter((id) => id !== req.params.id), updatedAt: now() } },
      );
    }
    await cols.teams.deleteOne({ _id: req.params.id });
    await audit(cols, req, 'team.delete', existing.name);
    return res.json({ ok: true });
  } catch (err) { return next(err); }
});

// Replace a team's member list (ordered). Picks existing employees only.
router.put('/teams/:id/members', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const team = await cols.teams.findOne({ _id: req.params.id });
    if (!team) return res.status(404).json({ error: 'Team not found' });
    const memberIds = Array.isArray(req.body?.memberIds) ? [...new Set(req.body.memberIds.map(String))] : [];
    const employees = await cols.teamMembers.find({});
    const known = new Set(employees.map((e) => e._id));
    const unknown = memberIds.filter((id) => !known.has(id));
    if (unknown.length) return res.status(400).json({ error: 'Unknown employee id(s): ' + unknown.join(', ') });
    for (const e of employees) {
      const inTeam = memberIds.includes(e._id);
      const wasIn = (e.teamIds || []).includes(team._id);
      if (inTeam === wasIn && !inTeam) continue;
      const teamIds = inTeam
        ? [...new Set([...(e.teamIds || []), team._id])]
        : (e.teamIds || []).filter((id) => id !== team._id);
      const teamOrders = { ...(e.teamOrders || {}) };
      if (inTeam) teamOrders[team._id] = memberIds.indexOf(e._id) + 1;
      else delete teamOrders[team._id];
      await cols.teamMembers.updateOne({ _id: e._id }, { $set: { teamIds, teamOrders, updatedAt: now() } });
    }
    await audit(cols, req, 'team.members', `${team.name}: ${memberIds.length} member(s)`);
    return res.json({ ok: true, teamId: team._id, memberIds });
  } catch (err) { return next(err); }
});

module.exports = router;
