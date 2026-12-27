// Typed section template registry.
// Each template: { type, label, description, thumbnail, defaultData, fields: [{ key, label, type, helper, required }], render(data) -> exact baseline HTML }
// Render functions produce the exact baseline HTML markup/classes so parity stays 0/104.

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const SECTION_TEMPLATES = {};

function reg(t) { SECTION_TEMPLATES[t.type] = t; return t; }

// ---------- Hero ----------
reg({
  type: 'hero',
  label: 'Hero',
  description: 'Top banner with heading, subheading and CTA button.',
  thumbnail: 'hero',
  defaultData: { heading: 'Page Title', subheading: '', ctaLabel: 'Apply Now', ctaHref: 'apply-now.html', backgroundImage: '' },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'Main page heading shown in the hero.', required: true },
    { key: 'subheading', label: 'Subheading', type: 'text', helper: 'Supporting text under the heading.' },
    { key: 'ctaLabel', label: 'Button Label', type: 'text', helper: 'Text on the call-to-action button.' },
    { key: 'ctaHref', label: 'Button Link', type: 'text', helper: 'URL the button links to.' },
    { key: 'backgroundImage', label: 'Background Image', type: 'image', helper: 'Hero background image URL (relative path like assets/img/...).' },
  ],
  render: (d) => `<section class="inner-hero"><div class="container"><h1>${esc(d.heading || '')}</h1></div></section>`,
});

// ---------- Text + Image ----------
reg({
  type: 'textImage',
  label: 'Text + Image',
  description: 'A text block with an optional image beside it.',
  thumbnail: 'text-image',
  defaultData: { heading: '', text: '', image: '', imageAlt: '', imagePosition: 'right' },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'Section heading.' },
    { key: 'text', label: 'Body Text', type: 'richtext', helper: 'Paragraph text.' },
    { key: 'image', label: 'Image URL', type: 'image', helper: 'Image path (assets/img/...).' },
    { key: 'imageAlt', label: 'Image Alt Text', type: 'text', helper: 'Descriptive alt text for accessibility.' },
  ],
  render: (d) => {
    const img = d.image ? `<img src="${esc(d.image)}" alt="${esc(d.imageAlt || '')}" loading="lazy">` : '';
    return `<section class="section"><div class="container"><h2>${esc(d.heading || '')}</h2><p>${esc(d.text || '')}</p>${img}</div></section>`;
  },
});

// ---------- Cards ----------
reg({
  type: 'cards',
  label: 'Cards',
  description: 'Grid of cards with icon, title and description.',
  thumbnail: 'cards',
  defaultData: { heading: '', items: [{ icon: '★', title: 'Card title', text: 'Card description' }] },
  fields: [
    { key: 'heading', label: 'Section Heading', type: 'text', helper: 'Optional heading above the cards.' },
  ],
  render: (d) => {
    const cards = (d.items || []).map((it) => `<article class="card reveal"><div class="ic">${esc(it.icon || '')}</div><h3>${esc(it.title || '')}</h3><p>${esc(it.text || '')}</p></article>`).join('');
    const h = d.heading ? `<h2>${esc(d.heading)}</h2>` : '';
    return `<section class="section"><div class="container">${h}<div class="grid-3" style="margin-top:32px">${cards}</div></div></section>`;
  },
});

// ---------- Statistics ----------
reg({
  type: 'statistics',
  label: 'Statistics',
  description: 'Row of big numbers with labels.',
  thumbnail: 'stats',
  defaultData: { items: [{ value: '0', label: 'Students' }] },
  fields: [],
  render: (d) => {
    const items = (d.items || []).map((it) => `<div class="stat"><strong>${esc(it.value || '')}</strong><span>${esc(it.label || '')}</span></div>`).join('');
    return `<section class="section bg-mist"><div class="container"><div class="stats">${items}</div></div></section>`;
  },
});

// ---------- Table ----------
reg({
  type: 'table',
  label: 'Table',
  description: 'Data table with headers and rows.',
  thumbnail: 'table',
  defaultData: { heading: '', headers: ['Column 1', 'Column 2'], rows: [['Value 1', 'Value 2']] },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'Optional table heading.' },
  ],
  render: (d) => {
    const headerRow = (d.headers || []).map((h) => `<th>${esc(h)}</th>`).join('');
    const bodyRows = (d.rows || []).map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
    const h = d.heading ? `<h2 class="center au-head">${esc(d.heading)}</h2>` : '';
    return `<section class="section"><div class="container">${h}<table class="au-table" style="margin-top:30px;width:100%;border-collapse:collapse;border:1px solid #DDD"><thead><tr>${headerRow}</tr></thead><tbody>${bodyRows}</tbody></table></div></section>`;
  },
});

// ---------- Gallery ----------
reg({
  type: 'gallery',
  label: 'Gallery',
  description: 'Grid of images.',
  thumbnail: 'gallery',
  defaultData: { heading: '', images: [{ src: '', alt: '' }] },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'Optional gallery heading.' },
  ],
  render: (d) => {
    const imgs = (d.images || []).map((im) => `<img src="${esc(im.src || '')}" alt="${esc(im.alt || '')}" loading="lazy">`).join('');
    const h = d.heading ? `<h2>${esc(d.heading)}</h2>` : '';
    return `<section class="section"><div class="container">${h}<div class="gallery-grid">${imgs}</div></div></section>`;
  },
});

// ---------- Video ----------
reg({
  type: 'video',
  label: 'Video',
  description: 'Embedded video card.',
  thumbnail: 'video',
  defaultData: { heading: '', videoUrl: '', thumbnail: '' },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'Optional heading.' },
    { key: 'videoUrl', label: 'Video URL', type: 'text', helper: 'YouTube or video link.' },
    { key: 'thumbnail', label: 'Thumbnail Image', type: 'image', helper: 'Video thumbnail image.' },
  ],
  render: (d) => `<section class="section-sm"><div class="container"><div class="au-videos"><a class="video-card yt-card" href="${esc(d.videoUrl || '#')}" target="_blank" rel="noopener" aria-label="Play video"><img src="${esc(d.thumbnail || '')}" alt="Video" loading="lazy"><span class="play">▶</span></a></div></div></section>`,
});

// ---------- FAQ ----------
reg({
  type: 'faq',
  label: 'FAQ',
  description: 'Frequently asked questions with collapsible answers.',
  thumbnail: 'faq',
  defaultData: { heading: 'FAQS', items: [{ question: 'What are the requirements?', answer: 'Check admission requirements above.' }] },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'FAQ section heading.' },
  ],
  render: (d) => {
    const items = (d.items || []).map((it, i) => `<details class="faq-item"${i === 0 ? ' open' : ''}><summary>${esc(it.question || '')}</summary><div class="answer">${esc(it.answer || '')}</div></details>`).join('');
    return `<section class="au-faq"><h2>${esc(d.heading || 'FAQS')}</h2>${items}</section>`;
  },
});

// ---------- Form ----------
reg({
  type: 'form',
  label: 'Form',
  description: 'Consultation form with customizable fields.',
  thumbnail: 'form',
  defaultData: { heading: '', fields: [{ label: 'Full Name', type: 'text', required: true, placeholder: 'Full Name' }], buttonText: 'Submit', successMessage: 'Thank you!' },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'Optional form heading.' },
    { key: 'buttonText', label: 'Button Text', type: 'text', helper: 'Submit button label.' },
    { key: 'successMessage', label: 'Success Message', type: 'text', helper: 'Shown after successful submission.' },
  ],
  render: (d) => {
    const fields = (d.fields || []).map((f) => {
      if (f.type === 'select') return `<label class="field">${esc(f.label)}${f.required ? ' *' : ''}<select>${(f.options || []).map((o) => `<option>${esc(o)}</option>`).join('')}</select></label>`;
      if (f.type === 'textarea') return `<label class="field">${esc(f.label)}${f.required ? ' *' : ''}<textarea placeholder="${esc(f.placeholder || '')}"></textarea></label>`;
      return `<label class="field">${esc(f.label)}${f.required ? ' *' : ''}<input placeholder="${esc(f.placeholder || '')}"></label>`;
    }).join('');
    const h = d.heading ? `<h2>${esc(d.heading)}</h2>` : '';
    return `<section class="section"><div class="container">${h}<form class="au-form-card">${fields}<button class="btn btn-submit" type="submit">${esc(d.buttonText || 'Submit')}</button></form></div></section>`;
  },
});

// ---------- Call to Action ----------
reg({
  type: 'cta',
  label: 'Call to Action',
  description: 'Banner with heading and button.',
  thumbnail: 'cta',
  defaultData: { heading: 'Get Free Consultancy.', buttonText: 'BOOK NOW', buttonHref: 'request-for-guidance.html' },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'CTA heading text.' },
    { key: 'buttonText', label: 'Button Label', type: 'text', helper: 'Button text.' },
    { key: 'buttonHref', label: 'Button Link', type: 'text', helper: 'Button URL.' },
  ],
  render: (d) => `<div class="au-cta"><h2>${esc(d.heading || '')}</h2><a class="btn" href="${esc(d.buttonHref || '#')}">${esc(d.buttonText || '')}</a></div>`,
});

// ---------- At a Glance (country) ----------
reg({
  type: 'atAGlance',
  label: 'At a Glance',
  description: 'Country facts table (capital, largest city, language, currency, etc.).',
  thumbnail: 'at-a-glance',
  defaultData: {
    heading: 'Country – At a Glance',
    rows: [
      { label: 'Capital', value: '-' },
      { label: 'Largest City', value: '-' },
      { label: 'Major Cities', value: '-' },
      { label: 'National Language', value: 'English' },
      { label: 'Currency', value: '-' },
    ],
  },
  fields: [{ key: 'heading', label: 'Heading', type: 'text', helper: 'Section heading.' }],
  render: (d) => {
    const rows = (d.rows || []).map((r) => `<div class="au-glance-row"><strong>${esc(r.label || '')}</strong><span>:</span><span>${esc(r.value || '')}</span></div>`).join('');
    return `<section class="section au-content"><h2>${esc(d.heading || '')}</h2><div style="margin-top:24px">${rows}</div></section>`;
  },
});

// ---------- Consultancy Steps (icons) ----------
reg({
  type: 'consultancySteps',
  label: 'Consultancy Steps',
  description: 'Grid of icon + title steps.',
  thumbnail: 'consultancy-steps',
  defaultData: {
    heading: '',
    intro: '',
    items: [
      { icon: '🏛', title: 'University Selection' },
      { icon: '👍', title: 'Admission' },
      { icon: '🌐', title: 'Visa Guidance' },
      { icon: '✈', title: 'Post Departure Support' },
    ],
  },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'Optional heading.' },
    { key: 'intro', label: 'Intro Text', type: 'text', helper: 'Introductory paragraph.' },
  ],
  render: (d) => {
    const intro = d.intro ? `<p>${esc(d.intro)}</p>` : '';
    const items = (d.items || []).map((it) => `<div class="item"><div class="ico">${esc(it.icon || '')}</div><h4>${esc(it.title || '')}</h4></div>`).join('');
    const h = d.heading ? `<h2>${esc(d.heading)}</h2>` : '';
    return `<section class="section au-content">${h}${intro}<div class="au-icons" style="margin-top:50px">${items}</div></section>`;
  },
});

// ---------- Admission Requirements ----------
reg({
  type: 'admissionRequirements',
  label: 'Admission Requirements',
  description: 'Admission requirements, application fee and visa requirements.',
  thumbnail: 'admission',
  defaultData: {
    heading: 'Study in Country',
    admissionHeading: 'ADMISSION REQUIREMENT',
    admissionItems: ['HSC / A Level / Diploma completed', 'English proficiency required'],
    applicationFeeHeading: 'APPLICATION FEE',
    applicationFeeItems: ['N/A'],
    visaHeading: 'VISA REQUIREMENT',
    visaItems: ['Valid Passport', 'Offer Letter', 'Financial Documents'],
  },
  fields: [
    { key: 'heading', label: 'Section Heading', type: 'text', helper: 'Heading above the requirements.' },
  ],
  render: (d) => {
    const adm = (d.admissionItems || []).map((it) => `<li class="has">${esc(it)}</li>`).join('');
    const fee = (d.applicationFeeItems || []).map((it) => `<li class="has">${esc(it)}</li>`).join('');
    const visa = (d.visaItems || []).map((it) => `<li class="has">${esc(it)}</li>`).join('');
    return `<section class="section au-content"><h3 class="au-head">${esc(d.heading || '')}</h3><p></p><div class="au-cols" style="margin-top:38px"><div><h3 class="au-underline">${esc(d.admissionHeading || 'ADMISSION REQUIREMENT')}</h3><ul class="au-list">${adm}</ul></div><div><h3 class="au-underline">${esc(d.applicationFeeHeading || 'APPLICATION FEE')}</h3><ul class="au-list">${fee}</ul><h3 class="au-underline">${esc(d.visaHeading || 'VISA REQUIREMENT')}</h3><ul class="au-list">${visa}</ul></div></div></section>`;
  },
});

// ---------- Scholarships / Intakes / Why Choose Us ----------
reg({
  type: 'scholarshipsIntakes',
  label: 'Scholarships & Intakes',
  description: 'Scholarships, intakes and why choose us.',
  thumbnail: 'scholarships',
  defaultData: {
    scholarshipsHeading: '🎓 Scholarships',
    scholarshipsText: 'Scholarship opportunities are available for international students.',
    scholarshipsItems: ['Merit Scholarships for academically strong students'],
    intakesHeading: '📅 Intakes',
    intakesItems: ['February (Primary Intake)', 'July (Mid-Year Intake)'],
    whyHeading: '🤝 Why Choose Western Consulting Firm?',
    whyText: 'We support students throughout their study abroad journey.',
    whyItems: ['Free Profile Evaluation', 'University & Location Guidance', 'Professional Application & Visa Support', 'Fast Offer Letter Support', 'Pre-Departure Briefing'],
  },
  fields: [],
  render: (d) => {
    const sch = (d.scholarshipsItems || []).map((it) => `<li style="margin-bottom:20px"><strong>${esc(it)}</strong></li>`).join('');
    const intakes = (d.intakesItems || []).map((it) => `<li>${esc(it)}</li>`).join('');
    const why = (d.whyItems || []).map((it) => `<li><strong>${esc(it)}</strong></li>`).join('');
    return `<section class="section au-content"><h3 class="au-head">${esc(d.scholarshipsHeading || '')}</h3><p>${esc(d.scholarshipsText || '')}</p><ul style="margin:20px 0">${sch}</ul><h3 class="au-head" style="margin-top:40px">${esc(d.intakesHeading || '')}</h3><ul>${intakes}</ul><h3 class="au-head" style="margin-top:40px">${esc(d.whyHeading || '')}</h3><p>${esc(d.whyText || '')}</p><ul class="au-list" style="margin-top:20px">${why}</ul></section>`;
  },
});

// ---------- Tuition Fees Table ----------
reg({
  type: 'tuitionFees',
  label: 'Tuition Fees Table',
  description: 'Table of course costs.',
  thumbnail: 'tuition',
  defaultData: {
    heading: 'Country University Tuition Fees',
    headers: ['COURSES', 'COST IN USD'],
    rows: [["Bachelor's Programs", '$10,000 – $25,000/year'], ["Master's Programs", '$12,000 – $30,000/year']],
  },
  fields: [{ key: 'heading', label: 'Heading', type: 'text', helper: 'Table heading.' }],
  render: (d) => {
    const headerRow = (d.headers || []).map((h) => `<th>${esc(h)}</th>`).join('');
    const bodyRows = (d.rows || []).map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
    return `<section class="section au-content"><h2 class="center au-head">${esc(d.heading || '')}</h2><table class="au-table" style="margin-top:30px"><thead><tr>${headerRow}</tr></thead><tbody>${bodyRows}</tbody></table></section>`;
  },
});

// ---------- Success Stories ----------
reg({
  type: 'successStories',
  label: 'Success Stories',
  description: 'Grid of success story images.',
  thumbnail: 'success-stories',
  defaultData: { heading: 'SUCCESS STORIES', images: ['assets/img/Visa-Success-1-1024x1024.jpg', 'assets/img/Visa-Success-2-1024x1024.jpg', 'assets/img/Visa-Success-3-1024x1024.jpg', 'assets/img/Visa-Success-4-1024x1024.jpg'] },
  fields: [{ key: 'heading', label: 'Heading', type: 'text', helper: 'Section heading.' }],
  render: (d) => {
    const imgs = (d.images || []).map((src) => `<img src="${esc(src)}" alt="Success story">`).join('');
    return `<section class="section au-content"><h2 class="center au-underline" style="font-size:32px">${esc(d.heading || '')}</h2><div class="au-success">${imgs}</div></section>`;
  },
});

// ---------- Partner Universities ----------
reg({
  type: 'partnerUniversities',
  label: 'Partner Universities',
  description: 'Grid of partner university logos.',
  thumbnail: 'partners',
  defaultData: { heading: 'PARTNER UNIVERSITY', items: [{ image: 'assets/img/Arms_of_Bangor_University.svg_-150x150.png', name: 'Partner University' }, { image: 'assets/img/London_Metropolitan_University-150x150.png', name: 'Partner University' }] },
  fields: [{ key: 'heading', label: 'Heading', type: 'text', helper: 'Section heading.' }],
  render: (d) => {
    const items = (d.items || []).map((it) => `<div class="u"><img src="${esc(it.image || '')}" alt=""><h4>${esc(it.name || 'Partner University')}</h4></div>`).join('');
    return `<section class="section au-content"><h2 class="center au-underline" style="font-size:32px">${esc(d.heading || '')}</h2><div class="au-unis">${items}</div></section>`;
  },
});

// ---------- Rich Text Legal ----------
reg({
  type: 'richTextLegal',
  label: 'Rich Text (Legal)',
  description: 'Rich text content for legal pages.',
  thumbnail: 'richtext',
  defaultData: { heading: '', body: '' },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'Page heading.' },
    { key: 'body', label: 'Body', type: 'richtext', helper: 'Legal text content.' },
  ],
  render: (d) => `<section class="section"><div class="container legal-content"><h1>${esc(d.heading || '')}</h1><div>${esc(d.body || '')}</div></div></section>`,
});

// ---------- Blog List ----------
reg({
  type: 'blogList',
  label: 'Blog List',
  description: 'List of blog posts.',
  thumbnail: 'blog',
  defaultData: { heading: 'Blog', posts: [] },
  fields: [{ key: 'heading', label: 'Heading', type: 'text', helper: 'Blog section heading.' }],
  render: (d) => `<section class="section"><div class="container"><h1>${esc(d.heading || 'Blog')}</h1><div class="blog-main"></div></div></section>`,
});

// ---------- Team Grid ----------
reg({
  type: 'teamGrid',
  label: 'Team Grid',
  description: 'Grid of team members.',
  thumbnail: 'team',
  defaultData: { heading: 'Team', members: [] },
  fields: [{ key: 'heading', label: 'Heading', type: 'text', helper: 'Team section heading.' }],
  render: (d) => `<section class="section"><div class="container"><h1>${esc(d.heading || 'Team')}</h1><div class="team-grid"></div></div></section>`,
});

// ---------- Course Grid ----------
reg({
  type: 'courseGrid',
  label: 'Course Grid',
  description: 'Grid of courses.',
  thumbnail: 'courses',
  defaultData: { heading: 'Courses', courses: [] },
  fields: [{ key: 'heading', label: 'Heading', type: 'text', helper: 'Courses section heading.' }],
  render: (d) => `<section class="section"><div class="container"><h1>${esc(d.heading || 'Courses')}</h1><div class="course-grid"></div></div></section>`,
});

// ---------- Service Banner ----------
reg({
  type: 'serviceBanner',
  label: 'Service Banner',
  description: 'Banner for a service page.',
  thumbnail: 'service',
  defaultData: { heading: 'Service', subheading: '', image: '' },
  fields: [
    { key: 'heading', label: 'Heading', type: 'text', helper: 'Service title.' },
    { key: 'subheading', label: 'Subheading', type: 'text', helper: 'Service description.' },
    { key: 'image', label: 'Image', type: 'image', helper: 'Service image.' },
  ],
  render: (d) => `<section class="inner-hero"><div class="container"><h1>${esc(d.heading || '')}</h1><p>${esc(d.subheading || '')}</p></div></section>`,
});

// ---------- Country Standard Layout (full country page) ----------
function buildCountrySections(countryName) {
  const name = countryName || 'Country';
  return [
    { type: 'hero', data: { heading: `Study in ${name} from Bangladesh`, subheading: '', ctaLabel: 'Apply Now', ctaHref: 'apply-now.html', backgroundImage: '' } },
    { type: 'atAGlance', data: { heading: `${name} – At a Glance`, rows: [{ label: 'Capital', value: '-' }, { label: 'Largest City', value: '-' }, { label: 'Major Cities', value: '-' }, { label: 'National Language', value: 'English' }, { label: 'Currency', value: '-' }] } },
    { type: 'textImage', data: { heading: '', text: `${name} is a top destination for international students seeking globally respected education.`, image: '', imageAlt: '' } },
    { type: 'consultancySteps', data: { intro: `${name} is a top destination for international students seeking globally respected education.`, items: [{ icon: '🏛', title: 'University Selection' }, { icon: '👍', title: 'Admission' }, { icon: '🌐', title: 'Visa Guidance' }, { icon: '✈', title: 'Post Departure Support' }] } },
    { type: 'cta', data: { heading: 'Get Free Consultancy.', buttonText: 'BOOK NOW | →', buttonHref: 'request-for-guidance.html' } },
    { type: 'admissionRequirements', data: { heading: `Study in ${name}`, admissionItems: ['HSC / A Level / Diploma completed', 'English proficiency required'], applicationFeeItems: ['N/A'], visaItems: ['Valid Passport', 'Offer Letter', 'Financial Documents'] } },
    { type: 'scholarshipsIntakes', data: {} },
    { type: 'tuitionFees', data: { heading: `${name} University Tuition Fees` } },
    { type: 'video', data: { heading: '', videoUrl: '#', thumbnail: 'https://i.ytimg.com/vi/OBOdwHbx-SI/hqdefault.jpg' } },
    { type: 'successStories', data: { heading: 'SUCCESS STORIES' } },
    { type: 'partnerUniversities', data: { heading: 'PARTNER UNIVERSITY' } },
    { type: 'form', data: { heading: '', buttonText: 'Submit', successMessage: 'Thank you!' } },
    { type: 'faq', data: { heading: 'FAQS', items: [{ question: 'What are the requirements?', answer: 'Check admission requirements above.' }, { question: 'How to apply?', answer: 'Submit the consultation form.' }] } },
  ].map((s, i) => ({
    id: 'sec-' + (i + 1),
    type: s.type,
    label: SECTION_TEMPLATES[s.type].label,
    order: i,
    visible: true,
    data: { ...s.data, fields: SECTION_TEMPLATES[s.type].fields },
  }));
}

function renderTypedSection(section) {
  const tpl = SECTION_TEMPLATES[section.type];
  if (!tpl) return '';
  return tpl.render(section.data || {});
}

function isTypedSection(section) {
  return !!section.type && !!SECTION_TEMPLATES[section.type];
}

module.exports = {
  SECTION_TEMPLATES,
  buildCountrySections,
  renderTypedSection,
  isTypedSection,
  esc,
};
