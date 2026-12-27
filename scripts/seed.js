const fs = require('fs');
const path = require('path');
const { getDatabase } = require('../backend/src/config/db');
const {
  extractMainBounds,
  splitTopLevel,
  labelFromHtml,
  extractFields,
  buildSkeleton,
  slugFromFilename,
} = require('../backend/src/services/render');

const CLONE_TEMPLATE_DIR = (process.env.BASELINE_TEMPLATE_DIR || '/home/bleeding_steel/projects/westerncf-clone/backend/templates');

function readTag(html, tagName, attr) {
  const re = new RegExp(`<${tagName}\\b([^>]*)>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const m = html.match(re);
  if (!m) return null;
  return decodeAttr(m[1], attr) || decodeEntities(m[2]).trim();
}

function decodeAttr(attrs, name) {
  const re = new RegExp(name + '\\s*=\\s*"([^"]*)"', 'i');
  const m = attrs.match(re);
  return m ? m[1] : null;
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

function extractTitle(html) {
  const m = html.match(/<title>([\s\S]*?)<\/title>/i);
  return m ? decodeEntities(m[1]).trim() : slugFromFilename(html) || 'Page';
}

function extractDescription(html) {
  const m = html.match(/<meta[^>]+name\s*=\s*"description"[^>]+content\s*=\s*"([^"]*)"/i);
  return m ? decodeEntities(m[1]).trim() : '';
}

function buildPageDoc(slug, html) {
  const bounds = extractMainBounds(html);
  if (!bounds) return null;

  const shellHead = html.slice(0, bounds.contentStart);
  const shellTail = html.slice(bounds.contentEnd);
  const mainContent = html.slice(bounds.contentStart, bounds.contentEnd);

  const blocks = splitTopLevel(mainContent);
  const sections = blocks.map((b, i) => {
    const fields = extractFields(b.html);
    return {
      id: 'sec-' + (i + 1),
      label: labelFromHtml(b.html, i),
      type: 'section',
      order: i,
      visible: true,
      data: {
        htmlSkeleton: buildSkeleton(b.html, fields),
        fields,
        values: {},
      },
    };
  });

  return {
    _id: slug,
    slug,
    type: 'page',
    title: extractTitle(html),
    status: 'published',
    seo: {
      title: extractTitle(html),
      description: extractDescription(html),
      shareImage: null,
    },
    shellHead,
    shellTail,
    sections,
    publishedSections: JSON.parse(JSON.stringify(sections)),
    updatedAt: new Date().toISOString(),
  };
}

async function main() {
  const files = fs.readdirSync(CLONE_TEMPLATE_DIR).filter((f) => f.endsWith('.html')).sort();
  console.log(`Found ${files.length} baseline templates`);

  const { cols } = await getDatabase();
  const now = new Date().toISOString();
  let imported = 0;
  let skipped = 0;

  for (const file of files) {
    const slug = slugFromFilename(file);
    const html = fs.readFileSync(path.join(CLONE_TEMPLATE_DIR, file), 'utf8');
    const doc = buildPageDoc(slug, html);
    if (!doc) { skipped++; continue; }
    const existing = await cols.pages.findOne({ _id: slug });
    const merged = { ...(existing || {}), ...doc, updatedAt: now };
    if (existing) await cols.pages.updateOne({ _id: slug }, { $set: merged });
    else await cols.pages.insertOne(merged);
    imported++;
  }

  console.log(`Seeded ${imported} pages (${skipped} skipped)`);
  const count = await cols.pages.countDocuments({});
  console.log(`Total pages in DB: ${count}`);

  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
