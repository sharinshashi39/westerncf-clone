// Server-side helpers for rendering legacy (htmlSkeleton + fields) sections in the
// new Next.js public path. Chunk 1 keeps the baseline shell + legacy sections
// verbatim for fidelity; typed React/Tailwind components replace these in later
// chunks (representative slice + bulk).

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderLegacySection(section) {
  const data = (section && section.data) || {};
  const skeleton = data.htmlSkeleton || '';
  const fields = data.fields || [];
  const values = data.values || {};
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

export function renderLegacySections(sections) {
  const ordered = (sections || [])
    .filter((s) => s && s.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  return ordered.map((s) => {
    const data = s.data || {};
    if (data.htmlSkeleton) return renderLegacySection(s);
    // Typed sections are not converted yet (chunk 1 = Home, which has none).
    return '';
  }).join('\n');
}

export function extractShellParts(doc) {
  const head = String((doc && doc.shellHead) || '');
  const tail = String((doc && doc.shellTail) || '');
  const bodyTag = '<body>';
  const mainTag = '<main>';
  const bodyStart = head.indexOf(bodyTag);
  const mainStart = head.indexOf(mainTag);
  const headInner =
    bodyStart >= 0 && mainStart >= 0
      ? head.slice(bodyStart + bodyTag.length, mainStart + mainTag.length)
      : '';
  const bodyEnd = tail.indexOf('</body>');
  const tailInner = bodyEnd >= 0 ? tail.slice(0, bodyEnd) : tail;
  return { headInner, tailInner };
}

export function buildPageBody(doc) {
  const sections = (doc && doc.sections) || [];
  const rendered = renderLegacySections(sections);
  const { headInner, tailInner } = extractShellParts(doc || {});
  return headInner + rendered + tailInner;
}