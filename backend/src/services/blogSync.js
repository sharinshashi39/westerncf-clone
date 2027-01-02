// Single source of truth: blogPosts + categories + tags + writers -> public
// blog pages. Called after every Blog CRUD / Bulk Import / lookup write so an
// admin never has to enter the same post twice.
const { collections } = require('../config/db');
const blogOps = require('../routes/blogOperations');
const { esc } = require('./render');

const { cleanStr, slugify, sectionFromHtml, heroHtml } = blogOps;

function plainText(s) {
  return String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

function postSlug(p) {
  if (p.slug && /^[a-z0-9][a-z0-9-]*$/.test(String(p.slug))) return String(p.slug);
  return 'blog-post-' + slugify(p.title || 'post');
}

function plainBodyFromPage(doc) {
  const fields = doc?.sections?.[0]?.data?.fields || [];
  const paras = fields.map((f) => cleanStr(f.value, 600)).filter((t) => t.length > 25);
  if (!paras.length) return '<p>Read our guidance and contact our counselors for personalized advice.</p>';
  return paras.slice(0, 14).map((t) => `<p>${esc(t)}</p>`).join('\n');
}

// Curated clean posts/categories that were on the original static blog pages.
// Added only if missing, so admin-created posts are never overwritten.
const DEFAULT_CATEGORIES = [
  { slug: 'ielts', name: 'IELTS', subtitle: 'Blog category' },
  { slug: 'studyineurope', name: 'Study in Europe', subtitle: 'Blog category' },
  { slug: 'study-abroad', name: 'Study Abroad', subtitle: 'Guides for students planning to study overseas.' },
];
const DEFAULT_POSTS = [
  { title: 'IELTS Writing Test Tips', date: '2025-02-10', link: 'blog-post-ielts-writing-test-tips-effective-strategies-for-success.html', categoryId: 'ielts',
    excerpt: 'Ielts writing test tips – Getting ready for the IELTS Writing test takes practice, planning and a clear understanding of the scoring criteria.' },
  { title: 'How Can I Prepare for IELTS at Home? WesternCF', date: '2025-02-06', link: 'blog-post-how-can-i-prepare-for-ielts-at-home-westerncf.html', categoryId: 'ielts',
    excerpt: 'Preparing for the IELTS exam at home is neither a bad idea nor a difficult task if you follow a steady study plan and practise regularly.' },
  { title: 'Official Cambridge Guide to IELTS Book – Essential Preparation for Success', date: '2025-02-04', link: 'blog-post-the-official-cambridge-guide-to-ielts.html', categoryId: 'ielts',
    excerpt: 'The vast number of preparation resources available makes IELTS exam preparation easier when you choose trusted materials.' },
  { title: 'Study in Canada', date: '2023-12-25', link: 'blog-post-study-in-canada.html', categoryId: 'study-abroad',
    excerpt: 'Study in Canada from Bangladesh: explore universities, admission requirements, tuition fees and student visa guidance.' },
];

async function ensureSeedCollections(cols) {
  const [catDocs, tagDocs, writerDocs, postDocs, ops] = await Promise.all([
    cols.categories.find({}), cols.tags.find({}), cols.writers.find({}), cols.blogPosts.find({}),
    cols.settings.findOne({ _id: 'blogOperations' }),
  ]);
  const catBySlug = new Set(catDocs.flatMap((c) => [String(c._id), String(c.slug || '')]));
  for (const c of DEFAULT_CATEGORIES) {
    if (!catBySlug.has(c.slug)) {
      await cols.categories.insertOne({ _id: c.slug, name: c.name, slug: c.slug, subtitle: c.subtitle });
      catBySlug.add(c.slug);
    }
  }
  const tagIds = new Set(tagDocs.map((t) => String(t._id)));
  const tagNames = new Set(tagDocs.map((t) => String(t.name || '').toLowerCase()));
  for (const t of ops?.state?.tags || []) {
    if (!tagIds.has(String(t.id)) && !tagNames.has(String(t.name).toLowerCase())) {
      const id = 'tag-' + slugify(t.name) + '-' + String(t.id || '').slice(-4);
      await cols.tags.insertOne({ _id: id, name: t.name });
      tagIds.add(id);
    }
  }
  let writer = writerDocs.find((w) => /western consulting firm/i.test(String(w.name)));
  if (!writer) {
    const id = 'writer-western-consulting-firm';
    await cols.writers.insertOne({ _id: id, name: 'Western Consulting Firm', bio: '', photo: '' });
    writer = { _id: id, name: 'Western Consulting Firm' };
  }
  const postTitles = new Set(postDocs.map((p) => String(p.title || '').trim().toLowerCase()));
  const ieltsTag = [...tagDocs].concat(ops?.state?.tags || []).find((t) => String(t.name).toLowerCase() === 'ielts');
  const wcfTag = [...tagDocs].concat(ops?.state?.tags || []).find((t) => String(t.name).toLowerCase() === 'westernconsultingfirm');
  for (const p of DEFAULT_POSTS) {
    if (postTitles.has(p.title.toLowerCase())) continue;
    const pageId = p.link.replace(/\.html$/, '');
    const existingPage = await cols.pages.findOne({ _id: pageId });
    await cols.blogPosts.insertOne({
      _id: 'seed-' + pageId.replace(/^blog-post-/, ''),
      title: p.title, sub_title: '',
      description: plainBodyFromPage(existingPage) || `<p>${esc(p.excerpt)}</p>`,
      summary: p.excerpt,
      category_id: p.categoryId,
      tag_ids: [ieltsTag?._id || ieltsTag?.id, wcfTag?._id || wcfTag?.id].filter((x) => x && tagIds.has(String(x))).map(String),
      writer_id: String(writer._id),
      image_url: '', image_caption: p.title, youtube_video_id: '',
      post_type: 0, status: 1, views: 0, pinned_post: 0, featured_post: 0,
      date: p.date, link: p.link, slug: pageId,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    });
    postTitles.add(p.title.toLowerCase());
  }
}

async function buildPublicState(cols) {
  const [ops, catDocs, tagDocs, writerDocs, posts] = await Promise.all([
    cols.settings.findOne({ _id: 'blogOperations' }),
    cols.categories.find({}), cols.tags.find({}), cols.writers.find({}),
    cols.blogPosts.find({}),
  ]);
  const ui = ops?.state || {};
  const writerById = Object.fromEntries(writerDocs.map((w) => [String(w._id), w.name]));
  const categories = catDocs.map((c) => ({
    id: String(c._id), name: c.name, slug: c.slug || slugify(c.name), subtitle: c.subtitle || 'Blog category',
  }));
  const tags = tagDocs.map((t) => ({ id: String(t._id), name: t.name }));
  const published = posts
    .filter((p) => Number(p.status) === 1)
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const publicPosts = published.map((p) => {
    const slug = postSlug(p);
    const link = p.link && /^[a-z0-9][a-z0-9._\-\/]*\.html(\?.*)?$/i.test(String(p.link)) ? String(p.link) : slug + '.html';
    return {
      id: String(p._id),
      title: p.title,
      excerpt: p.summary || plainText(p.description).slice(0, 220),
      date: p.date || '',
      author: writerById[String(p.writer_id)] || p.author || 'Western Consulting Firm',
      comments: p.comments || 'No Comments',
      link,
      readMore: 'Read More',
      categoryId: String(p.category_id || ''),
      tagIds: (p.tag_ids || []).map(String),
      image: p.image_url || '',
      imageAlt: p.image_caption || p.title,
    };
  });
  const checked = published
    .filter((p) => Number(p.recent_news) === 1)
    .map((p) => ({
      key: 'post:' + String(p._id),
      id: String(p._id),
      title: p.title,
      date: p.date || '',
      link: publicPosts.find((x) => x.id === String(p._id))?.link || '',
      fromPost: true,
    }));
  const custom = (ui.recentNews || []).map((n) => ({
    key: 'custom:' + String(n.id),
    id: String(n.id),
    title: n.title,
    date: n.date || '',
    link: n.link || '',
    fromPost: false,
  }));
  const hasSelection = checked.length > 0 || custom.length > 0;
  const recent = hasSelection
    ? (() => {
        const items = [...checked, ...custom];
        const rank = new Map((ui.recentOrder || []).map((k, i) => [String(k), i]));
        items.sort((a, b) => (rank.get(a.key) ?? 9999) - (rank.get(b.key) ?? 9999) || String(b.date).localeCompare(String(a.date)));
        return items.slice(0, 5);
      })()
    : publicPosts.slice(0, 3);

  return {
    searchPlaceholder: ui.searchPlaceholder || 'Search',
    categoriesTitle: ui.categoriesTitle || 'Categories',
    recentTitle: ui.recentTitle || 'Recent News',
    tagsTitle: ui.tagsTitle || 'Tags',
    guidance: ui.guidance || {
      title: 'Need guidance?', text: 'Talk to a counselor for free.',
      buttonText: 'Book Free Counseling', buttonLink: 'request-for-guidance.html',
    },
    categories,
    tags,
    posts: publicPosts,
    recent,
    recentNews: ui.recentNews || [],
    recentOrder: ui.recentOrder || [],
  };
}

async function syncPostPages(cols) {
  const template = await cols.pages.findOne({ _id: 'blog-post-study-in-canada' }) || await cols.pages.findOne({ _id: 'blog' });
  if (!template) return;
  const writerDocs = await cols.writers.find({});
  const writerById = Object.fromEntries(writerDocs.map((w) => [String(w._id), w.name]));
  const posts = await cols.blogPosts.find({});
  const updatedAt = new Date().toISOString();

  for (const p of posts) {
    if (Number(p.status) !== 1) continue;
    let slug = postSlug(p);
    // Never overwrite one of the original curated post pages.
    const existing = await cols.pages.findOne({ _id: slug });
    if (existing && !existing.generatedFromPost) {
      if (p.link && String(p.link).replace(/^\//, '').replace(/\.html$/, '') === slug) continue;
      slug = slug + '-' + String(p._id).replace(/[^a-z0-9]/gi, '').slice(0, 6);
    }
    const author = writerById[String(p.writer_id)] || 'Western Consulting Firm';
    const dateText = p.date || '';
    const body = `<div class="container"><article class="blog-post">` +
      (p.image_url ? `<p><img src="${esc(p.image_url)}" alt="${esc(p.image_caption || p.title)}" style="max-width:100%;height:auto;"></p>` : '') +
      (p.summary ? `<p><strong>${esc(p.summary)}</strong></p>` : '') +
      String(p.description || '') +
      `</article><a class="blog-back" href="/blog.html">← Back to Blog</a></div>\n`;
    const hero = sectionFromHtml(blogOps.heroHtml(p.title, p.sub_title || `${author} · ${dateText}`), p.title, 'sec-1', 0);
    const content = sectionFromHtml(body, 'Post content', 'sec-2', 1);
    const sections = [hero, content];
    const doc = {
      _id: slug, slug, type: 'page',
      title: `${p.title} | Western Consulting Firm`,
      status: 'published', group: 'Blog',
      seo: { title: `${p.title} | Western Consulting Firm`, description: plainText(p.summary || p.description).slice(0, 160) },
      shellHead: template.shellHead, shellTail: template.shellTail,
      sections, publishedSections: sections,
      generatedFromPost: String(p._id),
      updatedAt,
    };
    await cols.pages.updateOne({ _id: slug }, { $set: doc }, { upsert: true });
    if (String(p.link || '') !== slug + '.html') {
      await cols.blogPosts.updateOne({ _id: p._id }, { $set: { link: slug + '.html', slug } });
    }
  }
}

async function syncBlogToPublicPages(cols = null) {
  const c = cols || await collections();
  try {
    await ensureSeedCollections(c);
    const state = await buildPublicState(c);
    await blogOps.rebuildPages(c, state);
    await syncPostPages(c);
    const refreshed = await buildPublicState(c);
    await c.settings.updateOne({ _id: 'blogOperations' }, { $set: { state: refreshed, syncedAt: new Date().toISOString() } }, { upsert: true });
    return refreshed;
  } catch (e) {
    console.error('[blogSync] failed:', e.message);
    return null;
  }
}

module.exports = { syncBlogToPublicPages, buildPublicState, ensureSeedCollections };
