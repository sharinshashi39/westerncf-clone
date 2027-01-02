const express = require('express');
const { collections } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { listUploads } = require('../services/mediaStorage');
const { esc, extractFields, buildSkeleton } = require('../services/render');

const router = express.Router();
const OPS_ID = 'blogOperations';

// Casino/betting content is permanently excluded from this project.
const CASINO = /1xbet|jack\s*casino|gdfplay|la\s*casino|volk\s*casino|wincity|zooma|зеркало|казино|ставк|promo\s*code|бонус|скачать/i;

const SVG_DATE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const SVG_AUTHOR = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7"/></svg>';
const SVG_COMMENT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-4 3v-3a2 2 0 0 1-2-2Z"/><path d="M19 9h0a2 2 0 0 1 2 2v7l-3-2h-5a2 2 0 0 1-2-1.500"/></svg>';
const SVG_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
const SVG_ARROW = '<svg viewBox="0 0 10 14" aria-hidden="true"><path d="m2 2 5 5-5 5"/></svg>';

function cleanStr(v, max = 2000) {
  return String(v ?? '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function slugify(s) {
  return cleanStr(s, 80).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function validImageUrl(url) {
  const u = String(url || '').trim();
  return /^\/uploads\//.test(u) || /^\/?assets\/img\//.test(u) || /^https?:\/\//i.test(u);
}

function validLinkUrl(url) {
  const u = String(url || '').trim();
  return /^https?:\/\//i.test(u) || /^\//.test(u) || /^[a-z0-9][a-z0-9._\-\/]*\.html(\?.*)?$/i.test(u);
}

function sectionFromHtml(html, label, id = 'sec-1', order = 0) {
  const fields = extractFields(html);
  const htmlSkeleton = buildSkeleton(html, fields);
  const values = {};
  for (const f of fields) values[f.id] = f.value;
  return { id, label, order, visible: true, data: { htmlSkeleton, fields, values } };
}

function fv(page, secIndex, fieldId) {
  const sec = page?.sections?.[secIndex];
  const f = (sec?.data?.fields || []).find((x) => x.id === fieldId);
  return f ? String(f.value ?? '') : '';
}

function defaultState() {
  return {
    searchPlaceholder: 'Search',
    categoriesTitle: 'Categories',
    recentTitle: 'Recent News',
    tagsTitle: 'Tags',
    categories: [
      { id: 'ielts', name: 'IELTS', slug: 'ielts', subtitle: 'Blog category' },
      { id: 'studyineurope', name: 'Study in Europe', slug: 'studyineurope', subtitle: 'Blog category' },
    ],
    tags: [],
    posts: [],
    guidance: {
      title: 'Need guidance?',
      text: 'Talk to a counselor for free.',
      buttonText: 'Book Free Counseling',
      buttonLink: 'request-for-guidance.html',
    },
  };
}

async function seedStateFromPages(cols) {
  const state = defaultState();
  const blog = await cols.pages.findOne({ _id: 'blog' });
  const cats = await cols.pages.find({ group: 'Blog' });
  const catPages = cats.filter((p) => String(p._id).startsWith('blog-category-'));

  state.categories = catPages.map((p) => {
    const slug = String(p._id).replace(/^blog-category-/, '');
    return {
      id: slug,
      name: fv(p, 0, 'f1') || slug.replace(/-/g, ' '),
      slug,
      subtitle: fv(p, 0, 'f2') || 'Blog category',
    };
  }).filter((c) => !CASINO.test(c.name));
  if (!state.categories.length) state.categories = defaultState().categories;

  if (blog) {
    const d = blog.sections?.[0]?.data || {};
    const f = (id) => fv(blog, 0, id);
    state.searchPlaceholder = f('f32') || state.searchPlaceholder;
    state.categoriesTitle = f('f33') || state.categoriesTitle;
    state.recentTitle = f('f36') || state.recentTitle;
    state.tagsTitle = f('f49') || state.tagsTitle;
    state.guidance = {
      title: f('f91') || 'Need guidance?',
      text: f('f92') || 'Talk to a counselor for free.',
      buttonText: f('f94') || 'Book Free Counseling',
      buttonLink: f('f93') || 'request-for-guidance.html',
    };

    const starts = [1, 9, 17, 25];
    for (const s of starts) {
      const title = f('f' + (s + 4));
      if (!title || CASINO.test(title)) continue;
      state.posts.push({
        id: 'post-' + s,
        title,
        excerpt: f('f' + (s + 5)),
        date: f('f' + s),
        author: f('f' + (s + 1)) || 'Western Consulting Firm',
        comments: f('f' + (s + 2)) || 'No Comments',
        link: f('f' + (s + 3)),
        readMore: f('f' + (s + 7)) || 'Read More',
        categoryId: /ielts/i.test(title) && !/cambridge/i.test(title) ? 'ielts' : (/cambridge/i.test(title) ? 'ielts' : ''),
        tagIds: [],
        image: '',
        imageAlt: '',
      });
    }

    const tags = [];
    for (let i = 50; i <= 90; i++) {
      const name = f('f' + i);
      if (name && !tags.includes(name) && !CASINO.test(name)) tags.push(name);
    }
    if (!tags.includes('IELTS')) tags.unshift('IELTS');
    state.tags = tags.map((name, i) => ({ id: 'tag-' + (i + 1), name }));

    const tagByName = (n) => state.tags.find((t) => t.name.toLowerCase() === String(n).toLowerCase())?.id;
    for (const p of state.posts) {
      const ids = [];
      if (/ielts/i.test(p.title)) { const t = tagByName('IELTS'); if (t) ids.push(t); }
      const ab = tagByName('StudyAbroad'); if (ab && /canada|study/i.test(p.title)) ids.push(ab);
      const wcf = tagByName('WesternConsultingFirm'); if (wcf) ids.push(wcf);
      p.tagIds = [...new Set(ids)];
    }
  }

  // Preserve any featured images already present on clean category cards.
  for (const p of catPages) {
    const sec = p.sections?.[1];
    const flds = sec?.data?.fields || [];
    for (let i = 0; i < flds.length; i++) {
      if (flds[i].attr !== 'src' || flds[i].tag !== 'img') continue;
      const base = i - (i % 6);
      const title = flds[base + 2]?.value;
      if (!title || CASINO.test(title)) continue;
      const match = state.posts.find((x) => x.title.toLowerCase() === String(title).toLowerCase());
      if (match) { match.image = flds[i].value; match.imageAlt = flds[i + 1]?.value || title; }
    }
  }
  return state;
}

async function getOrSeedState(cols) {
  const doc = await cols.settings.findOne({ _id: OPS_ID });
  if (doc && doc.state && Array.isArray(doc.state.posts)) return doc.state;
  const state = await seedStateFromPages(cols);
  await cols.settings.updateOne({ _id: OPS_ID }, { $set: { _id: OPS_ID, state, createdAt: new Date().toISOString() } }, { upsert: true });
  return state;
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') throw Object.assign(new Error('Invalid state'), { status: 400 });
  const s = {
    searchPlaceholder: cleanStr(raw.searchPlaceholder, 80) || 'Search',
    categoriesTitle: cleanStr(raw.categoriesTitle, 80) || 'Categories',
    recentTitle: cleanStr(raw.recentTitle, 80) || 'Recent News',
    tagsTitle: cleanStr(raw.tagsTitle, 80) || 'Tags',
    guidance: {
      title: cleanStr(raw.guidance?.title, 120) || 'Need guidance?',
      text: cleanStr(raw.guidance?.text, 400) || 'Talk to a counselor for free.',
      buttonText: cleanStr(raw.guidance?.buttonText, 80) || 'Book Free Counseling',
      buttonLink: cleanStr(raw.guidance?.buttonLink, 240) || 'request-for-guidance.html',
    },
    categories: [],
    tags: [],
    posts: [],
  };
  const usedSlugs = new Set();
  for (const c of (Array.isArray(raw.categories) ? raw.categories : []).slice(0, 40)) {
    const name = cleanStr(c.name, 80);
    if (!name) continue;
    let slug = slugify(c.slug || name);
    if (!slug || slug.startsWith('blog-') || slug === 'blog') continue;
    if (usedSlugs.has(slug)) slug = slug + '-' + usedSlugs.size;
    usedSlugs.add(slug);
    s.categories.push({ id: cleanStr(c.id, 80) || slug, name, slug, subtitle: cleanStr(c.subtitle, 200) || 'Blog category' });
  }
  const tagNames = new Set();
  for (const t of (Array.isArray(raw.tags) ? raw.tags : []).slice(0, 100)) {
    const name = cleanStr(typeof t === 'string' ? t : t.name, 60);
    if (!name || tagNames.has(name.toLowerCase())) continue;
    tagNames.add(name.toLowerCase());
    s.tags.push({ id: cleanStr(t.id, 80) || 'tag-' + (s.tags.length + 1), name });
  }
  const validTagIds = new Set(s.tags.map((t) => t.id));
  const validCatIds = new Set(s.categories.map((c) => c.id));
  for (const p of (Array.isArray(raw.posts) ? raw.posts : []).slice(0, 100)) {
    const title = cleanStr(p.title, 200);
    if (!title) continue;
    const image = cleanStr(p.image, 400);
    if (image && !validImageUrl(image)) throw Object.assign(new Error(`Invalid image URL for "${title}"`), { status: 400 });
    const link = cleanStr(p.link, 400);
    if (link && !validLinkUrl(link)) throw Object.assign(new Error(`Invalid post link for "${title}"`), { status: 400 });
    s.posts.push({
      id: cleanStr(p.id, 80) || 'post-' + (s.posts.length + 1),
      title,
      excerpt: cleanStr(p.excerpt, 1000),
      date: cleanStr(p.date, 40),
      author: cleanStr(p.author, 120) || 'Western Consulting Firm',
      comments: cleanStr(p.comments, 60) || 'No Comments',
      link,
      readMore: cleanStr(p.readMore, 60) || 'Read More',
      categoryId: validCatIds.has(p.categoryId) ? p.categoryId : '',
      tagIds: (Array.isArray(p.tagIds) ? p.tagIds : []).filter((id) => validTagIds.has(id)),
      image,
      imageAlt: cleanStr(p.imageAlt, 160) || title,
    });
  }
  const blob = JSON.stringify(s);
  if (CASINO.test(blob)) throw Object.assign(new Error('Casino/betting content is not allowed'), { status: 400 });
  return s;
}

function blogMainHtml(state) {
  const catLinks = state.categories.map((c) => `<a href="/blog.html?category=${encodeURIComponent(c.slug)}">${SVG_ARROW}${esc(c.name)}</a>`).join('');
  const recentList = Array.isArray(state.recent) ? state.recent : state.posts.slice(0, 3);
  const recent = recentList.slice(0, 5).map((p) =>
    `<div class="it"><a href="${esc(p.link)}">${esc(p.title)}</a><small>${esc(p.date)}</small></div>`).join('');
  const cards = state.posts.map((p) => {
    const href = esc(p.link);
    const thumb = p.image ? `        <div class="bp-thumb"><img src="${esc(p.image)}" alt="${esc(p.imageAlt || p.title)}"></div>\n` : '';
    return `      <article class="blog-post-card reveal">\n${thumb}        <div class="bp-meta"><span>${SVG_DATE}${esc(p.date)}</span><span>${SVG_AUTHOR}${esc(p.author)}</span><span>${SVG_COMMENT}${esc(p.comments)}</span></div>\n        <h2><a href="${href}">${esc(p.title)}</a></h2>\n` +
      (p.excerpt ? `        <p>${esc(p.excerpt)}</p>\n` : '') +
      `        <a class="bp-more" href="${href}">${esc(p.readMore)}</a>\n      </article>\n`;
  }).join('');
  const tags = state.tags.map((t) => `<span>${esc(t.name)}</span>`).join('');
  const g = state.guidance;
  return `\n  <section class="blog-wrap">\n    <div class="container">\n      <div class="blog-main">\n${cards}      </div>\n      <aside class="blog-side">\n` +
    `        <form class="blog-search" action="blog.html" method="get" role="search"><input type="text" name="s" placeholder="${esc(state.searchPlaceholder)}" required aria-label="Search"><button type="submit" aria-label="Search">${SVG_SEARCH}</button></form>\n` +
    `        <div class="bs-box"><h3 class="bs-title">${esc(state.categoriesTitle)}</h3><div class="bs-cats">${catLinks}</div></div>\n` +
    `        <div class="bs-box bs-recent"><h3 class="bs-title">${esc(state.recentTitle)}</h3>${recent}</div>\n` +
    `        <div class="bs-box"><h3 class="bs-title">${esc(state.tagsTitle)}</h3><div class="bs-tags">${tags}</div></div>\n` +
    `        <div class="bs-box bs-help"><h3 class="bs-title">${esc(g.title)}</h3><p>${esc(g.text)}</p><a class="btn btn-primary btn-block btn-sm" href="${esc(g.buttonLink)}">${esc(g.buttonText)}</a></div>\n` +
    `      </aside>\n    </div>\n  </section>\n`;
}

function cardHtml(p) {
  const thumb = p.image ? `<img src="${esc(p.image)}" alt="${esc(p.imageAlt || p.title)}">` : '✎';
  return `      <article class="blog-card reveal"><div class="thumb">${thumb}</div><div class="body"><div class="meta">${esc(p.author)} · ${esc(p.date)}</div><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><a class="link-arrow" href="${esc(p.link)}">${esc(p.readMore)}</a></div></article>`;
}

function categoryListingHtml(state, posts, withAside) {
  const aside = withAside
    ? `<aside><div class="side-box"><h4>${esc(state.categoriesTitle)}</h4>${state.categories.map((c) => `<a href="/blog.html?category=${encodeURIComponent(c.slug)}">${esc(c.name)}</a>`).join('')}</div></aside>`
    : '';
  return `\n  <div class="container blog-layout"><div class="blog-list">${posts.map(cardHtml).join('')}</div>${aside}</div>\n`;
}

function heroHtml(title, subtitle) {
  return `\n  <section class="blog-hero"><div class="container"><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div></section>\n`;
}

async function rebuildPages(cols, state) {
  const updatedAt = new Date().toISOString();
  const blog = await cols.pages.findOne({ _id: 'blog' });
  if (!blog) return;
  const mainSec = sectionFromHtml(blogMainHtml(state), state.posts[0]?.title || 'Blog posts', 'sec-1', 0);
  await cols.pages.updateOne({ _id: 'blog' }, {
    $set: { sections: [mainSec], publishedSections: [mainSec], updatedAt },
  });

  // Categories are filters on /blog.html only — no separate category pages.
  const all = await cols.pages.find({ group: 'Blog' });
  for (const p of all) {
    const id = String(p._id);
    if (id.startsWith('blog-category-')) {
      await cols.pages.deleteOne({ _id: id });
      await cols.settings.updateOne({ _id: 'removedBlogPages' }, { $addToSet: { slugs: id } }, { upsert: true });
    }
  }

  // Keep pagination pages clean and in sync with the same card design.
  const pagerPages = all.filter((p) => /^blog-page-\d+$/.test(String(p._id)))
    .sort((a, b) => Number(String(a._id).split('-').pop()) - Number(String(b._id).split('-').pop()));
  for (let idx = 0; idx < pagerPages.length; idx++) {
    const p = pagerPages[idx];
    const count = Math.max(1, (String(p.sections?.[1]?.data?.htmlSkeleton || '').match(/<article class="blog-card/g) || []).length);
    const picked = [];
    for (let i = 0; i < count; i++) {
      if (state.posts.length) picked.push(state.posts[(idx * count + i) % state.posts.length]);
    }
    const listing = sectionFromHtml(categoryListingHtml(state, picked, false), p.sections?.[1]?.label || 'Blog posts', 'sec-2', 1);
    const sections = [p.sections?.[0], listing].filter(Boolean);
    sections[0].order = 0;
    sections[1].order = 1;
    await cols.pages.updateOne({ _id: p._id }, { $set: { sections, publishedSections: sections, updatedAt } });
  }
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const [state, uploads] = await Promise.all([getOrSeedState(cols), listUploads()]);
    res.json({ state, media: uploads.map((f) => ({ id: f.id, name: f.name, url: f.url })) });
  } catch (e) { next(e); }
});

router.put('/', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const incoming = req.body?.state || {};
    const current = await getOrSeedState(cols);
    // Only sidebar/guidance labels are editable here. Posts, categories and
    // tags come from Blog CRUD (blogPosts / categories / tags) via blogSync.
    const merged = {
      ...current,
      searchPlaceholder: cleanStr(incoming.searchPlaceholder, 80) || 'Search',
      categoriesTitle: cleanStr(incoming.categoriesTitle, 80) || 'Categories',
      recentTitle: cleanStr(incoming.recentTitle, 80) || 'Recent News',
      tagsTitle: cleanStr(incoming.tagsTitle, 80) || 'Tags',
      guidance: {
        title: cleanStr(incoming.guidance?.title, 120) || 'Need guidance?',
        text: cleanStr(incoming.guidance?.text, 400) || 'Talk to a counselor for free.',
        buttonText: cleanStr(incoming.guidance?.buttonText, 80) || 'Book Free Counseling',
        buttonLink: cleanStr(incoming.guidance?.buttonLink, 240) || 'request-for-guidance.html',
      },
    };
    const customNews = (Array.isArray(incoming.recentNews) ? incoming.recentNews : current.recentNews || []).slice(0, 5)
      .map((n) => ({
        id: cleanStr(n.id, 80) || 'news-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        title: cleanStr(n.title, 160),
        date: cleanStr(n.date, 40),
        link: cleanStr(n.link, 300),
      }))
      .filter((n) => n.title);
    for (const n of customNews) {
      if (n.link && !(/^https?:\/\//i.test(n.link) || /^\//.test(n.link) || /^[a-z0-9][a-z0-9._\-\/]*\.html(\?.*)?$/i.test(n.link))) {
        return res.status(400).json({ error: 'Invalid news link: ' + n.link });
      }
    }
    merged.recentNews = customNews;
    merged.recentOrder = Array.isArray(incoming.recentOrder) ? incoming.recentOrder.map(String).slice(0, 10) : (current.recentOrder || []);
    if (CASINO.test(JSON.stringify(merged))) {
      return res.status(400).json({ error: 'Casino/betting content is not allowed' });
    }
    await cols.settings.updateOne({ _id: OPS_ID }, { $set: { _id: OPS_ID, state: merged, updatedAt: new Date().toISOString() } }, { upsert: true });
    const synced = await require('../services/blogSync').syncBlogToPublicPages(cols);
    res.json({ ok: true, state: synced || merged });
  } catch (e) { next(e); }
});

Object.assign(router, {
  cleanStr, slugify, sectionFromHtml, heroHtml, blogMainHtml, cardHtml,
  categoryListingHtml, defaultState, getOrSeedState, rebuildPages, CASINO,
});

module.exports = router;
