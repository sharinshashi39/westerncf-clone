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
  readTemplate,
  extractMainBounds,
  extractStudySections,
  extractFields,
  slugFromFilename,
  getCountryTemplate,
} = require('../services/render');

const COLLECTIONS = [
  'settings',
  'menus',
  'pages',
  'studyCountries',
  'teams',
  'teamMembers',
  'items',
  'leads',
  'adminUsers',
];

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
}

async function seedStudyCountries(cols) {
  if ((await cols.studyCountries.countDocuments({})) > 0) return;
  const now = new Date().toISOString();
  const templateBySlug = {};
  STUDY_NAV_ORDER.forEach((entry) => {
    templateBySlug[entry.slug] = slugFromFilename(entry.href);
  });
  for (const [i, entry] of STUDY_NAV_ORDER.entries()) {
    const template = readTemplate(templateBySlug[entry.slug]);
    const bounds = template ? extractMainBounds(template) : null;
    const mainContent = bounds ? template.slice(bounds.contentStart, bounds.contentEnd) : '';
    const originalSections = mainContent ? extractStudySections(mainContent) : [];
    const sections = originalSections.map((s, si) => ({
      id: s.id,
      label: s.label,
      visible: true,
      order: si,
      fields: extractFields(s.html),
      values: {},
      customHtml: '',
    }));
    await cols.studyCountries.insertOne({
      _id: entry.slug,
      slug: entry.slug,
      countryName: entry.countryName,
      label: entry.label,
      templateSlug: templateBySlug[entry.slug] || null,
      order: i,
      visible: true,
      builtin: !!entry.builtin,
      sections,
      publishedSections: [],
      createdAt: now,
      updatedAt: now,
    });
  }
}

async function collections() {
  return (await getDatabase()).cols;
}

async function dbMode() {
  return (await getDatabase()).mode;
}

module.exports = { getDatabase, collections, dbMode };
