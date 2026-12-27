'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../../lib/api';
import { SECTION_TEMPLATES as TEMPLATES } from '../../../../lib/sectionTemplates';

export default function PageEditorPage({ params }) {
  const router = useRouter();
  const [slug, setSlug] = useState(null);
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [previewMode, setPreviewMode] = useState('desktop');
  const [dirty, setDirty] = useState(false);
  const [groups, setGroups] = useState([]);
  const initialRef = useRef(null);

  useEffect(() => {
    api.getGroups().then(setGroups).catch(() => {});
  }, []);

  const loadPage = async (s) => {
    setLoading(true);
    setError('');
    try {
      const doc = await api.getPage(s);
      setPage(doc);
      initialRef.current = JSON.stringify(doc);
      setDirty(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    params.then((p) => {
      setSlug(p.slug);
      loadPage(p.slug);
    });
  }, [params]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const updateSections = (sections) => {
    setPage((p) => ({ ...p, sections }));
    setDirty(true);
  };

  const handleSaveDraft = async () => {
    if (!page) return;
    setSaving(true);
    try {
      await api.savePage(slug, {
        title: page.title,
        type: page.type,
        group: page.group,
        navVisible: page.navVisible !== false,
        status: page.status,
        seo: page.seo,
        sections: page.sections,
      });
      showToast('Draft saved');
      setDirty(false);
    } catch (e) {
      alert('Save failed: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!page) return;
    await handleSaveDraft();
    try {
      await api.publishPage(slug);
      showToast('Published');
      await loadPage(slug);
    } catch (e) {
      alert('Publish failed: ' + e.message);
    }
  };

  const handleFieldChange = (sectionIndex, fieldId, value) => {
    const sections = [...page.sections];
    const sec = { ...sections[sectionIndex] };
    if (sec.type && TEMPLATES[sec.type]) {
      sec.data = { ...sec.data, [fieldId]: value };
    } else {
      sec.data = { ...sec.data, values: { ...(sec.data?.values || {}), [fieldId]: value } };
    }
    sections[sectionIndex] = sec;
    updateSections(sections);
  };

  const handleArrayChange = (sectionIndex, key, newArr) => {
    const sections = [...page.sections];
    const sec = { ...sections[sectionIndex] };
    sec.data = { ...sec.data, [key]: newArr };
    sections[sectionIndex] = sec;
    updateSections(sections);
  };

  const handleToggleVisible = (index) => {
    const sections = [...page.sections];
    sections[index] = { ...sections[index], visible: sections[index].visible === false };
    updateSections(sections);
  };

  const handleDuplicateSection = (index) => {
    const sections = [...page.sections];
    const dup = JSON.parse(JSON.stringify(sections[index]));
    dup.id = 'sec-' + (sections.length + 1);
    sections.splice(index + 1, 0, dup);
    updateSections(sections.map((s, i) => ({ ...s, order: i })));
  };

  const handleDeleteSection = (index) => {
    if (!confirm('Delete this section?')) return;
    const sections = page.sections.filter((_, i) => i !== index);
    updateSections(sections.map((s, i) => ({ ...s, order: i })));
    setSelected((s) => Math.max(0, s - (s > index ? 1 : 0)));
  };

  const handleMove = (index, dir) => {
    const sections = [...page.sections];
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    [sections[index], sections[target]] = [sections[target], sections[index]];
    updateSections(sections.map((s, i) => ({ ...s, order: i })));
    setSelected(target);
  };

  const handleAddSection = (type) => {
    const sections = [...page.sections];
    sections.push({
      id: 'sec-' + (sections.length + 1),
      label: type + ' section',
      type: type.toLowerCase().replace(/\s+/g, '-'),
      order: sections.length,
      visible: true,
      data: { htmlSkeleton: '', fields: [], values: {}, customHtml: `<section class="section"><div class="container"><h2>${type}</h2><p>New section content.</p></div></section>` },
    });
    updateSections(sections);
    setSelected(sections.length - 1);
  };

  if (loading) return <div>Loading page…</div>;
  if (error) return <div style={{ color: '#E82030' }}>Error: {error}</div>;
  if (!page) return <div>Page not found</div>;

  const sections = page.sections || [];
  const selectedSection = sections[selected];
  const fields = selectedSection?.type && TEMPLATES[selectedSection.type]
    ? TEMPLATES[selectedSection.type].fields.map((f) => ({ ...f, id: f.key }))
    : (selectedSection?.data?.fields || []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, background: '#fff', padding: 12, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <div>
          <span style={{ fontSize: 12, color: '#6b7280' }}>Pages / </span>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{page.title || slug}</span>
          <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 10, fontSize: 11, background: page.status === 'published' ? '#EAF7EE' : '#FCEAEC', color: page.status === 'published' ? '#1A8A2E' : '#E82030' }}>
            {page.status === 'published' ? 'Published' : 'Draft'}
          </span>
          {dirty && <span style={{ marginLeft: 8, fontSize: 11, color: '#b45309' }}>● Unsaved</span>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a href={`/${slug}`} target="_blank" rel="noopener" style={{ padding: '6px 12px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 4, textDecoration: 'none', fontSize: 12, color: '#374151' }}>View live</a>
          <button onClick={handleSaveDraft} disabled={saving} style={{ padding: '6px 12px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>{saving ? 'Saving…' : 'Save draft'}</button>
          <button onClick={handlePublish} disabled={saving} style={{ padding: '6px 12px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Publish</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 1fr', gap: 16, minHeight: 600 }}>
        {/* LEFT: sections */}
        <div style={{ background: '#fff', borderRadius: 8, padding: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'auto', maxHeight: '70vh' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 8 }}>SECTIONS ({sections.length})</div>
          {sections.map((sec, i) => (
            <div key={i} onClick={() => setSelected(i)} style={{
              padding: 8, marginBottom: 6, borderRadius: 6, cursor: 'pointer', fontSize: 12,
              background: selected === i ? '#FCEAEC' : '#f9fafb',
              border: selected === i ? '1px solid #E82030' : '1px solid #e5e7eb',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600 }}>{i + 1}. {sec.label || sec.type || 'Section'}</span>
                <span style={{ fontSize: 10, color: sec.visible === false ? '#E82030' : '#1A8A2E' }}>{sec.visible === false ? 'Hidden' : 'Visible'}</span>
              </div>
              <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                <button onClick={(e) => { e.stopPropagation(); handleMove(i, -1); }} style={{ fontSize: 10, padding: '2px 6px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 3, cursor: 'pointer' }}>↑</button>
                <button onClick={(e) => { e.stopPropagation(); handleMove(i, 1); }} style={{ fontSize: 10, padding: '2px 6px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 3, cursor: 'pointer' }}>↓</button>
                <button onClick={(e) => { e.stopPropagation(); handleToggleVisible(i); }} style={{ fontSize: 10, padding: '2px 6px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 3, cursor: 'pointer' }}>{sec.visible === false ? 'Show' : 'Hide'}</button>
                <button onClick={(e) => { e.stopPropagation(); handleDuplicateSection(i); }} style={{ fontSize: 10, padding: '2px 6px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 3, cursor: 'pointer' }}>Dup</button>
                <button onClick={(e) => { e.stopPropagation(); handleDeleteSection(i); }} style={{ fontSize: 10, padding: '2px 6px', background: '#fff', border: '1px solid #E82030', borderRadius: 3, cursor: 'pointer', color: '#E82030' }}>Del</button>
              </div>
            </div>
          ))}
          <div style={{ marginTop: 12 }}>
            <select onChange={(e) => { if (e.target.value) { handleAddSection(e.target.value); e.target.value = ''; } }} style={{ width: '100%', padding: 6, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 12 }}>
              <option value="">+ Add section…</option>
              {['Hero', 'Text + Image', 'Cards', 'Statistics', 'Table', 'Gallery', 'Video', 'FAQ', 'Form', 'Call to Action'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {/* MIDDLE: form for selected section */}
        <div style={{ background: '#fff', borderRadius: 8, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'auto', maxHeight: '70vh' }}>
          <div style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid #e5e7eb' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Page settings</div>
            <label style={{ display: 'block', marginBottom: 10 }}>
              <span style={{ fontSize: 11, color: '#374151', fontWeight: 600 }}>Group</span>
              <select
                id="editor-group"
                value={page.group || 'Main Pages'}
                onChange={(e) => { setPage({ ...page, group: e.target.value }); setDirty(true); }}
                style={{ width: '100%', padding: 6, marginTop: 2, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 12 }}
              >
                {(groups.length ? groups : [{ name: 'Main Pages' }]).map((g) => (
                  <option key={g.name} value={g.name}>{g.name}</option>
                ))}
              </select>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <input
                type="checkbox"
                checked={page.navVisible !== false}
                onChange={(e) => { setPage({ ...page, navVisible: e.target.checked }); setDirty(true); }}
              />
              <span style={{ fontSize: 11, color: '#374151' }}>Show in navigation (when published)</span>
            </label>
            <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 4 }}>Changing the group moves this page’s menu entry to that group.</div>
          </div>
          <div style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid #e5e7eb' }}>
          <label style={{ display: 'block', marginBottom: 8 }}>
            <span style={{ fontSize: 11, color: '#374151', fontWeight: 600 }}>Page Title</span>
            <input value={page.title || ''} onChange={(e) => { setPage({ ...page, title: e.target.value }); setDirty(true); }} style={{ width: '100%', padding: 6, marginTop: 2, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 12 }} />
          </label>
          <label style={{ display: 'block' }}>
            <span style={{ fontSize: 11, color: '#374151', fontWeight: 600 }}>Meta Description</span>
            <textarea value={page.seo?.description || ''} onChange={(e) => { setPage({ ...page, seo: { ...page.seo, description: e.target.value } }); setDirty(true); }} rows={2} style={{ width: '100%', padding: 6, marginTop: 2, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 12 }} />
          </label>
        </div>
        <h3 style={{ fontSize: 14, marginBottom: 12, color: '#111' }}>Section {selected + 1}: {selectedSection?.label}</h3>
          {fields.length === 0 && <p style={{ fontSize: 12, color: '#6b7280' }}>No editable fields in this section. (Custom HTML below.)</p>}
          {fields.map((f) => {
            const isTypedSec = selectedSection?.type && TEMPLATES[selectedSection.type];
            const val = isTypedSec
              ? (selectedSection?.data?.[f.id] ?? '')
              : (selectedSection?.data?.values?.[f.id] ?? f.value ?? '');
            const rawLabel = f.label || f.id || '';
            const plain = rawLabel.includes('·') ? rawLabel.split('·').slice(1).join('·').trim() : rawLabel;
            const tag = rawLabel.split('·')[0].trim().toUpperCase();
            const helper =
              tag.startsWith('H1') ? 'The big title at the top of the page.' :
              tag.startsWith('H2') ? 'A section heading.' :
              tag.startsWith('H3') ? 'A smaller sub-heading.' :
              tag.startsWith('H4') ? 'A small heading.' :
              tag.startsWith('P') ? 'Paragraph text.' :
              tag.startsWith('SPAN') ? 'Short text.' :
              tag.startsWith('IMG SRC') ? 'Image file path (e.g. assets/img/photo.jpg).' :
              tag.startsWith('IMG ALT') ? 'Description of the image for accessibility.' :
              tag.startsWith('A HREF') ? 'Link destination (page or URL).' :
              tag.startsWith('A ') ? 'Link text shown to visitors.' :
              tag.startsWith('LI') ? 'A list item.' :
              tag.startsWith('STRONG') ? 'Bold text.' :
              tag.startsWith('TH') ? 'Table column header.' :
              tag.startsWith('TD') ? 'Table cell value.' :
              tag.startsWith('LABEL') ? 'Form field label.' :
              tag.startsWith('INPUT') ? 'Form input placeholder.' :
              tag.startsWith('BUTTON') ? 'Button text.' :
              tag.startsWith('SUMMARY') ? 'Question shown in the FAQ.' :
              '';
            const isImage = tag.startsWith('IMG');
            const isLink = tag.startsWith('A ');
            const group = isImage ? 'Images' : isLink ? 'Links & buttons' : (tag.startsWith('LI') || tag.startsWith('TH') || tag.startsWith('TD')) ? 'Lists & table rows' : 'Text';
            return (
              <div key={f.id} style={{ marginBottom: 14, padding: 10, border: '1px solid #e5e7eb', borderRadius: 6, background: '#fafafa' }}>
                <div style={{ fontSize: 10, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>{group}</div>
                <label style={{ display: 'block' }}>
                  <span style={{ fontSize: 12, color: '#111', fontWeight: 600 }}>{plain || f.id}</span>
                  {helper ? <span style={{ display: 'block', fontSize: 10, color: '#6b7280', marginTop: 2, fontWeight: 400 }}>{helper}</span> : null}
                  <input
                    value={val}
                    onChange={(e) => handleFieldChange(selected, f.id, e.target.value)}
                    placeholder={isImage ? 'assets/img/...' : ''}
                    style={{ width: '100%', padding: 8, marginTop: 6, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 13 }}
                  />
                </label>
                <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 4 }}>{String(val).length} characters{isImage && val ? ' · preview below' : ''}</div>
                {isImage && val ? <img src={val.startsWith('http') ? val : '/' + val.replace(/^\/+/, '')} alt="" style={{ marginTop: 6, maxWidth: 120, maxHeight: 80, border: '1px solid #e5e7eb', borderRadius: 4 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : null}
              </div>
            );
          })}
          {(() => {
            const sec = selectedSection;
            if (!sec || !sec.data) return null;
            const arrKeys = Object.keys(sec.data).filter((k) => Array.isArray(sec.data[k]) && k !== 'fields');
            if (arrKeys.length === 0) return null;
            return (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #e5e7eb' }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: 8 }}>List / table data</div>
                {arrKeys.map((key) => (
                  <div key={key} style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>{key}</div>
                    {sec.data[key].map((item, idx) => {
                      const isObj = item && typeof item === 'object';
                      const labelKey = isObj ? (Object.keys(item).find((k) => /label|name|title|heading/i.test(k)) || Object.keys(item)[0]) : null;
                      const valueKey = isObj ? (Object.keys(item).find((k) => !/label|name|title|heading/i.test(k)) || Object.keys(item)[1]) : null;
                      return (
                        <div key={idx} style={{ display: 'flex', gap: 6, marginBottom: 4, alignItems: 'center' }}>
                          {isObj ? (
                            <>
                              <input value={item[labelKey] ?? ''} placeholder="label" onChange={(e) => handleArrayChange(selected, key, sec.data[key].map((it, i) => i === idx ? { ...it, [labelKey]: e.target.value } : it))} style={{ flex: 1, padding: 4, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 11 }} />
                              <input value={item[valueKey] ?? ''} placeholder="value" onChange={(e) => handleArrayChange(selected, key, sec.data[key].map((it, i) => i === idx ? { ...it, [valueKey]: e.target.value } : it))} style={{ flex: 1, padding: 4, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 11 }} />
                              <button onClick={() => handleArrayChange(selected, key, sec.data[key].filter((_, i) => i !== idx))} style={{ padding: '4px 8px', fontSize: 11, border: '1px solid #d1d5db', background: '#fff', borderRadius: 4, cursor: 'pointer' }}>×</button>
                            </>
                          ) : (
                            <input value={String(item ?? '')} onChange={(e) => handleArrayChange(selected, key, sec.data[key].map((it, i) => i === idx ? e.target.value : it))} style={{ flex: 1, padding: 4, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 11 }} />
                          )}
                        </div>
                      );
                    })}
                    <button onClick={() => handleArrayChange(selected, key, [...sec.data[key], { label: 'New item', value: '' }])} style={{ padding: '4px 10px', fontSize: 11, border: '1px solid #d1d5db', background: '#f9fafb', borderRadius: 4, cursor: 'pointer' }}>+ Add item</button>
                  </div>
                ))}
              </div>
            );
          })()}
          <div style={{ marginTop: 12 }}>
            <label style={{ display: 'block', fontSize: 11, color: '#374151', fontWeight: 600, marginBottom: 4 }}>Custom HTML (escape hatch)</label>
            <textarea
              value={selectedSection?.data?.customHtml || ''}
              onChange={(e) => {
                const sections = [...page.sections];
                sections[selected] = { ...sections[selected], data: { ...sections[selected].data, customHtml: e.target.value } };
                updateSections(sections);
              }}
              rows={6}
              style={{ width: '100%', padding: 6, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 11, fontFamily: 'monospace' }}
            />
          </div>
        </div>

        {/* RIGHT: preview */}
        <div style={{ background: '#fff', borderRadius: 8, padding: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <button onClick={() => setPreviewMode('desktop')} style={{ padding: '4px 10px', fontSize: 11, background: previewMode === 'desktop' ? '#E82030' : '#fff', color: previewMode === 'desktop' ? '#fff' : '#374151', border: '1px solid #d1d5db', borderRadius: 4, cursor: 'pointer' }}>Desktop</button>
            <button onClick={() => setPreviewMode('mobile')} style={{ padding: '4px 10px', fontSize: 11, background: previewMode === 'mobile' ? '#E82030' : '#fff', color: previewMode === 'mobile' ? '#fff' : '#374151', border: '1px solid #d1d5db', borderRadius: 4, cursor: 'pointer' }}>Mobile</button>
          </div>
          <div style={{ width: previewMode === 'mobile' ? 390 : '100%', margin: '0 auto', border: '1px solid #e5e7eb', borderRadius: 4, overflow: 'hidden', maxHeight: '70vh', overflowY: 'auto', background: '#fff' }}>
            <iframe
              srcDoc={renderPreviewHtml(page, sections)}
              style={{ width: '100%', height: 700, border: 0 }}
              title="preview"
            />
          </div>
        </div>
      </div>

      {toast && (
        <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>{toast}</div>
      )}
    </div>
  );
}

function renderPreviewHtml(page, sections) {
  const html = sections
    .filter((s) => s.visible !== false)
    .map((s) => {
      if (s.data?.customHtml) return s.data.customHtml;
      if (s.type && TEMPLATES[s.type]) {
        return TEMPLATES[s.type].render(s.data || {});
      }
      const skeleton = s.data?.htmlSkeleton || '';
      const fields = s.data?.fields || [];
      const values = s.data?.values || {};
      return skeleton.replace(/\{\{FIELD:([^}]+)\}\}/g, (m, id) => {
        const val = values[id] !== undefined ? values[id] : (fields.find((f) => f.id === id)?.value || '');
        return String(val);
      });
    })
    .join('\n');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/css/tokens.css"><link rel="stylesheet" href="/css/layout.css"><link rel="stylesheet" href="/css/components.css"><link rel="stylesheet" href="/css/animations.css"><link rel="stylesheet" href="/css/responsive-fixes.css"></head><body>${html}</body></html>`;
}
