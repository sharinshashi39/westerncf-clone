const fs = require('fs');
const path = require('path');
const { DEFAULT_SETTINGS } = require('../config/defaults');

const TEMPLATE_DIR = path.join(__dirname, '..', '..', 'templates');
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const TEXT_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'a', 'button', 'strong', 'small', 'li', 'label', 'th', 'td', 'figcaption', 'blockquote', 'summary']);
const ATTR_FIELDS = {
  img: ['src', 'alt'],
  a: ['href', 'title'],
  input: ['placeholder', 'value'],
  source: ['src'],
  iframe: ['src'],
};

const DEFAULT_COUNTRY_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Study in {COUNTRY} | Western Consulting Firm</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&family=Roboto+Slab:wght@400;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="css/tokens.css"><link rel="stylesheet" href="css/layout.css"><link rel="stylesheet" href="css/components.css"><link rel="stylesheet" href="css/animations.css"><style>.au-wrap{padding-top:120px}.au-hero{width:1290px;max-width:100%;height:500px;margin:0 auto;background:#1B1C20 center/cover no-repeat;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff}.au-hero h1{color:#fff;font-size:40px;font-weight:700;text-transform:uppercase;margin:0 0 24px}.au-pill{width:290px;height:40px;border-radius:20px;background:var(--brand-dark);color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:500;margin:10px 10px 0 auto}.au-content{width:1140px;max-width:100%;margin:0 auto}.au-content h2{font-size:32px}.au-drop::first-letter{float:left;font-size:48px;line-height:1;color:var(--brand);padding-right:8px}.au-icons{display:grid;grid-template-columns:1fr 1fr;gap:34px 90px}.au-icons .item{text-align:center}.au-icons .ico{font-size:50px;color:var(--brand)}.au-icons h4{font-size:28px;font-weight:500;color:#222;margin:10px 0 0}.au-cta{width:1140px;max-width:100%;height:129px;margin:60px auto;background:var(--brand-dark);display:flex;align-items:center;justify-content:space-between;padding:0 60px}.au-cta h2{color:#fff;font-size:36px;font-weight:500}.au-head{font-size:28px;font-weight:700;color:#111}.au-cols{display:grid;grid-template-columns:1fr 1fr;gap:30px}.au-list{list-style:none;padding:0}.au-list li{padding-left:26px;position:relative;line-height:28px}.au-table{width:100%;border-collapse:collapse;border:1px solid #DDD}.au-table th{background:var(--table-head);height:53px;text-align:left;padding:12px;font-size:14px;font-weight:700;text-transform:uppercase}.au-table td{border:1px solid #DDD;padding:12px;font-size:16px}.au-table tr:nth-child(even)td{background:var(--table-zebra)}.au-videos{display:grid;grid-template-columns:repeat(3,353px);gap:20px;width:1100px;max-width:100%;margin:40px auto 0}.au-success{display:grid;grid-template-columns:repeat(4,265px);gap:20px 20px;justify-content:center;margin-top:40px}.au-success img{width:265px;height:265px;object-fit:cover;border-radius:6px}.au-unis{display:grid;grid-template-columns:repeat(4,1fr);gap:26px;margin-top:40px}.au-unis .u{text-align:center}.au-unis img{width:237px;height:237px;object-fit:contain;margin:0 auto 12px}.au-form-card{width:650px;max-width:100%;margin:80px auto 0;border:1px solid var(--line);box-shadow:var(--shadow);border-radius:6px;padding:42px}.au-faq{width:1140px;max-width:100%;margin:50px auto 130px}</style></head><body>
<div class="topbar"><div class="container"><span>Opening Time : 10:00 AM - 6:00 PM</span><span class="spacer"></span><a class="hide-sm" href="https://goo.gl/maps/WYgqi9Xtks7JLmC39">Our Location</a><a class="btn btn-primary btn-sm" href="request-for-guidance.html">Book Free Counseling</a></div></div>
<header class="site-header" id="header"><div class="container nav-wrap"><a class="logo" href="index.html"><img src="assets/img/Logo-Western-Consulting-Firm-Study-Abroad.png" alt="Western Consulting Firm"></a><button class="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button><button class="nav-close" aria-label="Close menu">✕</button><nav class="main-nav" aria-label="Main navigation"><a href="index.html">Home</a><div class="has-drop"><span>About US</span><div class="drop"><a href="who-we-are.html">Who we are</a><a href="team.html">Team</a><a href="immigration-expert.html">Immigration Expert</a></div></div><div class="has-drop"><span>Our Services</span><div class="drop services"><a href="training-professional-development.html">Training &amp; Professional Development</a><a href="institutional-capacity-development.html">Institutional Capacity Development</a><a href="health-awareness-community-wellbeing.html">Health Awareness &amp; Community Wellbeing</a><a href="women-empowerment-gender-development.html">Women Empowerment &amp; Gender Development</a><a href="research-consultancy-project-management.html">Research, Consultancy &amp; Project Management</a><a href="international-education-consultancy.html">International Education Consultancy</a></div></div><div class="has-drop"><span>Study Abroad</span><div class="drop mega"><a href="study-in-australia-from-bangladesh.html">Study in Australia</a><a href="countries.html">See All Countries</a></div></div><div class="has-drop"><span>Inquiries</span><div class="drop"><a href="student-inquiries.html">Student Inquiries</a><a href="b2b-partnership.html">Partnership</a></div></div><a href="blog.html">Blog</a><a href="contact.html">Contact</a><span class="nav-search" aria-label="Search">⌕</span><div class="header-contact"><span class="ic">☎</span><span><small>Contact Us</small><strong>(+880)1324737771</strong></span></div></div></header>
<main><div class="au-wrap">
<section class="au-hero"><h1>Study in {COUNTRY}</h1><a class="btn" href="apply-now.html">Apply Now</a></section>
<div class="container"><a class="au-pill" href="#">View all institutes in {COUNTRY}</a></div>
<section class="section au-content"><h2>{COUNTRY} – At a Glance</h2><div style="margin-top:24px"><div class="au-glance-row"><strong>Capital</strong><span>:</span><span>-</span></div><div class="au-glance-row"><strong>Largest City</strong><span>:</span><span>-</span></div><div class="au-glance-row"><strong>Major Cities</strong><span>:</span><span>-</span></div><div class="au-glance-row"><strong>National Language</strong><span>:</span><span>English</span></div><div class="au-glance-row"><strong>Currency</strong><span>:</span><span>-</span></div></div></section>
<section class="section au-content"><p class="au-drop">{COUNTRY} is a top destination for international students seeking globally respected education.</p><p>Universities here are recognized for academic excellence, research, and innovation.</p><div class="au-icons" style="margin-top:50px"><div class="item"><div class="ico">🏛</div><h4>University Selection</h4></div><div class="item"><div class="ico">👍</div><h4>Admission</h4></div><div class="item"><div class="ico">🌐</div><h4>Visa Guidance</h4></div><div class="item"><div class="ico">✈</div><h4>Post Departure Support</h4></div></div></section>
<div class="au-cta"><h2>Get Free Consultancy.</h2><a class="btn" href="request-for-guidance.html">BOOK NOW | →</a></div>
<section class="section au-content"><h3 class="au-head">Study in {COUNTRY}</h3><p>{COUNTRY} offers a wide range of bachelor's and master's degrees in English with strong post-study work options.</p><div class="au-cols" style="margin-top:38px"><div><h3 class="au-underline">ADMISSION REQUIREMENT</h3><ul class="au-list"><li class="has">HSC / A Level / Diploma completed</li><li class="">English proficiency required</li></ul></div><div><h3 class="au-underline">APPLICATION FEE</h3><ul class="au-list"><li class="has">N/A</li></ul><h3 class="au-underline">VISA REQUIREMENT</h3><ul class="au-list"><li class="has">Valid Passport</li><li class="has">Offer Letter</li><li class="has">Financial Documents</li></ul></div></div></section>
<section class="section au-content"><h3 class="au-head">🎓 Scholarships</h3><p>Scholarship opportunities are available for international students.</p><ul style="margin:20px 0"><li style="margin-bottom:20px"><strong>Merit Scholarships</strong> for academically strong students</li></ul><h3 class="au-head" style="margin-top:40px">📅 Intakes</h3><ul><li>🍂 <strong>February (Primary Intake)</strong></li><li>🌸 <strong>July (Mid-Year Intake)</strong></li></ul><h3 class="au-head" style="margin-top:40px">🤝 Why Choose Western Consulting Firm?</h3><p>We support students throughout their study abroad journey.</p><ul class="au-list" style="margin-top:20px"><li><strong>Free Profile Evaluation</strong><br>Expert course and university matching</li><li><strong>University &amp; Location Guidance</strong><br>Choose the right city for your goals</li><li><strong>Professional Application &amp; Visa Support</strong><br>Document preparation and visa guidance</li><li><strong>Fast Offer Letter Support</strong><br>Efficient application process</li><li><strong>Pre-Departure Briefing</strong><br>Travel and accommodation essentials</li></ul></section>
<section class="section au-content"><h2 class="center au-head">{COUNTRY} University Tuition Fees</h2><table class="au-table" style="margin-top:30px"><thead><tr><th>COURSES</th><th>COST IN USD</th></tr></thead><tbody><tr><td>Bachelor's Programs</td><td>$10,000 – $25,000/year</td></tr><tr><td>Master's Programs</td><td>$12,000 – $30,000/year</td></tr></tbody></table></section>
<section class="section-sm"><div class="au-videos"><a class="video-card yt-card" href="#" target="_blank" rel="noopener" aria-label="Play video"><img src="https://i.ytimg.com/vi/OBOdwHbx-SI/hqdefault.jpg" alt="Study Abroad" loading="lazy"><span class="play">▶</span></a></div></section>
<section class="section au-content"><h2 class="center au-underline" style="font-size:32px">SUCCESS STORIES</h2><div class="au-success"><img src="assets/img/Visa-Success-1-1024x1024.jpg" alt="Success story"><img src="assets/img/Visa-Success-2-1024x1024.jpg" alt="Success story"><img src="assets/img/Visa-Success-3-1024x1024.jpg" alt="Success story"><img src="assets/img/Visa-Success-4-1024x1024.jpg" alt="Success story"></div></section>
<section class="section au-content"><h2 class="center au-underline" style="font-size:32px">PARTNER UNIVERSITY</h2><div class="au-unis"><div class="u"><img src="assets/img/Arms_of_Bangor_University.svg_-150x150.png" alt=""><h4>Partner University</h4></div><div class="u"><img src="assets/img/London_Metropolitan_University-150x150.png" alt=""><h4>Partner University</h4></div></div></section>
<section class="section"><form class="au-form-card"><label class="field">Full Name *<input placeholder="Full Name"></label><label class="field">Phone *<input placeholder="Phone"></label><label class="field">Email *<input placeholder="Email"></label><label class="field">Choose a country<select><option value=""></option><option>{COUNTRY}</option></select></label><label class="field">Choose a program *<select><option>Master's</option></select></label><label class="field">Your Message<textarea></textarea></label><button class="btn btn-submit" type="submit">Submit</button></form></section>
<section class="au-faq"><h2>FAQS</h2><details class="faq-item" open><summary>What are the requirements?</summary><div class="answer">Check admission requirements above.</div></details><details class="faq-item"><summary>How to apply?</summary><div class="answer">Submit the consultation form.</div></details></section>
</div></main>
<footer class="site-footer"><div class="container footer-grid"><div class="f-col"><h4>Western Consulting Firm</h4><a class="f-logo" href="index.html"><img class="logo-white" src="assets/img/White_Logo-Western-Consulting-Firm-Study-Abroad.png" alt="Western Consulting Firm"></a><p>Western Consulting Firm is a trusted and progressive higher education admission services provider.</p></div><div class="f-col"><h4>Menu</h4><a href="index.html">Home</a><a href="study-in-australia-from-bangladesh.html">Study Abroad</a><a href="contact.html">Contact</a></div><div class="f-col f-contact"><h4>Contact</h4><p>House # 29, M-A Road No 6, Dhaka 1205, Bangladesh</p><a href="tel:+8801324737771">Phone: +880 1324-737771</a></div></div><div class="footer-bottom"><div class="container"><span class="copy">Copyright © 2024 Western Consulting Firm. All Rights Reserved</span></div></div></footer>
<a class="float-cta" href="https://wa.me/8801324737771" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">Call · WhatsApp ☎</a><button class="to-top" aria-label="Back to top">↑</button><script src="js/main.js"></script><script src="js/sliders.js"></script></body></html>`;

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
    .replace(/&amp;/g, '&');
}

function digits(s) {
  return String(s || '').replace(/\D/g, '');
}

function replaceAllLiteral(str, find, repl) {
  if (!find || find === repl) return str;
  return str.split(find).join(repl);
}

function slugFromFilename(file) {
  return path.basename(file, '.html').toLowerCase();
}

function listTemplates() {
  if (!fs.existsSync(TEMPLATE_DIR)) return [];
  return fs.readdirSync(TEMPLATE_DIR).filter((f) => f.endsWith('.html')).map(slugFromFilename).sort();
}

function readTemplate(slug) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('Invalid page slug');
  const file = path.join(TEMPLATE_DIR, slug + '.html');
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8');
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

function extractSections(mainHtml) {
  return splitTopLevel(mainHtml).map((b, i) => ({
    id: 'sec-' + (i + 1),
    label: labelFromHtml(b.html, i),
    html: b.html,
    start: b.start,
    end: b.end,
  }));
}

// Targeted FAQ extraction: capture the text of <div class="answer">...</div> so
// FAQ answers are editable. Only touches divs whose class includes "answer".
function appendAnswerFields(sectionHtml, fields) {
  const re = /<div\b([^>]*)>([\s\S]*?)<\/div>/gi;
  let m;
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
    fields.push({ kind: 'text', tag: 'div', attr: '', label: 'Answer · ' + text.slice(0, 48), value: text, start: openEnd, end: closeStart });
  }
}

function extractFields(sectionHtml) {
  const fields = [];
  const tagRe = /<(\/?)([a-zA-Z][\w:-]*)\b([^>]*)>/g;
  const stack = [];
  let prevEnd = 0;
  let m;

  function addField(kind, tag, attr, label, value, start, end) {
    fields.push({
      id: 'f' + (fields.length + 1),
      kind,
      tag,
      attr: attr || '',
      label,
      value,
      start,
      end,
    });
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
          addField(
            'attr',
            tag,
            attr,
            tag.toUpperCase() + ' ' + attr + ' · ' + val.slice(0, 40),
            decodeEntities(val),
            valStart + qOffset,
            valStart + am[2].length - qOffset
          );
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

function renderSection(originalHtml, fields, values = {}, customHtml = '') {
  if (customHtml && customHtml.trim()) return customHtml;
  if (values && values._tableGrid) {
    return renderTableGrid(values._tableGrid);
  }
  let out = originalHtml;
  (fields || [])
    .slice()
    .sort((a, b) => b.start - a.start)
    .forEach((f) => {
      if (!Object.prototype.hasOwnProperty.call(values, f.id)) return;
      const val = String(values[f.id]);
      out = out.slice(0, f.start) + esc(val) + out.slice(f.end);
    });
  return out;
}

function renderTableGrid(grid) {
  if (!grid) return '';
  const escTh = (v) => esc(String(v ?? ''));
  const escTd = (v) => esc(String(v ?? ''));
  const headerRow = (grid.headers || []).map((h) => `<th>${escTh(h)}</th>`).join('');
  const bodyRows = (grid.rows || [])
    .map((row) => `<tr>${row.map((c) => `<td>${escTd(c)}</td>`).join('')}</tr>`)
    .join('');
  return `<table class="au-table" style="margin-top:30px;width:100%;border-collapse:collapse;border:1px solid #DDD"><thead><tr>${headerRow}</tr></thead><tbody>${bodyRows}</tbody></table>`;
}

const COUNTRY_TPL_PLACEHOLDER = '{COUNTRY}';

function getCountryTemplate(slug, countryName) {
  const staticTpl = readTemplate(slug);
  if (staticTpl) return staticTpl;
  return DEFAULT_COUNTRY_PAGE.replace(new RegExp(COUNTRY_TPL_PLACEHOLDER, 'g'), countryName || 'Country');
}

function extractStudySections(html) {
  const sections = [];
  const tagRe = /<section\b[^>]*>|<\/section>/gi;
  let depth = 0;
  let start = null;
  let m;
  while ((m = tagRe.exec(html))) {
    if (m[0].startsWith('</')) {
      depth--;
      if (depth === 0 && start !== null) {
        sections.push({ id: 'sec-' + (sections.length + 1), label: labelFromHtml(html.slice(start, tagRe.lastIndex), sections.length), html: html.slice(start, tagRe.lastIndex) });
        start = null;
      }
    } else {
      if (depth === 0) start = m.index;
      depth++;
    }
  }
  return sections;
}

function buildCountrySections(countryName) {
  const templateHtml = DEFAULT_COUNTRY_PAGE.replace(new RegExp(COUNTRY_TPL_PLACEHOLDER, 'g'), countryName || 'Country');
  const bounds = extractMainBounds(templateHtml);
  const mainContent = bounds ? templateHtml.slice(bounds.contentStart, bounds.contentEnd) : '';
  const originalSections = mainContent ? extractStudySections(mainContent) : [];
  return originalSections.map((s, si) => ({
    id: s.id,
    label: s.label,
    visible: true,
    order: si,
    fields: extractFields(s.html),
    values: {},
    customHtml: '',
  }));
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

  const socialMap = {
    facebook: d.facebook,
    youtube: d.youtube,
    instagram: d.instagram,
    tiktok: d.tiktok,
    linkedin: d.linkedin,
  };
  for (const key of Object.keys(socialMap)) {
    if (s[key] && s[key] !== socialMap[key]) {
      out = replaceAllLiteral(out, socialMap[key], esc(s[key]));
    }
  }

  if (s.footerAbout && s.footerAbout !== d.footerAbout) {
    out = replaceAllLiteral(out, d.footerAbout, esc(s.footerAbout));
  }
  if (s.copyright && s.copyright !== d.copyright) {
    out = replaceAllLiteral(out, d.copyright, esc(s.copyright));
  }

  return out;
}

function generateNavItems(nav) {
  return (nav || [])
    .map((item) => {
      const href = esc(item.href || '#');
      if (!item.children || !item.children.length) {
        return `<a href="${href}">${esc(item.label)}</a>`;
      }
      const cls = item.mega ? 'drop mega' : item.style === 'services' ? 'drop services' : 'drop';
      const children = item.children.map((c) => `<a href="${esc(c.href || '#')}">${esc(c.label)}</a>`).join('');
      return `<div class="has-drop"><span>${esc(item.label)}</span><div class="${cls}">${children}</div></div>`;
    })
    .join('\n      ');
}

function generateFooterColumns(columns) {
  return (columns || [])
    .map((col) => {
      const links = (col.links || [])
        .map((l) => {
          if (typeof l === 'string') return `<a href="#">${esc(l)}</a>`;
          return `<a href="${esc(l.href || '#')}">${esc(l.label || '')}</a>`;
        })
        .join('');
      return `<div class="f-col"><h4>${esc(col.title)}</h4>${links}</div>`;
    })
    .join('\n');
}

function applyMenus(html, menus) {
  if (!menus) return html;
  let out = html;
  if (menus.navCustomized && Array.isArray(menus.nav)) {
    const navStart = out.indexOf('<nav class="main-nav" aria-label="Main navigation">');
    const navEnd = out.indexOf('<span class="nav-search"', navStart);
    if (navStart >= 0 && navEnd > navStart) {
      const prefixEnd = navStart + '<nav class="main-nav" aria-label="Main navigation">'.length;
      out = out.slice(0, prefixEnd) + '\n      ' + generateNavItems(menus.nav) + '\n      ' + out.slice(navEnd);
    }
  }
  if (menus.footerCustomized && Array.isArray(menus.footerColumns)) {
    const colStart = out.indexOf('<div class="f-col"><h4>');
    const navMenuStart = out.indexOf('<div class="f-col"><h4>Menu</h4>');
    const startIdx = navMenuStart >= 0 ? navMenuStart : colStart;
    const colEnd = out.indexOf('<div class="f-col f-contact">', startIdx);
    if (startIdx >= 0 && colEnd > startIdx) {
      out = out.slice(0, startIdx) + generateFooterColumns(menus.footerColumns) + '\n' + out.slice(colEnd);
    }
  }
  return out;
}

function buildTeamMarkup(teams, members) {
  const visibleTeams = teams.filter((t) => t.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
  const visibleMembers = members.filter((m) => m.visible !== false);
  if (!visibleTeams.length) return null;

  const tabs = visibleTeams
    .map((t, i) => {
      const count = visibleMembers.filter((m) => (m.teamIds || []).includes(t._id)).length;
      return `<button type="button" class="cms-team-tab${i === 0 ? ' active' : ''}" data-team-tab="${esc(t._id)}" role="tab" aria-selected="${i === 0}">${esc(t.name)} <span class="cms-team-count">(${count})</span></button>`;
    })
    .join('');

  const panels = visibleTeams
    .map((t, i) => {
      const list = visibleMembers
        .filter((m) => (m.teamIds || []).includes(t._id))
        .sort((a, b) => {
          const ao = (a.teamOrders && a.teamOrders[t._id] !== undefined ? Number(a.teamOrders[t._id]) : Number(a.order ?? 0));
          const bo = (b.teamOrders && b.teamOrders[t._id] !== undefined ? Number(b.teamOrders[t._id]) : Number(b.order ?? 0));
          return ao - bo;
        });
      const cards = list
        .map(
          (m) =>
            `<article class="team-card reveal"><a class="photo" href="#"><img src="${esc(m.photo || 'assets/img/kawser-vai.jpg')}" alt="${esc(m.name)}"></a><h3><a href="#">${esc(m.name)}</a></h3><p>${esc(m.designation || '')}</p></article>`
        )
        .join('');
      const empty = `<p class="cms-team-empty" style="text-align:center;grid-column:1/-1;color:#666">No members in this team yet.</p>`;
      return `<div class="cms-team-panel${i === 0 ? ' active' : ''}" data-team-panel="${esc(t._id)}"><div class="team-grid">${cards || empty}</div></div>`;
    })
    .join('');

  return `<div class="cms-team-tabs" role="tablist">${tabs}</div>${panels}`;
}

function injectTeamMain(mainHtml, teams, members) {
  const markup = buildTeamMarkup(teams, members);
  if (!markup) return mainHtml;
  const gridMatch = mainHtml.match(/<div class="team-grid">([\s\S]*?)<\/div>/);
  if (gridMatch && gridMatch.index >= 0) {
    return mainHtml.slice(0, gridMatch.index) + markup + mainHtml.slice(gridMatch.index + gridMatch[0].length);
  }
  return mainHtml;
}

function injectTeamAssets(fullHtml) {
  let out = fullHtml;
  if (!out.includes('cms-team.css')) {
    out = out.replace('</head>', '<link rel="stylesheet" href="/css/cms-team.css">\n</head>');
  }
  if (!out.includes('cms-team.js')) {
    out = out.replace('</body>', '<script src="/js/cms-team.js"></script>\n</body>');
  }
  return out;
}

function injectDynamicItems(slug, mainHtml, items) {
  const visible = (type) =>
    (items || []).filter((it) => it.type === type && it.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0));

  let out = mainHtml;

  const blogItems = visible('blog');
  if (blogItems.length) {
    if (slug === 'blog') {
      const cards = blogItems
        .map((b) => {
          const dt = b.date ? new Date(b.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
          const href = esc(b.link || 'blog.html');
          return `<article class="blog-post-card reveal in"><div class="bp-meta"><span>${esc(dt)}</span><span>Western Consulting Firm</span></div><h2><a href="${href}">${esc(b.title)}</a></h2><p>${esc(b.description || b.subtitle || '')}</p><a class="bp-more" href="${href}">Read More</a></article>`;
        })
        .join('');
      out = out.replace('<div class="blog-main">', '<div class="blog-main">\n' + cards);
    } else if (slug === 'index') {
      const homeCards = blogItems
        .slice(0, 4)
        .map((b) => {
          const dt = b.date ? new Date(b.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
          const href = esc(b.link || 'blog.html');
          const img = esc(b.image || 'assets/img/blog/blog-country.jpg');
          return `<article class="blog-card reveal in"><div class="thumb"><img src="${img}" alt="${esc(b.title)}" loading="lazy"></div><div class="body"><div class="meta">Western Consulting Firm${dt ? ' · ' + esc(dt) : ''}</div><h3>${esc(b.title)}</h3><p>${esc(b.description || b.subtitle || '')}</p><a class="link-arrow" href="${href}">Read More →</a></div></article>`;
        })
        .join('');
      out = out.replace(/(<div class="blog-grid"[^>]*>)/, '$1\n' + homeCards);
    }
  }

  const certItems = visible('certificates');
  if (certItems.length && (slug === 'index' || slug === 'partners')) {
    const imgs = certItems
      .map((c) => `<a href="${esc(c.link || '#')}"><img src="${esc(c.image || 'assets/img/1.png')}" alt="${esc(c.title || '')}"></a>`)
      .join('');
    out = out.replace('<div class="cert-grid">', '<div class="cert-grid">' + imgs);
  }

  return out;
}

function injectFormCapture(html) {
  if (html.includes('cms-forms.js')) return html;
  return html.replace('</body>', '<script src="/js/cms-forms.js"></script>\n</body>');
}

function applyPageOverrides(mainHtml, pageDoc, mode) {
  if (!pageDoc) return mainHtml;
  const sections = mode === 'preview' ? pageDoc.sections : pageDoc.publishedSections;
  if (!Array.isArray(sections) || !sections.length) return mainHtml;
  const originals = extractSections(mainHtml);
  const byId = Object.fromEntries(originals.map((s) => [s.id, s]));
  const parts = [];

  for (const sec of sections) {
    if (sec.visible === false) continue;
    const orig = byId[sec.id];
    if (orig && !sec.customHtml) {
      parts.push(renderSection(orig.html, sec.fields, sec.values || {}, ''));
    } else if (sec.customHtml) {
      parts.push(sec.customHtml);
    }
  }
  return parts.join('\n');
}

async function renderPage(slug, cols, mode = 'published') {
  const template = readTemplate(slug);
  if (!template) return null;

  const [settingsDoc, menusDoc, pageDoc, teams, members, items] = await Promise.all([
    cols.settings.findOne({ _id: 'main' }),
    cols.menus.findOne({ _id: 'main' }),
    cols.pages.findOne({ _id: slug }),
    cols.teams.find({}),
    cols.teamMembers.find({}),
    cols.items.find({}),
  ]);

  let html = template;
  const bounds = extractMainBounds(html);
  if (bounds) {
    let mainHtml = html.slice(bounds.contentStart, bounds.contentEnd);
    mainHtml = applyPageOverrides(mainHtml, pageDoc, mode);
    if (slug === 'team') mainHtml = injectTeamMain(mainHtml, teams, members);
    mainHtml = injectDynamicItems(slug, mainHtml, items);
    html = html.slice(0, bounds.openStart) + bounds.openTag + mainHtml + html.slice(bounds.contentEnd);
  }

  if (slug === 'team') {
    html = injectTeamAssets(html);
  }

  html = applySettings(html, settingsDoc);
  html = applyMenus(html, menusDoc);
  html = injectFormCapture(html);
  return html;
}

async function renderCountry(slug, cols, mode = 'published') {
  const pageDoc = await cols.studyCountries.findOne({ _id: slug });
  if (!pageDoc) return null;

  let sections;
  if (mode === 'preview') {
    sections = pageDoc.sections;
  } else {
    sections = (Array.isArray(pageDoc.publishedSections) && pageDoc.publishedSections.length)
      ? pageDoc.publishedSections
      : pageDoc.sections;
  }
  if (!Array.isArray(sections) || !sections.length) {
    return null;
  }

  const templateHtml = getCountryTemplate(pageDoc.templateSlug || slug, pageDoc.countryName || slug);
  const bounds = extractMainBounds(templateHtml);
  if (!bounds) return null;

  const mainContent = templateHtml.slice(bounds.contentStart, bounds.contentEnd);
  const originals = extractStudySections(mainContent);
  const byId = Object.fromEntries(originals.map((s) => [s.id, s]));

  const parts = [];
  for (const sec of sections) {
    if (sec.visible === false) continue;
    const orig = byId[sec.id];
    if (orig && !sec.customHtml) {
      parts.push(renderSection(orig.html, sec.fields, sec.values || {}, sec.customHtml));
    } else if (sec.customHtml) {
      parts.push(sec.customHtml);
    }
  }

  let html =
    templateHtml.slice(0, bounds.openStart) +
    bounds.openTag +
    parts.join('\n') +
    templateHtml.slice(bounds.contentEnd);

  const settingsDoc = await cols.settings.findOne({ _id: 'main' });
  html = applySettings(html, settingsDoc);
  return html;
}

module.exports = {
  esc,
  decodeEntities,
  digits,
  slugFromFilename,
  listTemplates,
  readTemplate,
  extractMainBounds,
  extractSections,
  extractFields,
  renderSection,
  renderTableGrid,
  getCountryTemplate,
  extractStudySections,
  buildCountrySections,
  renderPage,
  renderCountry,
  DEFAULT_COUNTRY_PAGE,
};
