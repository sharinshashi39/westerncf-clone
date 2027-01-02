const fs = require('fs');
const path = require('path');
const { renderTypedSection, isTypedSection } = require('./sectionTemplates');
const { DEFAULT_SETTINGS } = require('../config/defaults');

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const TEXT_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'a', 'button', 'strong', 'small', 'li', 'label', 'th', 'td', 'figcaption', 'blockquote', 'summary']);
const ATTR_FIELDS = {
  img: ['src', 'alt'],
  a: ['href', 'title'],
  input: ['placeholder', 'value'],
  source: ['src'],
  iframe: ['src'],
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

function slugFromFilename(file) {
  return path.basename(file, '.html').toLowerCase();
}

function extractMainBounds(html) {
  const m = html.match(/<main\b[^>]*>/i);
  if (!m) return null;
  const openStart = m.index;
  const contentStart = openStart + m[0].length;
  const contentEnd = html.indexOf('</main>', contentStart);
  if (contentEnd < 0) return null;
  return { openTag: m[0], openStart, contentStart, contentEnd };
}

function labelFromHtml(html, index) {
  const heading = html.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i);
  if (heading) {
    const text = decodeEntities(heading[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
    if (text) return text.slice(0, 60);
  }
  const cls = html.match(/class="([^"]+)"/i);
  if (cls) return cls[1].split(/\s+/).slice(0, 2).join(' ');
  return 'Section ' + (index + 1);
}

function splitTopLevel(html) {
  const tagRe = /<!--[\s\S]*?-->|<\/?[a-zA-Z][\w:-]*\b[^>]*>/g;
  let depth = 0;
  let start = 0;
  const blocks = [];
  let m;
  while ((m = tagRe.exec(html))) {
    if (m[0].startsWith('<!--')) continue;
    const isClose = m[0].startsWith('</');
    const tag = m[0].match(/^<\/?([a-zA-Z][\w:-]*)/)[1].toLowerCase();
    if (VOID_TAGS.has(tag)) continue;
    if (!isClose) depth++;
    else {
      depth--;
      if (depth === 0) {
        const chunk = html.slice(start, tagRe.lastIndex);
        if (chunk.trim()) blocks.push({ start, end: tagRe.lastIndex, html: chunk });
        start = tagRe.lastIndex;
      }
    }
  }
  const tail = html.slice(start);
  if (tail.trim()) blocks.push({ start, end: html.length, html: tail });
  return depth === 0 && blocks.length ? blocks : [{ start: 0, end: html.length, html }];
}

function appendAnswerFields(sectionHtml, fields) {
  const re = /<div\b([^>]*)>([\s\S]*?)<\/div>/gi;
  let m;
  let nextId = fields.length;
  while ((m = re.exec(sectionHtml)) !== null) {
    const attrs = m[1] || '';
    const clsM = attrs.match(/class\s*=\s*"([^"]*)"/i) || attrs.match(/class\s*=\s*'([^']*)'/i);
    const cls = clsM ? clsM[1] : '';
    if (!/(^|\s)answer(\s|$)/i.test(cls)) continue;
    const inner = m[2];
    const openEnd = m.index + m[0].indexOf('>') + 1;
    const closeStart = m.index + m[0].lastIndexOf('</div');
    const text = decodeEntities(inner).replace(/\s+/g, ' ').trim();
    if (!text) continue;
    nextId++;
    fields.push({ id: 'f' + nextId, kind: 'text', tag: 'div', attr: '', label: 'Answer · ' + text.slice(0, 48), value: text, start: openEnd, end: closeStart });
  }
}

function extractFields(sectionHtml) {
  const fields = [];
  const tagRe = /<(\/?)([a-zA-Z][\w:-]*)\b([^>]*)>/g;
  const stack = [];
  let prevEnd = 0;
  let m;

  function addField(kind, tag, attr, label, value, start, end) {
    fields.push({ id: 'f' + (fields.length + 1), kind, tag, attr: attr || '', label, value, start, end });
  }

  while ((m = tagRe.exec(sectionHtml))) {
    const isClose = m[1] === '/';
    const tag = m[2].toLowerCase();
    const attrs = m[3] || '';
    const textChunk = sectionHtml.slice(prevEnd, m.index);

    if (textChunk.trim()) {
      const relevant = stack.filter((t) => TEXT_TAGS.has(t));
      const blocked = stack.some((t) => ['script', 'style', 'svg'].includes(t));
      if (relevant.length && !blocked) {
        const parentTag = relevant[relevant.length - 1];
        const clean = decodeEntities(textChunk).replace(/\s+/g, ' ').trim();
        if (clean) {
          addField('text', parentTag, '', parentTag.toUpperCase() + ' · ' + clean.slice(0, 48), decodeEntities(textChunk), prevEnd, m.index);
        }
      }
    }

    if (!isClose) {
      if (ATTR_FIELDS[tag]) {
        const attrRe = /([a-zA-Z_:][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g;
        let am;
        while ((am = attrRe.exec(attrs))) {
          const attr = am[1].toLowerCase();
          if (!ATTR_FIELDS[tag].includes(attr)) continue;
          const val = am[3] !== undefined ? am[3] : am[4] !== undefined ? am[4] : am[5] || '';
          const valStart = m.index + 1 + tag.length + am.index + am[0].indexOf(am[2]);
          const qOffset = am[2].startsWith('"') || am[2].startsWith("'") ? 1 : 0;
          addField('attr', tag, attr, tag.toUpperCase() + ' ' + attr + ' · ' + val.slice(0, 40), decodeEntities(val), valStart + qOffset, valStart + am[2].length - qOffset);
        }
      }
      if (!VOID_TAGS.has(tag) && !/\/>$/.test(m[0])) stack.push(tag);
    } else {
      const idx = stack.lastIndexOf(tag);
      if (idx >= 0) stack.splice(idx);
    }
    prevEnd = tagRe.lastIndex;
  }

  appendAnswerFields(sectionHtml, fields);
  return fields.sort((a, b) => a.start - b.start).map((f, i) => ({ ...f, id: 'f' + (i + 1) }));
}

function buildSkeleton(html, fields) {
  let out = html;
  const sorted = [...fields].sort((a, b) => b.start - a.start);
  for (const f of sorted) {
    out = out.slice(0, f.start) + '{{FIELD:' + f.id + '}}' + out.slice(f.end);
  }
  return out;
}

function renderSection(skeleton, fields, values = {}) {
  return skeleton.replace(/\{\{FIELD:([^}]+)\}\}/g, (m, id) => {
    let val = '';
    if (values && Object.prototype.hasOwnProperty.call(values, id)) val = values[id];
    else {
      const f = fields.find((x) => x.id === id);
      val = f ? f.value : '';
    }
    return esc(String(val ?? ''));
  });
}

function replaceAllLiteral(str, find, repl) {
  if (!find || find === repl) return str;
  return str.split(find).join(repl);
}

function digits(s) {
  return String(s || '').replace(/\D/g, '');
}

function applySettings(html, settings) {
  if (!settings) return html;
  const s = { ...DEFAULT_SETTINGS, ...settings };
  const d = DEFAULT_SETTINGS;
  let out = html;

  if (s.openingHours !== d.openingHours) {
    out = replaceAllLiteral(out, 'Opening Time : ' + d.openingHours, 'Opening Time : ' + esc(s.openingHours));
  }
  if (s.locationUrl !== d.locationUrl) {
    out = replaceAllLiteral(out, d.locationUrl, esc(s.locationUrl));
  }
  if (s.siteName !== d.siteName) {
    out = replaceAllLiteral(out, '<h4>' + d.siteName + '</h4>', '<h4>' + esc(s.siteName) + '</h4>');
    out = replaceAllLiteral(out, d.siteName + '. All Rights Reserved', esc(s.siteName) + '. All Rights Reserved');
    out = replaceAllLiteral(out, 'alt="' + d.siteName + '"', 'alt="' + esc(s.siteName) + '"');
  }
  if (s.logo !== d.logo) out = replaceAllLiteral(out, 'src="' + d.logo + '"', 'src="' + esc(s.logo) + '"');
  if (s.footerLogo !== d.footerLogo) out = replaceAllLiteral(out, 'src="' + d.footerLogo + '"', 'src="' + esc(s.footerLogo) + '"');

  if (s.mobileAddress !== d.mobileAddress) {
    out = replaceAllLiteral(out, d.mobileAddress, esc(s.mobileAddress));
  } else if (s.address !== d.address) {
    out = replaceAllLiteral(out, d.mobileAddress, esc(s.address));
  }
  if (s.address !== d.address) {
    out = replaceAllLiteral(out, d.address, esc(s.address));
  }

  if (s.headerPhone !== d.headerPhone) {
    out = replaceAllLiteral(out, '>' + d.headerPhone + '<', '>' + esc(s.headerPhone) + '<');
  }
  if (s.shortPhone !== d.shortPhone) {
    out = replaceAllLiteral(out, '>' + d.shortPhone + '<', '>' + esc(s.shortPhone) + '<');
    out = replaceAllLiteral(out, 'tel:' + digits(d.shortPhone), 'tel:' + digits(s.shortPhone));
  }
  if (s.phone !== d.phone) {
    out = replaceAllLiteral(out, 'Phone: ' + d.phone, 'Phone: ' + esc(s.phone));
    if (s.headerPhone === d.headerPhone) {
      out = replaceAllLiteral(out, '>' + d.headerPhone + '<', '>' + esc(s.phone) + '<');
    }
    if (s.shortPhone === d.shortPhone) {
      const newShort = digits(s.phone).slice(-11) || s.phone;
      out = replaceAllLiteral(out, '>' + d.shortPhone + '<', '>' + esc(newShort) + '<');
      out = replaceAllLiteral(out, 'tel:' + digits(d.shortPhone), 'tel:' + digits(s.phone || newShort));
    }
    out = replaceAllLiteral(out, 'tel:' + digits(d.headerPhone), 'tel:' + digits(s.phone));
    out = replaceAllLiteral(out, d.phone, esc(s.phone));
  }

  if (s.whatsappUrl !== d.whatsappUrl) {
    out = replaceAllLiteral(out, d.whatsappUrl, esc(s.whatsappUrl));
  } else if (s.whatsapp !== d.whatsapp) {
    out = replaceAllLiteral(out, d.whatsappUrl, 'https://wa.me/' + digits(s.whatsapp));
  }
  if (s.whatsapp !== d.whatsapp) {
    out = replaceAllLiteral(out, 'WhatsApp: ' + d.whatsapp, 'WhatsApp: ' + esc(s.whatsapp));
    out = replaceAllLiteral(out, d.whatsapp, esc(s.whatsapp));
  }

  if (s.callWaUrl !== d.callWaUrl) {
    out = replaceAllLiteral(out, d.callWaUrl, esc(s.callWaUrl));
  } else if (s.callWaPhone !== d.callWaPhone) {
    out = replaceAllLiteral(out, d.callWaUrl, 'tel:' + digits(s.callWaPhone));
  }
  if (s.callWaPhone !== d.callWaPhone) {
    out = replaceAllLiteral(out, d.callWaPhone, esc(s.callWaPhone));
  }

  if (s.email !== d.email) out = replaceAllLiteral(out, d.email, esc(s.email));

  const socialMap = { facebook: d.facebook, youtube: d.youtube, linkedin: d.linkedin };
  for (const key of Object.keys(socialMap)) {
    if (s[key] && s[key] !== socialMap[key]) {
      out = replaceAllLiteral(out, socialMap[key], esc(s[key]));
    }
  }

  // Instagram/TikTok removed by request: strip those social links entirely.
  out = out.replace(/<a\b[^>]*href="[^"]*(?:instagram\.com|tiktok\.com)[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '');

  if (s.footerAbout && s.footerAbout !== d.footerAbout) {
    out = replaceAllLiteral(out, d.footerAbout, esc(s.footerAbout));
  }
  if (s.copyright && s.copyright !== d.copyright) {
    out = replaceAllLiteral(out, d.copyright, esc(s.copyright));
  }

  return out;
}

function applyBlogTagLinks(html) {
  return html.replace(/(<div class="bs-tags">)([\s\S]*?)(<\/div>)/, (m, open, inner, close) => {
    const links = inner.replace(/<span>([^<]+)<\/span>/g, (_, tag) => {
      const t = String(tag || '').trim();
      if (!t) return '';
      return `<a class="bs-tag-link" href="/blog.html?tag=${encodeURIComponent(t)}">${esc(t)}</a>`;
    });
    return open + links + close;
  });
}

function normTag(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function applyBlogTagFilter(html, cols, tag) {
  const needle = normTag(tag);
  if (!needle) return html;
  const [posts, ops] = await Promise.all([
    cols.pages.find({ group: 'Blog' }),
    cols.settings.findOne({ _id: 'blogOperations' }),
  ]);
  const matchedSlugs = new Set();
  const opsState = ops && ops.state;
  if (opsState && Array.isArray(opsState.tags) && Array.isArray(opsState.posts)) {
    // Admin-managed tags are the source of truth: only posts explicitly
    // assigned this tag are shown.
    const tagIds = new Set(opsState.tags.filter((t) => normTag(t.name) === needle).map((t) => t.id));
    for (const p of opsState.posts) {
      if ((p.tagIds || []).some((id) => tagIds.has(id))) {
        matchedSlugs.add(String(p.link || '').replace(/^\//, '').replace(/\.html(\?.*)?$/, ''));
      }
    }
  } else {
    for (const p of posts) {
      const id = String(p._id || p.slug || '');
      if (!id.startsWith('blog-post-')) continue;
      const text = [p.title, p.seo && p.seo.title, p.shellHead || '', JSON.stringify(p.sections || [])].join(' ');
      if (normTag(text).includes(needle)) matchedSlugs.add(id.replace(/\.html$/, ''));
    }
  }
  const cardRe = /<article class="(?:blog-post-card|blog-card) reveal">[\s\S]*?<\/article>/g;
  const cards = html.match(cardRe) || [];
  const kept = cards.filter((card) => {
    const link = card.match(/<h[23]>\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    const inlineHref = card.match(/<a class="(?:bp-more|link-arrow)" href="([^"]+)"/);
    const hrefSlug = link ? link[1].replace(/^\//, '').replace(/\.html(\?.*)?$/, '') :
      (inlineHref ? inlineHref[1].replace(/^\//, '').replace(/\.html(\?.*)?$/, '') : '');
    const title = link ? link[2].replace(/<[^>]+>/g, '') : (card.match(/<h3>([^<]*)<\/h3>/)?.[1] || '');
    return matchedSlugs.has(hrefSlug);
  });
  const chip = `<div class="bs-tag-filter">Posts tagged <strong>${esc(tag)}</strong> · <a href="/blog.html">Clear &times;</a></div>`;
  const replacement = kept.length ? kept.join('\n') : '<div class="bs-tag-empty">No posts found for this tag.</div>';
  let out = html.replace(cardRe, () => '@@BLOG_KEEP@@').replace('@@BLOG_KEEP@@', chip + '\n' + replacement);
  out = out.replace(/@@BLOG_KEEP@@/g, '');
  const safeNeedle = encodeURIComponent(tag).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  out = out.replace(new RegExp(`(<a class="bs-tag-link" href="/blog\\.html\\?tag=${safeNeedle}")`, 'g'), '$1 on');
  return out;
}


// Public Team page: cards come from the employee directory + teams.
// Teams flagged showOnWebsite are shown (in order); if none is flagged,
// all visible employees show in one grid (original look). Same card
// markup/CSS as the original frontend — only the people change.
async function applyBlogCategoryFilter(html, cols, category) {
  const needle = normTag(category);
  if (!needle) return html;
  const ops = await cols.settings.findOne({ _id: 'blogOperations' });
  const state = ops && ops.state;
  const cats = (state && state.categories) || [];
  const matchedCats = cats.filter((c) => normTag(c.slug || c.name) === needle || normTag(c.name) === needle);
  const matchedIds = new Set(matchedCats.map((c) => String(c.id)));
  const matchedSlugs = new Set();
  if (matchedIds.size && state && Array.isArray(state.posts)) {
    for (const p of state.posts) {
      if (matchedIds.has(String(p.categoryId))) {
        matchedSlugs.add(String(p.link || '').replace(/^\//, '').replace(/\.html(\?.*)?$/, ''));
      }
    }
  }
  const cardRe = /<article class="blog-post-card reveal">[\s\S]*?<\/article>/g;
  const cards = html.match(cardRe) || [];
  const kept = cards.filter((card) => {
    const link = card.match(/<h2>\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    const more = card.match(/<a class="bp-more" href="([^"]+)"/);
    const hrefSlug = link ? link[1].replace(/^\//, '').replace(/\.html(\?.*)?$/, '') :
      (more ? more[1].replace(/^\//, '').replace(/\.html(\?.*)?$/, '') : '');
    return matchedSlugs.has(hrefSlug);
  });
  const replacement = kept.length ? kept.join('\n') : '';
  let out = html.replace(cardRe, () => '@@BLOG_KEEP@@').replace('@@BLOG_KEEP@@', replacement);
  return out.replace(/@@BLOG_KEEP@@/g, '');
}

async function applyTeamSection(html, cols, mode = 'published', subtitle = '') {
  if (!html.includes('team-grid')) return html;
  let teams = [], employees = [];
  try {
    if (mode !== 'preview') {
      // Public site shows the last PUBLISHED team snapshot; admin edits
      // go live only when the Team page is published.
      const snap = await cols.settings.findOne({ _id: 'teamPublished' });
      if (snap && Array.isArray(snap.employees) && snap.employees.length) {
        teams = snap.teams || [];
        employees = snap.employees;
      }
    }
    if (!employees.length) {
      [teams, employees] = await Promise.all([cols.teams.find({}), cols.teamMembers.find({})]);
    }
  } catch { return html; }
  if (!employees.length) return html;
  const visible = employees.filter((e) => e.visible !== false);
  const card = (e) => {
    const photo = e.photo ? (e.photo.startsWith('http') || e.photo.startsWith('/') ? e.photo : '/' + e.photo.replace(/^\/+/, '')) : '';
    return `<article class="team-card reveal"><a class="photo" href="#">${photo ? `<img src="${esc(photo)}" alt="${esc(e.name)}">` : ''}</a><h3><a href="#">${esc(e.name)}</a></h3><p>${esc(e.designation || '')}</p></article>`;
  };
  const shown = teams.filter((t) => t.visible !== false && t.showOnWebsite)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  let grids;
  if (shown.length) {
    grids = shown.map((t) => {
      const members = visible.filter((e) => (e.teamIds || []).includes(t._id))
        .sort((a, b) => ((a.teamOrders || {})[t._id] ?? a.order ?? 0) - ((b.teamOrders || {})[t._id] ?? b.order ?? 0));
      const heading = shown.length > 1 ? `<h3 class="team-group-title">${esc(t.name)}</h3>` : '';
      return heading + `<div class="team-grid">${members.map(card).join('')}</div>`;
    }).join('');
  } else {
    const members = [...visible].sort((a, b) => (a.order || 0) - (b.order || 0));
    grids = `<div class="team-grid">${members.map(card).join('')}</div>`;
  }
  let out = html.replace(/<div class="team-grid">[\s\S]*?<\/div>(?=\s*<\/div>\s*<\/section>)/, () => grids);
  if (subtitle) {
    out = out.replace(/(<section class="team-section">[\s\S]*?<\/h2>)/, `$1<p class="team-subtitle">${esc(subtitle)}</p>`);
  }
  return out;
}

function addRevealToSections(html) {
  return String(html || '').replace(/<section\b([^>]*)>/g, (m, attrs) => {
    if (/\breveal\b/.test(attrs)) return m;
    if (/class\s*=\s*"([^"]*)"/.test(attrs)) return m.replace(/class="([^"]*)"/, 'class="$1 reveal"');
    return '<section class="reveal"' + attrs + '>';
  });
}

async function renderPage(slug, cols, mode = 'published', query = {}) {
  const pageDoc = await cols.pages.findOne({ _id: slug });
  if (!pageDoc) return null;

  const settingsDoc = await cols.settings.findOne({ _id: 'main' });

  // Preserved baseline shell (stored in the page doc at seed time). Inject a
  // <base> so relative URLs resolve from the site root on any page path.
  const head = String(pageDoc.shellHead || '').replace('<head>', '<head>\n<base href="/">');
  const seoTitle = (pageDoc.seo && pageDoc.seo.title) || pageDoc.title;
  const seoDesc = (pageDoc.seo && pageDoc.seo.description) || '';
  let finalHead = head;
  if (seoTitle) finalHead = finalHead.replace(/<title>[^<]*<\/title>/, `<title>${seoTitle}</title>`);
  if (seoDesc) finalHead = finalHead.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${seoDesc}">`);

  let sections = [];
  if (pageDoc) {
    const candidates = mode === 'preview' ? pageDoc.sections : (pageDoc.publishedSections || []);
    if (Array.isArray(candidates) && candidates.length) sections = candidates;
    else sections = pageDoc.sections || [];
  }

  let renderedSections = '';
  if (sections.length) {
    const ordered = [...sections].filter((s) => s.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
    for (const sec of ordered) {
      const data = sec.data || {};
      if (data.customHtml) {
        renderedSections += data.customHtml;
      } else if (isTypedSection(sec)) {
        renderedSections += renderTypedSection(sec);
      } else {
        renderedSections += renderSection(data.htmlSkeleton || '', data.fields || [], data.values || {});
      }
    }
  }

  let html = finalHead + renderedSections + '\n' + String(pageDoc.shellTail || '');
  html = applySettings(html, settingsDoc);
  const teamSec = sections.find((s) => String(s.label || '').includes('Meet Our Dedicated Team') || String(s.data?.htmlSkeleton || '').includes('team-grid'));
  html = await applyTeamSection(html, cols, mode, teamSec?.data?.teamSubtitle || '');
  if (slug === 'blog') {
    html = applyBlogTagLinks(html);
    if (query && query.tag) html = await applyBlogTagFilter(html, cols, String(query.tag).trim());
    if (query && query.category) html = await applyBlogCategoryFilter(html, cols, String(query.category).trim());
  }
  if (slug === 'index') html = addRevealToSections(html);
  if (!html.includes('form-capture.js')) {
    html = html.replace('</body>', '<script src="/js/form-capture.js"></script>\n</body>');
  }
  return html;
}

module.exports = {
  esc,
  decodeEntities,
  digits,
  slugFromFilename,
  extractMainBounds,
  splitTopLevel,
  labelFromHtml,
  extractFields,
  buildSkeleton,
  renderSection,
  replaceAllLiteral,
  applySettings,
  applyTeamSection,
  renderPage,
};
