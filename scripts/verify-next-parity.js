// Next-side parity check for MIGRATED public routes.
// Compares http://localhost:3000/<slug> against the baseline template using the
// same cheerio dimensions as verify-parity.js (visible text, images src/alt,
// links href/title, section order). Does NOT require byte-identical HTML — the
// Tailwind phase replaces raw class-name equality with visual checks.
//
// Migrated slugs are listed in MIGRATED below. Add a slug here only after its
// real Next page ships. Run: npm run verify:next-parity

const fs = require('fs');
const path = require('path');
const http = require('http');

const { load } = require('cheerio');

const CLONE_TEMPLATE_DIR = process.env.BASELINE_TEMPLATE_DIR || '/home/bleeding_steel/projects/westerncf-clone/backend/templates';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// slugs whose public route now lives in Next.js (clean slug, no .html)
const MIGRATED = ['index', 'who-we-are', 'privacy-policy', 'training-professional-development'];

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        resolve(data);
      });
    });
    req.on('error', reject);
    req.setTimeout(10000, () => { req.destroy(new Error('timeout')); });
  });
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
  return $('img').map((_, el) => {
    const $el = $(el);
    return [normText($el.attr('src') || ''), normText($el.attr('alt') || '')];
  }).get();
}

function links($) {
  return $('a').map((_, el) => {
    const $el = $(el);
    return [normText($el.attr('href') || ''), normText($el.attr('title') || '')];
  }).get();
}

function sectionOrder($) {
  return $('main > *').map((_, el) => {
    const $el = $(el);
    const cls = normText($el.attr('class') || '');
    return $el.prop('tagName') + (cls ? '.' + cls : '');
  }).get();
}

function compareArrays(a, b, label) {
  const diffs = [];
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const av = JSON.stringify(a[i] ?? null);
    const bv = JSON.stringify(b[i] ?? null);
    if (av !== bv) diffs.push(`  [${i}] rendered=${av} baseline=${bv}`);
  }
  return diffs.length ? [`${label} (${a.length} vs ${b.length})`].concat(diffs) : null;
}

async function checkSlug(slug) {
  const url = slug === 'index' ? `${FRONTEND_URL}/` : `${FRONTEND_URL}/${slug}`;
  const baselineHtml = fs.readFileSync(path.join(CLONE_TEMPLATE_DIR, slug + '.html'), 'utf8');
  const renderedHtml = await fetchUrl(url);
  const $r = load(renderedHtml);
  const $b = load(baselineHtml);

  const problems = [];
  const rt = visibleText($r), bt = visibleText($b);
  if (rt !== bt) problems.push('visible text differs');
  const ri = images($r), bi = images($b);
  const imgDiff = compareArrays(ri, bi, 'images (src/alt)');
  if (imgDiff) problems.push(...imgDiff);
  const rl = links($r), bl = links($b);
  const linkDiff = compareArrays(rl, bl, 'links (href/title)');
  if (linkDiff) problems.push(...linkDiff);
  const rs = sectionOrder($r), bs = sectionOrder($b);
  const secDiff = compareArrays(rs, bs, 'section order');
  if (secDiff) problems.push(...secDiff);

  if (problems.length) {
    console.log(`FAIL - ${slug} (${url}):`);
    problems.slice(0, 20).forEach((p) => console.log('  ' + p));
    if (problems.length > 20) console.log(`  ... ${problems.length - 20} more`);
    return false;
  }
  console.log(`PASS - ${slug} (${url})`);
  return true;
}

(async () => {
  let okCount = 0;
  for (const slug of MIGRATED) {
    try {
      if (await checkSlug(slug)) okCount++;
    } catch (e) {
      console.log(`FAIL - ${slug}: ${e.message}`);
    }
  }
  console.log(`\nNext parity: ${okCount}/${MIGRATED.length} migrated routes OK`);
  process.exit(okCount === MIGRATED.length ? 0 : 1);
})();