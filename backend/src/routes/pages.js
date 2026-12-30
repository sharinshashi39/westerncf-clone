const express = require('express');
const { collections } = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { buildCountrySections, SECTION_TEMPLATES } = require('../services/sectionTemplates');
const { CANONICAL_GROUPS, normalizeGroup, assignGroupBySlug, findTopLevel, childMatches } = require('../services/groups');

const router = express.Router();

function navHref(slug) {
  return `${slug}.html`;
}

async function getNav(cols) {
  const m = await cols.menus.findOne({ _id: 'main' });
  return (m && m.nav) || [];
}

async function saveNav(cols, nav) {
  await cols.menus.updateOne({ _id: 'main' }, { $set: { nav, updatedAt: new Date().toISOString() } });
}

// Keep the public menu in sync with a page's group/visibility. Never throws for missing menus.
async function syncPageNav(cols, page, { published, visible }) {
  if (!page || !page.group) return;
  const nav = await getNav(cols);
  let top = findTopLevel(nav, page.group);
  if (!top) {
    if (!published) return;
    top = { label: page.group, children: [] };
    nav.push(top);
  }
  const slug = page.slug;
  let parent = null;
  let child = null;
  for (const n of nav) {
    const c = (n.children || []).find((c) => childMatches(c, slug));
    if (c) { parent = n; child = c; break; }
  }
  if (child) {
    if (parent !== top) {
      if (parent.children) parent.children = parent.children.filter((c) => c !== child);
      if (!top.children) top.children = [];
      top.children.push(child);
    }
    if (visible !== undefined) child.visible = visible;
    child.href = navHref(slug);
  } else if (published || visible === true) {
    if (!top.children) top.children = [];
    top.children.push({ label: page.title || slug, href: navHref(slug), visible: visible !== undefined ? visible : true, autoAdded: true });
  }
  await saveNav(cols, nav);
}

async function removePageNav(cols, slug) {
  const nav = await getNav(cols);
  let changed = false;
  for (const n of nav) {
    if (n.children && n.children.some((c) => childMatches(c, slug))) {
      n.children = n.children.filter((c) => !childMatches(c, slug));
      changed = true;
    }
  }
  if (changed) await saveNav(cols, nav);
}

function pageListItem(d) {
  return {
    slug: d._id,
    title: d.title || d._id,
    type: d.type || 'page',
    group: d.group || null,
    status: d.status || 'draft',
    seo: d.seo || {},
    updatedAt: d.updatedAt || null,
    publishedAt: d.publishedAt || null,
    sectionCount: Array.isArray(d.sections) ? d.sections.length : 0,
    hasUnsaved: d.status === 'published' && Boolean(d.updatedAt) && (!d.publishedAt || new Date(d.updatedAt) > new Date(d.publishedAt)),
  };
}

router.post('/pages', requireAuth, async (req, res, next) => {
  try {
    const { type, title, slug, countryName, group, navVisible } = req.body || {};
    const slugSource = String(slug || title || '').toLowerCase();
    const pageSlug = slugSource.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (!pageSlug) return res.status(400).json({ error: 'title or slug required' });
    const cols = await collections();
    const existing = await cols.pages.findOne({ _id: pageSlug });
    if (existing) return res.status(409).json({ error: 'Page with this slug already exists' });
    const now = new Date().toISOString();
    const resolvedGroup = normalizeGroup(group)
      || (type === 'country' || type === 'study-abroad-country' ? 'Study Abroad'
        : type === 'blog-post' ? 'Blog'
        : type === 'service' ? 'Our Services'
        : 'Main Pages');
    let sections = [];
    if (type === 'country' || type === 'study-abroad-country') {
      sections = buildCountrySections(countryName || title);
    } else if (type === 'blog-post') {
      sections = [{ id: 'sec-1', type: 'richTextLegal', label: 'Blog Post', order: 0, visible: true, data: { heading: title, body: 'Write your post content here.', fields: SECTION_TEMPLATES['richTextLegal'].fields } }];
    } else if (type === 'service') {
      sections = [{ id: 'sec-1', type: 'serviceBanner', label: 'Service Banner', order: 0, visible: true, data: { heading: title, subheading: '', image: '', fields: SECTION_TEMPLATES['serviceBanner'].fields } }];
    } else {
      sections = [{ id: 'sec-1', type: 'hero', label: 'Hero', order: 0, visible: true, data: { heading: title, subheading: '', ctaLabel: 'Apply Now', ctaHref: 'apply-now.html', backgroundImage: '', fields: SECTION_TEMPLATES['hero'].fields } }];
    }
    const doc = {
      _id: pageSlug,
      slug: pageSlug,
      type: type || 'page',
      title: title || pageSlug,
      group: resolvedGroup,
      navVisible: navVisible !== undefined ? !!navVisible : true,
      status: 'draft',
      seo: { title: title || pageSlug, description: '', shareImage: null },
      sections,
      publishedSections: [],
      createdAt: now,
      updatedAt: now,
    };
    await cols.pages.insertOne(doc);
    // Menu entries are added when the page is published (see POST /pages/:slug/publish).
    return res.json({ ok: true, page: doc });
  } catch (err) {
    next(err);
  }
});

router.get('/pages', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const { q, status, type, group } = req.query || {};
    const docs = await cols.pages.find({});
    let list = docs.map(pageListItem);
    if (q) {
      const s = String(q).toLowerCase();
      list = list.filter((d) => (d.title || '').toLowerCase().includes(s) || d.slug.toLowerCase().includes(s));
    }
    if (status) list = list.filter((d) => d.status === status);
    if (type) list = list.filter((d) => d.type === type);
    if (group) list = list.filter((d) => d.group === group);
    list.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    return res.json(list);
  } catch (err) {
    next(err);
  }
});

router.get('/groups', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const pages = await cols.pages.find({});
    const counts = {};
    const slugsByGroup = {};
    pages.forEach((p) => {
      const g = p.group || 'Main Pages';
      counts[g] = (counts[g] || 0) + 1;
      (slugsByGroup[g] = slugsByGroup[g] || []).push(p.slug);
    });
    const groups = CANONICAL_GROUPS.map((name) => ({ name, count: counts[name] || 0, custom: false, slugs: slugsByGroup[name] || [] }));
    Object.keys(counts).forEach((g) => {
      if (!CANONICAL_GROUPS.includes(g)) groups.push({ name: g, count: counts[g], custom: true, slugs: slugsByGroup[g] || [] });
    });
    return res.json(groups);
  } catch (err) {
    next(err);
  }
});

router.post('/pages/backfill-groups', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    const cols = await collections();
    const nav = await getNav(cols);
    const navMap = {};
    nav.forEach((n) => {
      const label = normalizeGroup(n.label);
      (n.children || []).forEach((c) => {
        const s = String(c.href || '').replace(/\.html$/, '');
        if (s) navMap[s] = label;
      });
    });
    const pages = await cols.pages.find({});
    let updated = 0;
    for (const p of pages) {
      let g = p.group ? normalizeGroup(p.group) : null;
      if (!g) g = navMap[p.slug] || assignGroupBySlug(p.slug) || 'Main Pages';
      if (g !== p.group) {
        await cols.pages.updateOne({ _id: p.slug }, { $set: { group: g } });
        updated++;
      }
    }
    return res.json({ ok: true, updated, total: pages.length });
  } catch (err) {
    next(err);
  }
});

router.get('/pages/:slug', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const doc = await cols.pages.findOne({ _id: slug });
    if (!doc) return res.status(404).json({ error: 'Page not found' });
    return res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.put('/pages/:slug', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const now = new Date().toISOString();
    const body = req.body || {};
    // Whitelist: PUT may only edit content/metadata, never lifecycle fields.
    delete body.status;
    delete body.publishedSections;
    delete body.publishedAt;
    delete body._id;
    delete body.slug;
    delete body.createdAt;
    const existing = await cols.pages.findOne({ _id: slug });
    if (!existing) return res.status(404).json({ error: 'Page not found' });
    const merged = {
      ...existing,
      ...body,
      _id: slug,
      slug,
      updatedAt: now,
    };
    await cols.pages.updateOne({ _id: slug }, { $set: merged });
    const groupChanged = body.group !== undefined && body.group !== existing.group;
    const becomingPublished = existing.status !== 'published' && merged.status === 'published';
    if (groupChanged || becomingPublished) {
      await syncPageNav(cols, merged, {
        published: merged.status === 'published',
        visible: merged.status === 'published' ? (merged.navVisible !== false) : undefined,
      });
    }
    return res.json({ ok: true, updatedAt: now, page: merged });
  } catch (err) {
    next(err);
  }
});

router.post('/pages/:slug/publish', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const doc = await cols.pages.findOne({ _id: slug });
    if (!doc) return res.status(404).json({ error: 'Page not found' });
    const now = new Date().toISOString();
    await cols.pages.updateOne(
      { _id: slug },
      { $set: { status: 'published', publishedSections: doc.sections, publishedAt: now, updatedAt: now } }
    );
    await syncPageNav(cols, { ...doc, status: 'published', navVisible: doc.navVisible !== false }, { published: true, visible: doc.navVisible !== false });
    if (slug === 'team') {
      // Snapshot employees/teams: public Team page changes only on Publish.
      const [teams, employees] = await Promise.all([cols.teams.find({}), cols.teamMembers.find({})]);
      const snap = { _id: 'teamPublished', teams, employees, publishedAt: now };
      const existingSnap = await cols.settings.findOne({ _id: 'teamPublished' });
      if (existingSnap) await cols.settings.updateOne({ _id: 'teamPublished' }, { $set: snap });
      else await cols.settings.insertOne(snap);
    }
    return res.json({ ok: true, publishedAt: now });
  } catch (err) {
    next(err);
  }
});

router.delete('/pages/:slug', requireAuth, requireRole('super-admin'), async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const doc = await cols.pages.findOne({ _id: slug });
    if (!doc) return res.status(404).json({ error: 'Page not found' });
    await cols.pages.deleteOne({ _id: slug });
    try { await removePageNav(cols, slug); } catch (e) { /* nav cleanup is best-effort */ }
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/pages/:slug/duplicate', requireAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    const doc = await cols.pages.findOne({ _id: slug });
    if (!doc) return res.status(404).json({ error: 'Page not found' });
    const now = new Date().toISOString();
    const { title } = req.body || {};
    const newSlug = String(title || `${slug}-copy`).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (!newSlug) return res.status(400).json({ error: 'title required' });
    const duplicate = {
      _id: newSlug,
      slug: newSlug,
      type: doc.type,
      title: title || `Copy of ${doc.title || doc._id}`,
      group: doc.group || null,
      navVisible: doc.navVisible !== false,
      status: 'draft',
      seo: doc.seo || {},
      sections: JSON.parse(JSON.stringify(doc.sections || [])),
      publishedSections: [],
      createdAt: now,
      updatedAt: now,
    };
    const existing = await cols.pages.findOne({ _id: newSlug });
    if (existing) return res.status(409).json({ error: 'A page with that slug already exists' });
    await cols.pages.insertOne(duplicate);
    return res.json({ ok: true, page: duplicate });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
