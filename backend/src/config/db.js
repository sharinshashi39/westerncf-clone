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

const { assignGroupBySlug } = require('../services/groups');
const path = require('path');
const fs = require('fs');

const COLLECTIONS = [
  'settings',
  'menus',
  'pages',
  'adminUsers',
  'teams',
  'teamMembers',
  'writers',
  'categories',
  'tags',
  'blogPosts',
  'submissions',
  'whatsappTemplates',
  'auditLog',
];

const CLONE_TEMPLATE_DIR = process.env.BASELINE_TEMPLATE_DIR || path.join(__dirname, '..', '..', 'templates');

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

  if (db) {
    // Indexes for high-volume lead lists (search/filter/pipeline).
    await db.collection('submissions').createIndex({ createdAt: -1 }).catch(() => {});
    await db.collection('submissions').createIndex({ status: 1, createdAt: -1 }).catch(() => {});
    await db.collection('submissions').createIndex({ formType: 1, createdAt: -1 }).catch(() => {});
    await db.collection('submissions').createIndex({ email: 1 }).catch(() => {});
    await db.collection('submissions').createIndex({ phone: 1 }).catch(() => {});
    await db.collection('auditLog').createIndex({ at: -1 }).catch(() => {});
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
  const password = process.env.DEFAULT_ADMIN_PASSWORD;
  if (!password && (await cols.adminUsers.countDocuments({})) === 0) {
    console.warn('[seed] DEFAULT_ADMIN_PASSWORD is not set; skipping default admin creation. Set it in .env.local.');
  }
  if (password && (await cols.adminUsers.countDocuments({})) === 0) {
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

  await seedPages(cols, now);
}

async function seedPages(cols, now) {
  if (!fs.existsSync(CLONE_TEMPLATE_DIR)) return;
  const REMOVED_SLUGS = new Set(['cart','checkout-2','ourcountries','ourcountries-australia','ourcountries-bangladesh','ourcountries-canada','ourcountries-china','ourcountries-new-zealand','ourcountries-switzerland','ourcountries-united-kingdom','ourcountries-united-states','country-categories-australia','country-categories-bangladesh','country-categories-canada','country-categories-china','country-categories-new-zealand','country-categories-switzerland','country-categories-united-kingdom','country-categories-united-states','courses','courses-ibusiness-english-spoken-course-for-beginners','courses-internation-english-language-testing-systems-ielts','courses-native-english-spoken-course-for-business','courses-spanish-language-course-for-jobs-seekers','courses-special-training-on-machineries-components-engineering','courses-test-of-english-as-a-foreign-language-toefl','course-category-business','course-category-english','course-category-ielts','course-category-toefl','course-category-training','appointment-request-confirmation',
  // Casino / betting blog posts excluded per project spec (never re-seed)
  'blog-post-1xbet-online-free-download-apk-for-bangladesh-how-to-install-claim-bonuses-secure-payments',
  'blog-post-1xbet-promo-code-registration-security-guide-for-bangladesh',
  'blog-post-amunra-casino-app-was-du-wissen-musst',
  'blog-post-betboom-osterreich-schritte-und-methoden-fur-anmeldung-bonus-auszahlung',
  'blog-post-cactus-kazino-rukovodstvo-po-bezopasnosti',
  'blog-post-faro-prilozhenie-podrobnyy-bonus-gid-dlya-igrokov-faro-casino-v-rossii',
  'blog-post-fortune-play-test-der-komplette-guide-fur-osterreichische-spieler',
  'blog-post-gdfplay-app-praktischer-leitfaden-fur-osterreichische-spieler',
  'blog-post-jack-casino-osterreich-schritte-und-methoden-fur-registrierung-bonus-und-auszahlung',
  'blog-post-la-skachat-poshagovye-instrukcii-i-metody-ustanovki',
  'blog-post-navar-oficialnyy-sayt-polnyy-obzor-kazino-bonusov-registracii-i-vyvoda-sredstv',
  'blog-post-nouveau-code-promo-1xbet-aujourd-hui-cote-d-ivoire-ce-qu-il-faut-savoir',
  'blog-post-nouveau-connexion-1xbet-maroc-guide-complet-bonus-paiements-et-mobile',
  'blog-post-volk-oficialnyy-sayt-mobilnoe-prilozhenie-bonusy-i-bystrye-vyplaty-dlya-igrokov',
  'blog-post-wincity-zerkalo-bonusy-usloviya-i-sposoby-polucheniya-constrain',
  'blog-post-zooma-oficialnyy-sayt-mobilnoe-prilozhenie-obzor-i-rukovodstvo-po-ispolzovaniyu',
]);
  const removedBlogPages = new Set((await cols.settings.findOne({ _id: 'removedBlogPages' }))?.slugs || []);
  const files = fs.readdirSync(CLONE_TEMPLATE_DIR).filter((f) => f.endsWith('.html')).sort();
  for (const file of files) {
    const slug = slugFromFilename(file);
    if (REMOVED_SLUGS.has(slug) || removedBlogPages.has(slug)) continue;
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
      group: assignGroupBySlug(slug) || 'Main Pages',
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
