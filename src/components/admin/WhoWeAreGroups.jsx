'use client';
import { useMemo, useState } from 'react';
import { ImageField } from './MediaPicker';

const inputStyle = { width: '100%', padding: '8px 10px', marginTop: 4, border: '1px solid var(--adm-input-border)', borderRadius: 8, fontSize: 12.5, boxSizing: 'border-box', background: 'var(--adm-surface)', color: 'var(--adm-text)', fontFamily: 'inherit', outline: 'none' };

function cleanText(raw) {
  return String(raw || '').replace(/^[A-Z0-9]+\s*·\s*/, '').replace(/\s+/g, ' ').trim();
}

function friendlyLabel(f, index) {
  const tag = String(f.tag || '').toLowerCase();
  const attr = String(f.attr || '').toLowerCase();
  const raw = cleanText(f.label);
  const val = cleanText(f.value);
  if (tag === 'img' && attr === 'src') return val ? `Photo — ${val.split('/').pop()}` : 'Photo';
  if (tag === 'img' && attr === 'alt') return 'Photo description';
  if (tag === 'a' && attr === 'href') return 'Link URL';
  if (tag === 'a') return val ? `Button — “${val.slice(0, 36)}${val.length > 36 ? '…' : ''}”` : 'Button text';
  if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') return val ? `Heading — “${val.slice(0, 42)}${val.length > 42 ? '…' : ''}”` : 'Heading';
  if (tag === 'h5' || tag === 'h6') return val ? `Subheading — “${val.slice(0, 40)}”` : 'Subheading';
  if (tag === 'small') return val ? `Note — ${val.slice(0, 44)}` : 'Small note';
  if (tag === 'span' && /^\d+$/.test(val)) return 'Number value';
  if (tag === 'p') return val ? `Paragraph — “${val.slice(0, 44)}${val.length > 44 ? '…' : ''}”` : 'Paragraph';
  if (val) return `“${val.slice(0, 44)}${val.length > 44 ? '…' : ''}”`;
  return raw || `Field ${index + 1}`;
}

// Group dynamically by the real structure of the page, not hardcoded field IDs.
function buildGroups(fields) {
  const groups = [
    { key: 'banner', title: 'Top banner', fields: [] },
    { key: 'about', title: 'About text and photos', fields: [] },
    { key: 'numbers', title: 'Numbers', fields: [] },
    { key: 'mission', title: 'Our Mission & Video', fields: [] },
    { key: 'testimonials', title: 'Testimonials', fields: [] },
  ];
  const used = new Set();
  const take = (key, f) => { groups.find((g) => g.key === key).fields.push(f); used.add(f.id); };

  const firstImg = fields.findIndex((f) => String(f.tag).toLowerCase() === 'img');
  const h1 = fields.find((f) => f.tag === 'h1');
  if (h1) take('banner', h1);
  fields.forEach((f, i) => {
    if (used.has(f.id)) return;
    const tag = String(f.tag || '').toLowerCase();
    if (firstImg > 0 && i < firstImg && ['a', 'span'].includes(tag)) take('banner', f);
  });
  const aboutStart = fields.findIndex((f, i) => i >= firstImg && /About Western|Together/i.test(cleanText(f.value)));
  const numStart = fields.findIndex((f) => f.tag === 'span' && /^\d+$/.test(cleanText(f.value)));
  const missionStart = fields.findIndex((f) => /Our Missions/i.test(cleanText(f.value)));
  const testStart = fields.findIndex((f) => /Testimonials/i.test(cleanText(f.value)));

  fields.forEach((f, i) => {
    if (used.has(f.id)) return;
    if (testStart >= 0 && i >= testStart) take('testimonials', f);
    else if (missionStart >= 0 && i >= missionStart) take('mission', f);
    else if (numStart >= 0 && i >= numStart) take('numbers', f);
    else if (aboutStart >= 0 && i >= aboutStart) take('about', f);
    else take('about', f);
  });
  // Within "About text and photos", show text first, then photos, so the heading/description come first.
  const about = groups.find((g) => g.key === 'about');
  if (about) {
    about.fields.sort((a, b) => {
      const imgA = String(a.tag).toLowerCase() === 'img' ? 1 : 0;
      const imgB = String(b.tag).toLowerCase() === 'img' ? 1 : 0;
      return imgA - imgB;
    });
  }
  return groups.filter((g) => g.fields.length);
}

export default function WhoWeAreGroups({ fields, getValue, onChange }) {
  const [open, setOpen] = useState({ about: true });
  const [showAll, setShowAll] = useState(false);
  const groups = useMemo(() => buildGroups(fields), [fields]);
  const openCount = Object.values(open).filter(Boolean).length;

  const renderField = (f, i) => {
    const val = getValue(f.id);
    const isImg = String(f.tag).toLowerCase() === 'img' && String(f.attr).toLowerCase() === 'src';
    const isLong = String(f.tag).toLowerCase() === 'p' || String(val).length > 90;
    return (
      <div key={f.id} style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--adm-text)' }}>
          {friendlyLabel(f, i)}
          {isImg ? (
            <div style={{ marginTop: 5 }}><ImageField value={val} onChange={(url) => onChange(f.id, url)} placeholder="assets/img/... or click the picture" /></div>
          ) : isLong ? (
            <textarea rows={3} value={val} onChange={(e) => onChange(f.id, e.target.value)} style={inputStyle} />
          ) : (
            <input value={val} onChange={(e) => onChange(f.id, e.target.value)} style={inputStyle} />
          )}
        </label>
      </div>
    );
  };

  if (showAll) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <strong style={{ fontSize: 12 }}>All {fields.length} fields</strong>
          <button type="button" onClick={() => setShowAll(false)} style={{ border: 0, background: 'none', color: 'var(--adm-brand)', cursor: 'pointer', fontSize: 11.5, fontWeight: 700 }}>Grouped view</button>
        </div>
        {fields.map(renderField)}
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '8px 12px', background: 'rgba(232,32,48,0.05)', borderRadius: 8 }}>
        <span style={{ fontSize: 11.5, color: 'var(--adm-text)', fontWeight: 600 }}>{groups.length} parts · {fields.length} editable fields</span>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" onClick={() => setOpen(Object.fromEntries(groups.map((g) => [g.key, true])))}
            style={{ border: 0, background: 'none', color: 'var(--adm-brand)', cursor: 'pointer', fontSize: 11.5, fontWeight: 700 }}>Open all</button>
          <button type="button" onClick={() => setOpen({})}
            style={{ border: 0, background: 'none', color: 'var(--adm-muted)', cursor: 'pointer', fontSize: 11.5, fontWeight: 600 }}>Close all</button>
        </div>
      </div>
      {groups.map((g, gi) => {
        const isOpen = Boolean(open[g.key]);
        return (
          <div key={g.key} style={{ border: `1px solid ${isOpen ? 'rgba(232,32,48,0.35)' : 'var(--adm-border)'}`, borderLeft: isOpen ? '3px solid var(--adm-brand)' : '3px solid var(--adm-border)', borderRadius: 10, padding: '10px 14px', marginBottom: 12, background: 'var(--adm-surface)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 24, height: 24, borderRadius: 7, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10.5, fontWeight: 800, background: isOpen ? 'var(--adm-brand)' : 'rgba(232,32,48,0.10)', color: isOpen ? '#fff' : 'var(--adm-brand)' }}>
                  {String(gi + 1).padStart(2, '0')}
                </span>
                <strong style={{ fontSize: 13.5, color: 'var(--adm-text)' }}>{g.title}</strong>
                <span style={{ fontSize: 10.5, color: 'var(--adm-muted)', background: 'var(--adm-surface-2)', borderRadius: 999, padding: '2px 8px' }}>{g.fields.length}</span>
              </div>
              <button type="button" onClick={() => setOpen((o) => ({ ...o, [g.key]: !o[g.key] }))}
                style={{ border: '1px solid var(--adm-border)', background: isOpen ? 'rgba(232,32,48,0.06)' : 'var(--adm-surface)', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 11.5, fontWeight: 700, color: 'var(--adm-brand)', fontFamily: 'inherit' }}>
                {isOpen ? 'Close' : 'Open'}
              </button>
            </div>
            {isOpen && <div style={{ marginTop: 14, paddingTop: 4, borderTop: '1px solid var(--adm-border)' }}>{g.fields.map(renderField)}</div>}
          </div>
        );
      })}
      <button type="button" onClick={() => setShowAll(true)}
        style={{ width: '100%', border: '1px dashed var(--adm-input-border)', borderRadius: 8, background: 'none', color: 'var(--adm-muted)', padding: '8px', cursor: 'pointer', fontSize: 11.5 }}>
        Show all {fields.length} fields ({openCount}/{groups.length} parts open)
      </button>
    </div>
  );
}
