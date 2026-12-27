const cheerio = require('cheerio');
const { extractFields, buildSkeleton } = require('./render');

const HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4']);

function slugify(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function cleanText(s) {
  return String(s || '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

function decodeEntities(s) {
  return String(s ?? '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, c) => String.fromCodePoint(parseInt(c, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, c) => String.fromCodePoint(parseInt(c, 16)))
    .replace(/&amp;/g, '&');
}

function nameFromChunk(html, index) {
  const $ = cheerio.load('<div>' + html + '</div>');
  const root = $('div').first();
  const heading = root.find('h1, h2, h3, h4').first();
  if (heading.length) {
    if (heading[0].name === 'h1') return 'Hero';
    const t = cleanText(heading.text());
    if (t) return normalizeHeading(t, html);
  }
  const cls = root.attr('class') || '';
  if (/au-hero|inner-hero/.test(cls)) return 'Hero';
  if (/au-cta/.test(cls)) return 'Consultation Banner';
  if (/au-videos|video/.test(cls)) return 'Videos';
  if (/au-faq|faq/.test(cls)) return 'FAQs';
  if (/au-success/.test(cls)) return 'Success Stories';
  if (/au-unis/.test(cls)) return 'Partner Universities';
  if (/form/.test(html)) return 'Consultation Form';
  return 'Section ' + (index + 1);
}

function normalizeHeading(t, html) {
  if (/at a glance/i.test(t)) return 'At a Glance';
  if (/get free consultancy/i.test(t)) return 'Consultation Banner';
  if (/tuition fees/i.test(t)) return 'Tuition Fees';
  if (/success stories/i.test(t)) return 'Success Stories';
  if (/partner university/i.test(t)) return 'Partner Universities';
  if (/^faqs?$/i.test(t)) return 'FAQs';
  if (/scholarships/i.test(t)) return 'Scholarships & Intakes';
  if (/study in /i.test(t)) return 'Admission Requirements';
  if (/admission/i.test(t)) return 'Admission Requirements';
  if (/intakes/i.test(t)) return 'Intakes';
  if (/scholarships/i.test(t)) return 'Scholarships';
  return t.slice(0, 60);
}

function plainLabels(html, fields) {
  const $ = cheerio.load('<div>' + html + '</div>');
  const root = $('div').first();
  const labelByValue = new Map();

  // Fact rows like <div class="au-glance-row"><strong>Capital</strong><span>:</span><span>Canberra</span></div>
  root.find('.au-glance-row, .facts-row, tr').each((_, row) => {
    const key = cleanText($(row).find('strong, th, td').first().text()).replace(/:$/, '').trim();
    if (!key) return;
    $(row).find('span, td').each((i, el) => {
      if (i === 0) return;
      const val = cleanText($(el).text());
      if (val && val !== ':') labelByValue.set(val, key);
    });
  });

  return fields.map((f) => {
    const raw = String(f.label || '');
    const plain = raw.includes('·') ? raw.split('·').slice(1).join('·').trim() : raw;
    const tag = raw.split('·')[0].trim().toUpperCase();
    const val = cleanText(f.value);
    const hint = labelByValue.get(val);
    let label = hint || plain;
    if (!label || /^[:.,;\-\s]+$/.test(label)) {
      if (tag.startsWith('IMG')) label = 'Image';
      else if (tag.startsWith('A HREF')) label = 'Link URL';
      else if (tag.startsWith('A ')) label = 'Link text';
      else if (tag.startsWith('H')) label = 'Heading';
      else if (tag.startsWith('TH')) label = 'Table heading';
      else if (tag.startsWith('TD')) label = 'Table cell';
      else if (tag.startsWith('LI')) label = 'List item';
      else label = 'Text';
    }
    return { ...f, label, value: decodeEntities(f.value) };
  });
}

/**
 * Split an interpolated <main> body into well-formed, contiguous sections at
 * direct block boundaries (recursing through a single wrapper div).
 * Concatenating the returned chunk strings reproduces mainHtml byte-for-byte.
 */
function splitMainHtml(mainHtml) {
  const prefix = '<main>';
  const $ = cheerio.load(prefix + mainHtml + '</main>', { sourceCodeLocationInfo: true });
  let container = $('main')[0];

  // Unwrap single wrapper div (e.g. <div class="au-wrap">)
  while (container && container.type === 'tag' && container.children) {
    const tags = container.children.filter((c) => c.type === 'tag');
    const nonEmptyText = container.children.filter((c) => c.type === 'text' && cleanText(c.data));
    if (tags.length === 1 && nonEmptyText.length === 0) container = tags[0];
    else break;
  }
  if (!container || !container.sourceCodeLocation) return null;

  const loc = container.sourceCodeLocation;
  const wrapperStart = loc.startTag.startOffset - prefix.length;
  const innerStart = loc.startTag.endOffset - prefix.length;
  const innerEnd = loc.endTag.startOffset - prefix.length;
  const wrapperEnd = loc.endTag.endOffset - prefix.length;

  const children = (container.children || []).filter((c) => c.type === 'tag' && c.sourceCodeLocation);
  if (!children.length) return null;

  // Contiguous raw slices including any whitespace between children
  let cursor = innerStart;
  const chunks = [];
  for (const child of children) {
    const start = child.sourceCodeLocation.startOffset - prefix.length;
    const end = child.sourceCodeLocation.endOffset - prefix.length;
    if (start < cursor) return null; // not contiguous — bail, don't risk loss
    const lead = mainHtml.slice(cursor, start);
    const body = mainHtml.slice(start, end);
    chunks.push({ html: lead + body, start, end, hasHeading: $(child).find('h1,h2,h3,h4').length > 0 || HEADING_TAGS.has(child.name) });
    cursor = end;
  }
  const tail = mainHtml.slice(cursor, innerEnd);
  if (tail) chunks[chunks.length - 1].html += tail;

  // Verify byte-for-byte losslessness before grouping
  const joined = chunks.map((c) => c.html).join('');
  const expected = mainHtml.slice(innerStart, innerEnd);
  if (joined !== expected) return null;

  // Group blocks: a chunk with a heading starts a new section; heading-less chunks join previous
  const groups = [];
  for (const c of chunks) {
    if (c.hasHeading || groups.length === 0) groups.push(c.html);
    else groups[groups.length - 1] += c.html;
  }

  // Preserve the wrapper's opening and closing tags exactly (lossless + CSS layout)
  groups[0] = mainHtml.slice(wrapperStart, innerStart) + groups[0];
  groups[groups.length - 1] += mainHtml.slice(innerEnd, wrapperEnd);

  return groups.map((html, i) => {
    const label = nameFromChunk(html, i);
    const fields = plainLabels(html, extractFields(html));
    return {
      id: 'sec-' + (i + 1),
      label,
      type: 'split-' + slugify(label),
      order: i,
      visible: true,
      data: {
        htmlSkeleton: buildSkeleton(html, fields),
        fields,
        values: {},
      },
    };
  });
}

/** Build a full split page document from an existing legacy page doc. */
function splitPageDoc(pageDoc) {
  const legacy = (pageDoc.sections || [])[0];
  if (!legacy || !legacy.data?.htmlSkeleton) return null;
  const data = legacy.data;
  const interpolated = data.htmlSkeleton.replace(/\{\{FIELD:([^}]+)\}\}/g, (m, id) => {
    let val = '';
    if (data.values && Object.prototype.hasOwnProperty.call(data.values, id)) val = data.values[id];
    else {
      const f = (data.fields || []).find((x) => x.id === id);
      val = f ? f.value : '';
    }
    return String(val ?? '');
  });
  const sections = splitMainHtml(interpolated);
  if (!sections) return null;
  return { ...pageDoc, sections, publishedSections: JSON.parse(JSON.stringify(sections)) };
}

module.exports = { splitMainHtml, splitPageDoc, plainLabels, cleanText };
