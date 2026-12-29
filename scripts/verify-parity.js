const fs = require('fs');
const path = require('path');
const http = require('http');

const { load } = require('cheerio');

const CLONE_TEMPLATE_DIR = (process.env.BASELINE_TEMPLATE_DIR || 'C:\\Users\\HP\\Downloads\\westerncf-baseline-updated\\backend\\templates');
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

function fetchRendered(slug) {
  return new Promise((resolve, reject) => {
    const url = `${BACKEND_URL}/api/site/render/${encodeURIComponent(slug)}`;
    const req = http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} for ${slug}`));
        resolve(data);
      });
    });
    req.on('error', reject);
    req.setTimeout(8000, () => { req.destroy(new Error('timeout')); });
  });
}

async function directRender(slug) {
  // Fallback: render via the backend service directly (no HTTP server needed).
  const { getDatabase } = require('../backend/src/config/db');
  const { renderPage } = require('../backend/src/services/render');
  const { cols } = await getDatabase();
  return renderPage(slug, cols, 'published');
}

async function getRendered(slug) {
  try {
    return await fetchRendered(slug);
  } catch {
    return await directRender(slug);
  }
}

function decodeEntities(s) {
  return String(s ?? '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function normText(s) {
  return decodeEntities(String(s ?? ''))
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function visibleText($) {
  $('script, style, noscript').remove();
  return normText($.root().text());
}

function images($) {
  return $('img')
    .map((_, el) => {
      const $el = $(el);
      return [normText($el.attr('src') || ''), normText($el.attr('alt') || '')];
    })
    .get();
}

function links($) {
  return $('a')
    .map((_, el) => {
      const $el = $(el);
      return [normText($el.attr('href') || ''), normText($el.attr('title') || '')];
    })
    .get();
}

function classes($) {
  return $('[class]')
    .map((_, el) => normText($(el).attr('class') || ''))
    .get();
}

function sectionOrder($) {
  return $('main > *')
    .map((_, el) => {
      const $el = $(el);
      const cls = normText($el.attr('class') || '');
      return $el.prop('tagName') + (cls ? '.' + cls : '');
    })
    .get();
}

function compareArrays(a, b, label) {
  const diffs = [];
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const av = JSON.stringify(a[i] ?? null);
    const bv = JSON.stringify(b[i] ?? null);
    if (av !== bv) diffs.push(`[${i}] rendered=${av} baseline=${bv}`);
  }
  return diffs.length ? [`${label} (${a.length} vs ${b.length} items)`].concat(diffs) : null;
}

async function checkSlug(slug) {
  const baselineHtml = fs.readFileSync(path.join(CLONE_TEMPLATE_DIR, slug + '.html'), 'utf8');
  const renderedHtml = await getRendered(slug);
  if (!renderedHtml) return [{ slug, reason: 'no rendered html' }];

  const $r = load(renderedHtml);
  const $b = load(baselineHtml);

  const problems = [];

  const rt = visibleText($r);
  const bt = visibleText($b);
  if (rt !== bt) {
    problems.push('visible text differs');
    problems.push('  RENDERED: ' + JSON.stringify(rt.slice(0, 200)));
    problems.push('  BASELINE: ' + JSON.stringify(bt.slice(0, 200)));
  }

  const ri = images($r);
  const bi = images($b);
  const di = compareArrays(ri, bi, 'images');
  if (di) problems.push(...di);

  const rl = links($r);
  const bl = links($b);
  const dl = compareArrays(rl, bl, 'links');
  if (dl) problems.push(...dl);

  const rc = classes($r);
  const bc = classes($b);
  const dc = compareArrays(rc, bc, 'css classes');
  if (dc) problems.push(...dc);

  const rs = sectionOrder($r);
  const bs = sectionOrder($b);
  const ds = compareArrays(rs, bs, 'section order');
  if (ds) problems.push(...ds);

  return problems.length ? [{ slug, problems }] : [];
}

const REMOVED_SLUGS = new Set([
  'cart','checkout-2',
  'ourcountries','ourcountries-australia','ourcountries-bangladesh','ourcountries-canada','ourcountries-china','ourcountries-new-zealand','ourcountries-switzerland','ourcountries-united-kingdom','ourcountries-united-states','country-categories-australia','country-categories-bangladesh','country-categories-canada','country-categories-china','country-categories-new-zealand','country-categories-switzerland','country-categories-united-kingdom','country-categories-united-states',
  'courses','courses-ibusiness-english-spoken-course-for-beginners','courses-internation-english-language-testing-systems-ielts','courses-native-english-spoken-course-for-business','courses-spanish-language-course-for-jobs-seekers','courses-special-training-on-machineries-components-engineering','courses-test-of-english-as-a-foreign-language-toefl','course-category-business','course-category-english','course-category-ielts','course-category-toefl','course-category-training',
  'appointment-request-confirmation',
  'services','ourservices','service-categories-education-of-child','service-categories-student-of-2022','service-categories-tourist-visa-status','service-categories-united-state-tours','service-categories-usa-work-visa','service-categories-work-from-outside',
]);

async function deletedBlogSlugs() {
  try {
    const envPath = path.join(__dirname, '..', '.env.local');
    if (fs.existsSync(envPath)) {
      for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
        if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
      }
    }
    const { getDatabase } = require('../backend/src/config/db');
    const { cols } = await getDatabase();
    const docs = await cols.pages.find({});
    const present = new Set(docs.map((d) => d._id || d.slug));
    const files = fs.readdirSync(CLONE_TEMPLATE_DIR).filter((f) => f.endsWith('.html')).map((f) => path.basename(f, '.html'));
    return new Set(files.filter((s) => s.startsWith('blog-') && !present.has(s)));
  } catch {
    return new Set();
  }
}

async function main() {
  const files = fs.readdirSync(CLONE_TEMPLATE_DIR).filter((f) => f.endsWith('.html')).sort();
  const deletedBlogs = await deletedBlogSlugs();
  const failures = [];
  let checked = 0;
  for (const file of files) {
    const slug = path.basename(file, '.html');
    if (REMOVED_SLUGS.has(slug) || deletedBlogs.has(slug)) continue;
    checked++;
    const res = await checkSlug(slug);
    if (res.length) failures.push(...res);
  }
  console.log(`Parity check: ${checked} routes, ${failures.length} with differences`);
  for (const f of failures) {
    console.log(`\n--- ${f.slug} ---`);
    for (const p of f.problems) console.log(p);
  }
  process.exit(failures.length ? 1 : 0);
}

main().catch((err) => {
  console.error('Parity check failed:', err);
  process.exit(2);
});
