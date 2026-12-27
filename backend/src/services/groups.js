const CANONICAL_GROUPS = [
  'Main Pages',
  'About Us',
  'Our Services',
  'Study Abroad',
  'Country Guides',
  'Inquiries',
  'Courses',
  'Blog',
  'Contact',
  'Partners',
  'Legal',
  'Shop',
];

// Nav labels sometimes differ in casing/spelling from the canonical group. Maps alias -> canonical.
const GROUP_ALIASES = {
  'About US': 'About Us',
};

function normalizeGroup(label) {
  const l = String(label || '').trim();
  if (!l) return null;
  if (GROUP_ALIASES[l] && CANONICAL_GROUPS.includes(GROUP_ALIASES[l])) return GROUP_ALIASES[l];
  if (CANONICAL_GROUPS.includes(l)) return l;
  return l;
}

const ABOUT_CHILDREN = ['who-we-are', 'team', 'immigration-expert'];
const SERVICES_CHILDREN = [
  'training-professional-development',
  'institutional-capacity-development',
  'health-awareness-community-wellbeing',
  'women-empowerment-gender-development',
  'research-consultancy-project-management',
  'international-education-consultancy',
];
const INQUIRIES_CHILDREN = ['student-inquiries', 'b2b-partnership'];

function normalizeGroup(label) {
  const l = String(label || '').trim();
  if (!l) return null;
  if (GROUP_ALIASES[l]) return GROUP_ALIASES[l];
  return CANONICAL_GROUPS.includes(l) ? l : l;
}

// Deterministic group for a slug, used when backfilling pages that have no group.
function assignGroupBySlug(slug) {
  const s = String(slug || '').toLowerCase();
  if (s === 'index' || s === 'home' || s === 'apply-now') return 'Main Pages';
  if (s === 'blog' || s.startsWith('blog-') || s.startsWith('blog-category')) return 'Blog';
  if (s === 'courses' || s.startsWith('courses-') || s.startsWith('course-category')) return 'Courses';
  if (s.startsWith('ourcountries') || s.startsWith('country-categories')) return 'Country Guides';
  if (s === 'ourservices' || s === 'services' || s.startsWith('service-categories')) return 'Our Services';
  if (s === 'contact' || s === 'request-for-guidance') return 'Contact';
  if (s === 'partners') return 'Partners';
  if (['privacy-policy', 'terms-and-conditions', 'refund-policy', 'return-policy'].includes(s)) return 'Legal';
  if (s === 'cart' || s.startsWith('checkout')) return 'Shop';
  if (s.startsWith('study-in') || s === 'study-in-canada' || s === 'study-in-netherlands') return 'Study Abroad';
  if (INQUIRIES_CHILDREN.includes(s)) return 'Inquiries';
  if (ABOUT_CHILDREN.includes(s)) return 'About Us';
  if (SERVICES_CHILDREN.includes(s)) return 'Our Services';
  return null;
}

function findTopLevel(nav, group) {
  if (!nav) return null;
  const g = normalizeGroup(group);
  return nav.find((n) => n.label === g) || nav.find((n) => GROUP_ALIASES[n.label] === g) || null;
}

function childMatches(child, slug) {
  const h = String((child && child.href) || '');
  return h === slug || h === `${slug}.html` || h.replace(/\.html$/, '') === slug;
}

module.exports = {
  CANONICAL_GROUPS,
  GROUP_ALIASES,
  normalizeGroup,
  assignGroupBySlug,
  findTopLevel,
  childMatches,
};