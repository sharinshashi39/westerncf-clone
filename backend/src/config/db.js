const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const { fileCollection } = require('./store');
const {
  DEFAULT_SETTINGS,
  DEFAULT_NAV,
  DEFAULT_FOOTER_COLUMNS,
  DEFAULT_TEAMS,
  DEFAULT_MEMBERS,
} = require('./defaults');
const {
  listTemplates,
  readTemplate,
  extractMainBounds,
  splitTopLevel,
  labelFromHtml,
  extractFields,
  buildSkeleton,
  slugFromFilename,
} = require('../services/render');

const path = require('path');
const fs = require('fs');

const COLLECTIONS = [
  'settings',
  'menus',
  'pages',
  'adminUsers',
  'teams',
  'teamMembers',
  'studyCountries',
  'writers',
  'categories',
  'tags',
  'blogPosts',
];

const CLONE_TEMPLATE_DIR = path.join(__dirname, '..', '..', '..', '..', 'westerncf-clone', 'backend', 'templates');

let cached = null;

function mongoCollection(col, db) {
  return {
    async find(filter = {}, options = {}) {
      let cursor = db.collection(col).find(filter);
      if (options.sort) cursor = cursor.sort(options.sort);
      return cursor.toArray();
    },
    async findOne(filter = {}) {
      return db.collection(col).findOne(filter);
    },
    async countDocuments(filter = {}) {
      return db.collection(col).countDocuments(filter);
    },
    async insertOne(doc) {
      return db.collection(col).insertOne(doc);
    },
    async updateOne(filter = {}, update = {}, options = {}) {
      return db.collection(col).updateOne(filter, update, options);
    },
    async deleteOne(filter = {}) {
      return db.collection(col).deleteOne(filter);
    },
  };
}

async function getDatabase() {
  if (cached) return cached;

  const uri = (process.env.MONGODB_URI || '').trim();
  const dbName = (process.env.MONGODB_DB || 'westerncf_cms').trim();
  let db = null;
  let mode = 'local';

  if (uri) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    await client.connect();
    db = client.db(dbName);
    mode = 'mongodb-atlas';
  }

  const cols = {};
  for (const name of COLLECTIONS) {
    cols[name] = db ? mongoCollection(name, db) : fileCollection(name);
  }

  await seed(cols);
  cached = { db, mode, cols };
  return cached;
}

async function seed(cols) {
  const now = new Date().toISOString();

  if (!(await cols.settings.findOne({ _id: 'main' }))) {
    await cols.settings.insertOne({ _id: 'main', ...DEFAULT_SETTINGS, updatedAt: now });
  }

  if (!(await cols.menus.findOne({ _id: 'main' }))) {
    await cols.menus.insertOne({
      _id: 'main',
      nav: DEFAULT_NAV,
      footerColumns: DEFAULT_FOOTER_COLUMNS,
      navCustomized: false,
      footerCustomized: false,
      updatedAt: now,
    });
  }

  const email = (process.env.DEFAULT_ADMIN_EMAIL || 'admin@westerncf.com').toLowerCase();
  const password = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@12345';
  if ((await cols.adminUsers.countDocuments({})) === 0) {
    await cols.adminUsers.insertOne({
      _id: 'admin-1',
      name: 'Super Admin',
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: 'super-admin',
      createdAt: now,
    });
  }

  if ((await cols.teams.countDocuments({})) === 0) {
    for (const t of DEFAULT_TEAMS) {
      await cols.teams.insertOne({ _id: 'team-' + t.order, name: t.name, order: t.order, visible: t.visible, createdAt: now });
    }
  }

  if ((await cols.teamMembers.countDocuments({})) === 0) {
    const teams = await cols.teams.find({});
    const byName = Object.fromEntries(teams.map((t) => [t.name, t._id]));
    for (const m of DEFAULT_MEMBERS) {
      await cols.teamMembers.insertOne({
        _id: 'member-' + m.order,
        name: m.name,
        designation: m.designation,
        photo: m.photo,
        bio: '',
        email: '',
        phone: '',
        teamIds: m.teams.map((n) => byName[n]).filter(Boolean),
        teamOrders: {},
        order: m.order,
        visible: m.visible,
        createdAt: now,
      });
    }
  }

  await seedStudyCountries(cols);
  await seedPages(cols, now);
}

async function seedStudyCountries(cols) {
  if ((await cols.studyCountries.countDocuments({})) > 0) return;
  const now = new Date().toISOString();
  const STUDY_NAV_ORDER = [
    { slug: 'australia', label: 'Study in Australia', countryName: 'Australia', href: 'study-in-australia-from-bangladesh.html' },
    { slug: 'new-zealand', label: 'Study in New Zealand', countryName: 'New Zealand', href: 'study-in-new-zealand.html' },
    { slug: 'uk', label: 'Study in UK', countryName: 'UK', href: 'study-in-uk.html' },
    { slug: 'hungary', label: 'Study in Hungary', countryName: 'Hungary', href: 'study-in-hungary.html' },
    { slug: 'greece', label: 'Study in Greece', countryName: 'Greece', href: 'study-in-greece-from-bangladesh.html' },
    { slug: 'malta', label: 'Study in Malta', countryName: 'Malta', href: 'study-in-malta-from-bangladesh.html' },
    { slug: 'cyprus', label: 'Study in Cyprus', countryName: 'Cyprus', href: 'study-in-cyprus-from-bangladesh.html' },
    { slug: 'ireland', label: 'Study in Ireland', countryName: 'Ireland', href: 'study-in-ireland.html' },
    { slug: 'malaysia', label: 'Study in Malaysia', countryName: 'Malaysia', href: 'study-in-malaysia-from-bangladesh.html' },
    { slug: 'denmark', label: 'Study in Denmark', countryName: 'Denmark', href: 'study-in-denmark-from-bangladesh.html' },
    { slug: 'finland', label: 'Study in Finland', countryName: 'Finland', href: 'study-in-finland-from-bangladesh.html' },
    { slug: 'france', label: 'Study in France', countryName: 'France', href: 'study-in-france.html' },
    { slug: 'sweden', label: 'Study in Sweden', countryName: 'Sweden', href: 'study-in-sweden-from-bangladesh.html' },
    { slug: 'dubai', label: 'Study in Dubai', countryName: 'Dubai', href: 'study-in-dubai.html' },
    { slug: 'china', label: 'Study in China', countryName: 'China', href: 'study-in-china.html' },
    { slug: 'countries', label: 'See All Countries', countryName: 'All Countries', href: 'countries.html', builtin: true },
  ];
  for (const [i, entry] of STUDY_NAV_ORDER.entries()) {
    const templatePath = path.join(CLONE_TEMPLATE_DIR, slugFromFilename(entry.href) + '.html');
    const template = fs.existsSync(templatePath) ? fs.readFileSync(templatePath, 'utf8') : null;
    const bounds = template ? extractMainBounds(template) : null;
    const mainContent = bounds ? template.slice(bounds.contentStart, bounds.contentEnd) : '';
    const blocks = mainContent ? splitTopLevel(mainContent) : [];
    const sections = blocks.map((b, si) => ({
      id: 'sec-' + (si + 1),
      label: labelFromHtml(b.html, si),
      visible: true,
      order: si,
      data: {
        htmlSkeleton: buildSkeleton(b.html, extractFields(b.html)),
        fields: extractFields(b.html),
        values: {},
      },
    }));
    await cols.studyCountries.insertOne({
      _id: entry.slug,
      slug: entry.slug,
      countryName: entry.countryName,
      label: entry.label,
      templateSlug: slugFromFilename(entry.href) || null,
      order: i,
      visible: true,
      builtin: !!entry.builtin,
      sections,
      publishedSections: JSON.parse(JSON.stringify(sections)),
      createdAt: now,
      updatedAt: now,
    });
  }
}

async function seedPages(cols, now) {
  if (!fs.existsSync(CLONE_TEMPLATE_DIR)) return;
  const files = fs.readdirSync(CLONE_TEMPLATE_DIR).filter((f) => f.endsWith('.html')).sort();
  for (const file of files) {
    const slug = slugFromFilename(file);
    const existing = await cols.pages.findOne({ _id: slug });
    if (existing) continue;
    const html = fs.readFileSync(path.join(CLONE_TEMPLATE_DIR, file), 'utf8');
    const bounds = extractMainBounds(html);
    if (!bounds) continue;
    const shellHead = html.slice(0, bounds.contentStart);
    const shellTail = html.slice(bounds.contentEnd);
    const mainContent = html.slice(bounds.contentStart, bounds.contentEnd);
    const blocks = splitTopLevel(mainContent);
    const sections = blocks.map((b, i) => ({
      id: 'sec-' + (i + 1),
      label: labelFromHtml(b.html, i),
      type: 'section',
      order: i,
      visible: true,
      data: {
        htmlSkeleton: buildSkeleton(b.html, extractFields(b.html)),
        fields: extractFields(b.html),
        values: {},
      },
    }));
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? decodeEntities(titleMatch[1]).trim() : slug;
    const descMatch = html.match(/<meta[^>]+name\s*=\s*"description"[^>]+content\s*=\s*"([^"]*)"/i);
    const description = descMatch ? decodeEntities(descMatch[1]).trim() : '';
    await cols.pages.insertOne({
      _id: slug,
      slug,
      type: 'page',
      title,
      status: 'published',
      seo: { title, description, shareImage: null },
      shellHead,
      shellTail,
      sections,
      publishedSections: JSON.parse(JSON.stringify(sections)),
      createdAt: now,
      updatedAt: now,
    });
  }
}

function decodeEntities(s) {
  return String(s ?? '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(parseInt(code, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
}

async function collections() {
  return (await getDatabase()).cols;
}

async function dbMode() {
  return (await getDatabase()).mode;
}

module.exports = { getDatabase, collections, dbMode };
