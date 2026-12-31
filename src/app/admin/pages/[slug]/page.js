'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { SECTION_TEMPLATES as TEMPLATES } from '@/lib/sectionTemplates';
import { ImageField } from '@/components/admin/MediaPicker';
import TeamManager from '@/components/admin/TeamManager';
import GroupedFields from '@/components/admin/GroupedFields';

const btnBase = { padding: '8px 14px', background: 'var(--adm-surface)', border: '1px solid var(--adm-input-border)', borderRadius: 8, cursor: 'pointer', fontSize: 12.5, fontWeight: 600, color: 'var(--adm-text)', fontFamily: 'inherit' };
const redBtn = { padding: '8px 16px', background: 'var(--adm-brand)', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer', fontSize: 12.5, fontWeight: 700, fontFamily: 'inherit' };
const inputStyle = { width: '100%', padding: '9px 11px', marginTop: 5, border: '1px solid var(--adm-input-border)', borderRadius: 8, fontSize: 13, boxSizing: 'border-box', background: 'var(--adm-surface)', color: 'var(--adm-text)', fontFamily: 'inherit', outline: 'none' };

export default function PageEditorPage({ params }) {
  const router = useRouter();
  const [slug, setSlug] = useState(null);
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [demoWidth, setDemoWidth] = useState(() => {
    if (typeof window === 'undefined') return 520;
    const saved = Number(window.localStorage.getItem('wcf-whoweare-drawer-width'));
    return saved >= 380 && saved <= 860 ? saved : 520;
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [dirty, setDirty] = useState(false);
  const [staleDraft, setStaleDraft] = useState(false);
  const [groups, setGroups] = useState([]);
  const [dragIndex, setDragIndex] = useState(null);
  const initialRef = useRef(null);
  const startResize = (e) => {
    e.preventDefault();
    const onMove = (ev) => {
      const next = Math.max(380, Math.min(860, window.innerWidth - ev.clientX));
      setDemoWidth(next);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setDemoWidth((w) => { window.localStorage.setItem('wcf-whoweare-drawer-width', String(w)); return w; });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  useEffect(() => {
    api.getGroups().then(setGroups).catch(() => {});
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const loadPage = async (s) => {
    setLoading(true);
    setError('');
    try {
      const doc = await api.getPage(s);
      setPage(doc);
      initialRef.current = JSON.stringify(doc);
      setDirty(false);
      setStaleDraft(
        Array.isArray(doc.publishedSections) &&
        JSON.stringify(doc.sections || []) !== JSON.stringify(doc.publishedSections)
      );
      setSelected(null);
      setDrawerOpen(false);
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
    if (!page) return false;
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
      return true;
    } catch (e) {
      alert('Save failed: ' + e.message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!page) return;
    if (staleDraft && !confirm('This page has unpublished draft changes from before. Publishing will make ALL of them live. Continue?')) return;
    if (dirty && !confirm('You have unsaved changes. Save and publish them now?')) return;
    const ok = await handleSaveDraft();
    if (!ok) return;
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
    setSelected(index + 1);
  };

  const handleDeleteSection = (index) => {
    if (!confirm('Delete this section?')) return;
    const sections = page.sections.filter((_, i) => i !== index);
    updateSections(sections.map((s, i) => ({ ...s, order: i })));
    setSelected(null);
    setDrawerOpen(false);
  };

  const handleMove = (index, dir) => {
    const sections = [...page.sections];
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    [sections[index], sections[target]] = [sections[target], sections[index]];
    updateSections(sections.map((s, i) => ({ ...s, order: i })));
    setSelected(target);
  };

  const handleDrop = (target) => {
    if (dragIndex === null || dragIndex === target) { setDragIndex(null); return; }
    const sections = [...page.sections];
    const [moved] = sections.splice(dragIndex, 1);
    sections.splice(target, 0, moved);
    updateSections(sections.map((s, i) => ({ ...s, order: i })));
    setDragIndex(null);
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
    setDrawerOpen(true);
  };

  const openEditor = (i) => {
    if (dirty && selected !== i && !confirm('You have unsaved changes. Discard them and open another section?')) return;
    setSelected(i);
    setDrawerOpen(true);
  };

  const closeDrawer = async () => {
    if (dirty && !confirm('Save your changes to the draft before closing?')) { setDrawerOpen(false); return; }
    if (dirty) await handleSaveDraft();
    setDrawerOpen(false);
  };

  const saveSection = async () => {
    const ok = await handleSaveDraft();
    if (ok) setDrawerOpen(false);
  };

  if (loading) return <div style={{ padding: 40 }}>Loading page…</div>;
  if (error) return <div style={{ color: '#E82030', padding: 40 }}>Error: {error}</div>;
  if (!page) return <div style={{ padding: 40 }}>Page not found</div>;

  const sections = page.sections || [];
  const selectedSection = selected !== null ? sections[selected] : null;
  const isTeamSection = slug === 'team' && Boolean(selectedSection) &&
    (String(selectedSection.label || '').includes('Meet Our Dedicated Team') ||
     String(selectedSection.data?.htmlSkeleton || '').includes('team-grid'));
  const fields = selectedSection?.type && TEMPLATES[selectedSection.type]
    ? TEMPLATES[selectedSection.type].fields.map((f) => ({ ...f, id: f.key }))
    : (selectedSection?.data?.fields || []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* TOP BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--adm-surface)', padding: '12px 18px', border: '1px solid var(--adm-border)', borderRadius: 12, marginBottom: 14, position: 'sticky', top: 0, zIndex: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12.5, color: 'var(--adm-faint)' }}>Pages › {page.group || 'Main Pages'} ›</span>
          <span style={{ fontSize: 15, fontWeight: 800 }}>{page.title || slug}</span>
          <span className={`adm-pill${page.status === 'published' ? '' : ' draft'}`}>
            {page.status === 'published' ? 'Published' : 'Draft'}
          </span>
          {dirty && <span style={{ fontSize: 11.5, color: 'var(--adm-amber)', fontWeight: 700 }}>● Unsaved changes</span>}
          {staleDraft && <span style={{ fontSize: 11.5, color: 'var(--adm-brand)', fontWeight: 700 }}>● Unpublished draft</span>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setPreviewOpen(true)} style={btnBase}>Preview page</button>
          <button onClick={() => setSettingsOpen(true)} style={btnBase}>Page settings</button>
          <button onClick={handleSaveDraft} disabled={saving} style={btnBase}>{saving ? 'Saving…' : 'Save draft'}</button>
          <button onClick={handlePublish} disabled={saving} style={redBtn}>Publish</button>
        </div>
      </div>

      {/* CARD GRID */}
      <div>
        <div className="adm-chips" style={{ marginBottom: 16 }}>
          {sections.map((sec, i) => (
            <button key={sec.id || i} type="button" className={`adm-chip${selected === i && drawerOpen ? ' on' : ''}`} onClick={() => openEditor(i)}>
              {i + 1} {sec.label || sec.type || 'Section'}
            </button>
          ))}
          <button type="button" className="adm-chip" onClick={() => setAddOpen(true)}>+ Add</button>
        </div>
        <div style={{ fontSize: 12, color: 'var(--adm-faint)', marginBottom: 14 }}>Drag cards to reorder the page · click a card or chip to edit</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, maxWidth: 980 }}>
          {sections.map((sec, i) => (
            <div
              key={sec.id || i}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(i)}
              onClick={() => openEditor(i)}
              style={{
                background: 'var(--adm-surface)', borderRadius: 12, padding: 14, cursor: 'pointer',
                border: selected === i && drawerOpen ? '2px solid var(--adm-brand)' : '1px solid var(--adm-border)',
                boxShadow: 'var(--adm-shadow)',
              }}
            >
              <div style={{ height: 64, background: 'var(--adm-surface-2)', border: '1px solid var(--adm-border)', borderRadius: 8, marginBottom: 10, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 5, padding: 12 }}>
                <div style={{ height: 7, background: 'var(--adm-input-border)', borderRadius: 2, width: '80%' }} />
                <div style={{ height: 6, background: 'var(--adm-border)', borderRadius: 2, width: '60%' }} />
                <div style={{ height: 6, background: 'var(--adm-border)', borderRadius: 2, width: '70%' }} />
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 3 }}>{i + 1}. {sec.label || sec.type || 'Section'}</div>
              <div style={{ fontSize: 11.5, color: 'var(--adm-muted)', marginBottom: 10 }}>{sectionDescription(sec)}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button
                  onClick={(e) => { e.stopPropagation(); handleToggleVisible(i); }}
                  style={{ fontSize: 11, padding: 0, background: 'none', border: 0, cursor: 'pointer', color: sec.visible === false ? 'var(--adm-faint)' : 'var(--adm-text)' }}
                  title="Toggle visibility"
                >
                  {sec.visible === false ? 'Hidden' : 'Visible'}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); openEditor(i); }}
                  style={{ fontSize: 12, padding: 0, background: 'none', border: 0, cursor: 'pointer', color: 'var(--adm-brand)', fontWeight: 700 }}
                >
                  Edit →
                </button>
              </div>
              <div style={{ display: 'flex', gap: 4, marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--adm-border)' }}>
                <button onClick={(e) => { e.stopPropagation(); handleMove(i, -1); }} style={{ fontSize: 10, padding: '2px 6px', background: 'var(--adm-surface)', color: 'var(--adm-text)', border: '1px solid var(--adm-border)', borderRadius: 6, cursor: 'pointer' }}>↑</button>
                <button onClick={(e) => { e.stopPropagation(); handleMove(i, 1); }} style={{ fontSize: 10, padding: '2px 6px', background: 'var(--adm-surface)', color: 'var(--adm-text)', border: '1px solid var(--adm-border)', borderRadius: 6, cursor: 'pointer' }}>↓</button>
              </div>
            </div>
          ))}
          <div onClick={() => setAddOpen(true)} style={{ border: '2px dashed var(--adm-brand)', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 180, color: 'var(--adm-brand)', fontWeight: 700, fontSize: 14, background: 'rgba(232,32,48,0.02)' }}>
            + Add section
          </div>
        </div>
        <div style={{ marginTop: 16, maxWidth: 980 }}>
          <select onChange={(e) => { if (e.target.value) { handleAddSection(e.target.value); e.target.value = ''; } }} style={{ padding: 7, border: '1px solid var(--adm-input-border)', borderRadius: 5, fontSize: 12 }}>
            <option value="">+ Add section (choose type)…</option>
            {['Hero', 'Text + Image', 'Cards', 'Statistics', 'Table', 'Gallery', 'Video', 'FAQ', 'Form', 'Call to Action'].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* RIGHT DRAWER (370px) */}
      {drawerOpen && selectedSection && (
        <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: isTeamSection ? 600 : demoWidth, maxWidth: '94vw', background: 'var(--adm-surface)', color: 'var(--adm-text)', borderLeft: '1px solid var(--adm-border)', boxShadow: '-12px 0 36px rgba(10,12,20,0.25)', zIndex: 40, display: 'flex', flexDirection: 'column' }}>
          <div onPointerDown={startResize} title="Drag to resize" style={{ position: 'absolute', left: -5, top: 0, bottom: 0, width: 10, cursor: 'col-resize', zIndex: 5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 3, height: 44, borderRadius: 3, background: 'rgba(232,32,48,0.45)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--adm-border)', borderTop: '3px solid var(--adm-brand)', background: 'rgba(232,32,48,0.03)' }}>
            <div>{!isTeamSection && <div style={{ fontSize: 10, letterSpacing: 1.2, fontWeight: 800, color: 'var(--adm-brand)', marginBottom: 3 }}>PAGE CONTENT</div>}<strong style={{ fontSize: 16 }}>{selectedSection.label || selectedSection.type || 'Section'}</strong>{!isTeamSection && <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 2 }}>Open one part, change it, then close. · drag the left edge to resize</div>}</div>
            <button onClick={closeDrawer} style={{ border: 0, background: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--adm-muted)' }}>×</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}>
            {isTeamSection && (
              <div>
                <div style={{ marginBottom: 18, paddingBottom: 16, borderBottom: '1px solid var(--adm-border)' }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
                    Section title
                    <input className="adm-input" style={{ marginTop: 4 }}
                      value={selectedSection?.data?.values?.f1 ?? 'Meet Our Dedicated Team'}
                      onChange={(e) => handleFieldChange(selected, 'f1', e.target.value)} />
                  </label>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700 }}>
                    Section subtitle <span className="adm-muted" style={{ fontWeight: 400 }}>(optional, shown under the title)</span>
                    <input className="adm-input" style={{ marginTop: 4 }} placeholder="e.g. Meet the counselors who will guide you"
                      value={selectedSection?.data?.teamSubtitle || ''}
                      onChange={(e) => handleArrayChange(selected, 'teamSubtitle', e.target.value)} />
                  </label>
                  <p className="adm-muted" style={{ fontSize: 12, margin: '8px 0 0' }}>
                    Title/subtitle: click <strong>Save section</strong>, then <strong>Publish</strong> to show on the website.
                  </p>
                </div>
                <TeamManager embedded />
                <p className="adm-muted" style={{ fontSize: 12.5, margin: '16px 0 0', borderTop: '1px solid var(--adm-border)', paddingTop: 12 }}>
                  People/picture changes save to the database immediately, but the public website
                  updates only when you click <strong>Publish</strong> on this page.
                </p>
              </div>
            )}
            {!isTeamSection && fields.length === 0 && <p style={{ fontSize: 12, color: 'var(--adm-muted)' }}>No editable fields in this section yet.</p>}
            {!isTeamSection && (
            <GroupedFields
              fields={fields}
              getValue={(id) => selectedSection?.data?.values?.[id] ?? fields.find((x) => x.id === id)?.value ?? ''}
              onChange={(id, value) => handleFieldChange(selected, id, value)}
            />
          )}
            {!isTeamSection && <ArrayFields sec={selectedSection} selected={selected} handleArrayChange={handleArrayChange} />}
            {!isTeamSection && (
            <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--adm-border)' }}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--adm-muted)', fontWeight: 600, marginBottom: 4 }}>Custom HTML (advanced)</label>
              <textarea
                value={selectedSection?.data?.customHtml || ''}
                onChange={(e) => {
                  const sections = [...page.sections];
                  sections[selected] = { ...sections[selected], data: { ...sections[selected].data, customHtml: e.target.value } };
                  updateSections(sections);
                }}
                rows={4}
                style={{ ...inputStyle, fontSize: 11, fontFamily: 'monospace' }}
              />
            </div>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
              <button onClick={() => handleToggleVisible(selected)} style={btnBase}>{selectedSection.visible === false ? 'Show' : 'Hide'}</button>
              <button onClick={() => handleDuplicateSection(selected)} style={btnBase}>Duplicate</button>
              <button onClick={() => handleDeleteSection(selected)} style={{ ...btnBase, color: 'var(--adm-brand)', borderColor: 'var(--adm-brand)' }}>Delete</button>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '12px 18px', borderTop: '1px solid var(--adm-border)' }}>
            <button onClick={closeDrawer} style={btnBase}>Cancel</button>
            <button onClick={saveSection} disabled={saving} style={redBtn}>Save section</button>
          </div>
        </div>
      )}

      {/* PAGE SETTINGS MODAL */}
      {settingsOpen && (
        <Modal title="Page settings" onClose={() => setSettingsOpen(false)}>
          <label style={{ display: 'block', marginBottom: 14, fontSize: 12, fontWeight: 600 }}>
            Page Title
            <input value={page.title || ''} onChange={(e) => { setPage({ ...page, title: e.target.value }); setDirty(true); }} style={inputStyle} />
          </label>
          <label style={{ display: 'block', marginBottom: 14, fontSize: 12, fontWeight: 600 }}>
            Meta Description
            <textarea value={page.seo?.description || ''} onChange={(e) => { setPage({ ...page, seo: { ...page.seo, description: e.target.value } }); setDirty(true); }} rows={3} style={inputStyle} />
          </label>
          <label style={{ display: 'block', marginBottom: 14, fontSize: 12, fontWeight: 600 }}>
            Group
            <select value={page.group || 'Main Pages'} onChange={(e) => { setPage({ ...page, group: e.target.value }); setDirty(true); }} style={inputStyle}>
              {(groups.length ? groups : [{ name: 'Main Pages' }]).map((g) => (
                <option key={g.name} value={g.name}>{g.name}</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            <input type="checkbox" checked={page.navVisible !== false} onChange={(e) => { setPage({ ...page, navVisible: e.target.checked }); setDirty(true); }} />
            Show in navigation (when published)
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
            <button onClick={() => setSettingsOpen(false)} style={btnBase}>Cancel</button>
            <button onClick={() => setSettingsOpen(false)} style={redBtn}>Done</button>
          </div>
        </Modal>
      )}

      {/* ADD SECTION MODAL */}
      {addOpen && (
        <Modal title="Add section" onClose={() => setAddOpen(false)}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {['Hero', 'Text + Image', 'Cards', 'Statistics', 'Table', 'Gallery', 'Video', 'FAQ', 'Form', 'Call to Action'].map((t) => (
              <button key={t} onClick={() => { handleAddSection(t); setAddOpen(false); }} style={{ ...btnBase, textAlign: 'left', padding: '10px 12px' }}>{t}</button>
            ))}
          </div>
        </Modal>
      )}

      {/* DRAFT PREVIEW MODAL */}
      {previewOpen && (
        <Modal title="Preview draft" onClose={() => setPreviewOpen(false)} wide>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <button onClick={() => setPreviewMode('desktop')} style={previewMode === 'desktop' ? redBtn : btnBase}>Desktop</button>
            <button onClick={() => setPreviewMode('mobile')} style={previewMode === 'mobile' ? redBtn : btnBase}>Mobile</button>
          </div>
          <div style={{ width: previewMode === 'mobile' ? 390 : '100%', margin: '0 auto', border: '1px solid var(--adm-border)', borderRadius: 6, overflow: 'hidden' }}>
            <iframe srcDoc={renderPreviewHtml(page, sections)} style={{ width: '100%', height: 620, border: 0 }} title="draft preview" />
          </div>
        </Modal>
      )}

      {toast && (
        <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13, boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 60 }}>{toast}</div>
      )}
    </div>
  );
}

function sectionDescription(sec) {
  const d = sec.data || {};
  const first = (d.fields || []).find((f) => f.kind === 'text' && String(f.value || '').trim().length > 3);
  if (first) return String(first.value).slice(0, 48);
  if (d.customHtml) return 'Custom section';
  return sec.type ? sec.type.replace(/-/g, ' ') : 'Section';
}

function helperForTag(tag) {
  if (tag.startsWith('H1')) return 'The big title at the top of the page.';
  if (tag.startsWith('H2')) return 'A section heading.';
  if (tag.startsWith('H3') || tag.startsWith('H4')) return 'A smaller sub-heading.';
  if (tag.startsWith('P')) return 'Paragraph text.';
  if (tag.startsWith('SPAN')) return 'Short text.';
  if (tag.startsWith('IMG SRC')) return 'Image file path (e.g. assets/img/photo.jpg).';
  if (tag.startsWith('IMG ALT')) return 'Description of the image for accessibility.';
  if (tag.startsWith('A HREF')) return 'Link destination (page or URL).';
  if (tag.startsWith('A ')) return 'Link text shown to visitors.';
  if (tag.startsWith('LI')) return 'A list item.';
  if (tag.startsWith('STRONG')) return 'Bold text.';
  if (tag.startsWith('TH') || tag.startsWith('TD')) return 'Table cell value.';
  if (tag.startsWith('SUMMARY')) return 'Question shown in the FAQ.';
  return '';
}

function ArrayFields({ sec, selected, handleArrayChange }) {
  if (!sec?.data) return null;
  const arrKeys = Object.keys(sec.data).filter((k) => Array.isArray(sec.data[k]) && k !== 'fields');
  if (!arrKeys.length) return null;
  return (
    <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--adm-border)' }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--adm-text)', marginBottom: 8 }}>Repeating items</div>
      {arrKeys.map((key) => (
        <div key={key} style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginBottom: 6 }}>{key}</div>
          {sec.data[key].map((item, idx) => {
            const isObj = item && typeof item === 'object';
            const labelKey = isObj ? (Object.keys(item).find((k) => /label|name|title|heading/i.test(k)) || Object.keys(item)[0]) : null;
            const valueKey = isObj ? (Object.keys(item).find((k) => !/label|name|title|heading/i.test(k)) || Object.keys(item)[1]) : null;
            return (
              <div key={idx} style={{ display: 'flex', gap: 4, marginBottom: 4, alignItems: 'center' }}>
                <button onClick={() => {
                  const arr = [...sec.data[key]];
                  if (idx === 0) return;
                  [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                  handleArrayChange(selected, key, arr);
                }} style={{ fontSize: 10, padding: '3px 5px', border: '1px solid var(--adm-input-border)', background: 'var(--adm-surface)', borderRadius: 3, cursor: 'pointer' }}>↑</button>
                {isObj ? (
                  <>
                    <input value={item[labelKey] ?? ''} placeholder="label" onChange={(e) => handleArrayChange(selected, key, sec.data[key].map((it, i) => i === idx ? { ...it, [labelKey]: e.target.value } : it))} style={{ flex: 1, padding: 5, border: '1px solid var(--adm-input-border)', borderRadius: 4, fontSize: 11 }} />
                    <input value={item[valueKey] ?? ''} placeholder="value" onChange={(e) => handleArrayChange(selected, key, sec.data[key].map((it, i) => i === idx ? { ...it, [valueKey]: e.target.value } : it))} style={{ flex: 1, padding: 5, border: '1px solid var(--adm-input-border)', borderRadius: 4, fontSize: 11 }} />
                  </>
                ) : (
                  <input value={String(item ?? '')} onChange={(e) => handleArrayChange(selected, key, sec.data[key].map((it, i) => i === idx ? e.target.value : it))} style={{ flex: 1, padding: 5, border: '1px solid var(--adm-input-border)', borderRadius: 4, fontSize: 11 }} />
                )}
                <button onClick={() => handleArrayChange(selected, key, sec.data[key].filter((_, i) => i !== idx))} style={{ fontSize: 12, padding: '3px 7px', border: '1px solid #E82030', color: '#E82030', background: 'var(--adm-surface)', borderRadius: 3, cursor: 'pointer' }}>×</button>
              </div>
            );
          })}
          <button onClick={() => handleArrayChange(selected, key, [...sec.data[key], { label: 'New item', value: '' }])} style={{ padding: '4px 10px', fontSize: 11, border: '1px solid var(--adm-input-border)', background: '#f9fafb', borderRadius: 4, cursor: 'pointer' }}>+ Add item</button>
        </div>
      ))}
    </div>
  );
}

function Modal({ title, onClose, wide, children }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: 'var(--adm-surface)', borderRadius: 8, padding: 20, width: wide ? 'min(1100px, 95vw)' : 420, maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <strong style={{ fontSize: 16 }}>{title}</strong>
          <button onClick={onClose} style={{ border: 0, background: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--adm-muted)' }}>×</button>
        </div>
        {children}
      </div>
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
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${page.title || ''}</title><link rel="stylesheet" href="/css/tokens.css"><link rel="stylesheet" href="/css/layout.css"><link rel="stylesheet" href="/css/components.css"><link rel="stylesheet" href="/css/animations.css"><link rel="stylesheet" href="/css/responsive-fixes.css"></head><body>${html}</body></html>`;
}
