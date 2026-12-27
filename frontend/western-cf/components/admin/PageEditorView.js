'use client';
import { useEffect, useMemo, useState } from 'react';
import MediaPickerModal from './MediaPickerModal';

const EMPTY_SECTION = {
  id: 'new',
  label: 'New section',
  visible: true,
  order: 0,
  fields: [],
  values: {},
  customHtml: '',
};

function filterPages(pages, mode) {
  if (mode === 'countries') {
    return pages.filter(
      (p) =>
        p.slug.startsWith('study-in-') ||
        p.slug.startsWith('ourcountries') ||
        p.slug === 'countries'
    );
  }
  if (mode === 'services') {
    return pages.filter(
      (p) =>
        p.slug.includes('service') ||
        p.slug.includes('development') ||
        p.slug.includes('consultancy') ||
        p.slug.includes('wellbeing') ||
        p.slug.includes('management')
    );
  }
  return pages;
}

export default function PageEditorView({ d, filterMode = 'all', title = 'Pages', initialSlug = '', onRefresh }) {
  const filteredPages = useMemo(() => filterPages(d.pages || [], filterMode), [d.pages, filterMode]);
  const [slug, setSlug] = useState(initialSlug || filteredPages[0]?.slug || '');
  const [doc, setDoc] = useState(null);
  const [activeSecId, setActiveSecId] = useState('');
  const [showPreview, setShowPreview] = useState(true);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [previewVersion, setPreviewVersion] = useState(1);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [pickerFieldId, setPickerFieldId] = useState(null);

  useEffect(() => {
    if (initialSlug) setSlug(initialSlug);
    else if (!slug && filteredPages.length) setSlug(filteredPages[0].slug);
  }, [initialSlug, filteredPages, slug]);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setDoc(null);
    setStatusMsg('');
    fetch('/api/pages/' + encodeURIComponent(slug))
      .then((r) => (r.ok ? r.json() : null))
      .then((loaded) => {
        if (cancelled || !loaded) return;
        setDoc(loaded);
        setActiveSecId(loaded.sections?.[0]?.id || '');
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  function updateSectionById(sectionId, updater) {
    setDoc((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sections: prev.sections.map((s) => (s.id === sectionId ? updater(s) : s)),
      };
    });
  }

  function updateFieldValue(sectionId, fieldId, value) {
    updateSectionById(sectionId, (s) => ({
      ...s,
      values: { ...(s.values || {}), [fieldId]: value },
    }));
  }

  function moveSection(index, direction) {
    setDoc((prev) => {
      if (!prev) return prev;
      const target = index + direction;
      if (target < 0 || target >= prev.sections.length) return prev;
      const arr = prev.sections.slice();
      [arr[index], arr[target]] = [arr[target], arr[index]];
      return {
        ...prev,
        sections: arr.map((s, idx) => ({ ...s, order: idx })),
      };
    });
  }

  function addCustomSection() {
    const newId = 'new-' + Math.random().toString(36).slice(2, 8);
    setDoc((prev) => {
      if (!prev) return prev;
      const next = {
        ...EMPTY_SECTION,
        id: newId,
        label: 'Custom section',
        order: prev.sections.length,
        customHtml: '<section class="section"><div class="container"><h2>New Section</h2><p>Edit this HTML block.</p></div></section>',
      };
      return { ...prev, sections: [...prev.sections, next] };
    });
    setActiveSecId(newId);
  }

  function removeCustomSection(id) {
    if (!id.startsWith('new-')) return;
    setDoc((prev) => {
      const remaining = prev.sections.filter((s) => s.id !== id);
      if (activeSecId === id) setActiveSecId(remaining[0]?.id || '');
      return { ...prev, sections: remaining };
    });
  }

  async function saveDraft() {
    if (!doc) return;
    setSaving(true);
    setStatusMsg('');
    try {
      const r = await fetch('/api/pages/' + encodeURIComponent(slug), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sections: doc.sections }),
      });
      if (r.ok) {
        setPreviewVersion((v) => v + 1);
        setStatusMsg('Draft saved');
        onRefresh();
      } else {
        setStatusMsg('Failed to save draft');
      }
    } finally {
      setSaving(false);
    }
  }

  async function publish() {
    if (!doc) return;
    setSaving(true);
    setStatusMsg('');
    try {
      // Save latest sections first, then publish
      await fetch('/api/pages/' + encodeURIComponent(slug), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sections: doc.sections }),
      });
      const r = await fetch('/api/pages/' + encodeURIComponent(slug) + '/publish', {
        method: 'POST',
      });
      if (r.ok) {
        setPreviewVersion((v) => v + 1);
        setStatusMsg('Published live!');
        onRefresh();
      } else {
        setStatusMsg('Publish failed');
      }
    } finally {
      setSaving(false);
    }
  }

  const sec = doc?.sections?.find((s) => s.id === activeSecId) || doc?.sections?.[0] || null;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="m-0 text-[22px] font-bold text-gray-900">
            {title} {slug ? `› ${slug}` : ''}
          </h1>
          {statusMsg && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[12px] font-semibold">
              {statusMsg}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white border border-solid border-gray-300 text-[13px] max-w-[260px]"
          >
            {filteredPages.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.slug}.html {p.draft ? '(draft)' : ''}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="px-3.5 py-2 rounded-lg bg-white border border-solid border-gray-300 text-gray-800 text-[13px] font-medium cursor-pointer"
          >
            {showPreview ? 'Hide preview' : 'Preview'}
          </button>
          <button
            type="button"
            disabled={saving || !doc}
            onClick={saveDraft}
            className="px-3.5 py-2 rounded-lg bg-gray-900 text-white text-[13px] font-medium border-0 cursor-pointer disabled:opacity-60"
          >
            Save draft
          </button>
          <button
            type="button"
            disabled={saving || !doc}
            onClick={publish}
            className="px-4 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer hover:bg-red-700 disabled:opacity-60"
          >
            Publish
          </button>
        </div>
      </header>

      {!doc ? (
        <div className="bg-white rounded-xl border border-solid border-gray-200 p-8 text-gray-500">
          Loading page sections…
        </div>
      ) : (
        <div className={`grid gap-4 ${showPreview ? 'grid-cols-1 xl:grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'}`}>
          {/* Sections column */}
          <div className="xl:col-span-3 lg:col-span-4 bg-white rounded-xl border border-solid border-gray-200 p-4 space-y-2 h-fit">
            <h2 className="m-0 mb-2 text-[15px] font-semibold text-gray-900">Page sections</h2>
            <div className="space-y-1.5">
              {doc.sections.map((s, i) => {
                const isActive = sec?.id === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => setActiveSecId(s.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-solid cursor-pointer transition ${
                      isActive
                        ? 'border-brand bg-red-50/70'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <span className="flex-1 min-w-0 truncate text-[13px] font-medium text-gray-800">
                      {s.label || s.id}
                    </span>
                    <button
                      type="button"
                      title={s.visible ? 'Hide section' : 'Show section'}
                      onClick={(e) => {
                        e.stopPropagation();
                        updateSectionById(s.id, (cur) => ({ ...cur, visible: !cur.visible }));
                      }}
                      className={`px-1.5 py-0.5 rounded text-[11px] font-medium border-0 cursor-pointer ${
                        s.visible ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {s.visible ? 'Show' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      title="Move up"
                      disabled={i === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSection(i, -1);
                      }}
                      className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 text-[12px] border-0 cursor-pointer disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      title="Move down"
                      disabled={i === doc.sections.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSection(i, 1);
                      }}
                      className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 text-[12px] border-0 cursor-pointer disabled:opacity-30"
                    >
                      ↓
                    </button>
                    {s.id.startsWith('new-') && (
                      <button
                        type="button"
                        title="Remove custom section"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeCustomSection(s.id);
                        }}
                        className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[11px] border-0 cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={addCustomSection}
              className="w-full mt-2 py-2 rounded-lg border border-dashed border-brand bg-white text-brand text-[13px] font-semibold cursor-pointer hover:bg-red-50"
            >
              + Add section
            </button>
          </div>

          {/* Field editor column */}
          <div className={`${showPreview ? 'xl:col-span-4 lg:col-span-8' : 'lg:col-span-8'} bg-white rounded-xl border border-solid border-gray-200 p-4 space-y-3 h-fit max-h-[82vh] overflow-y-auto`}>
            {!sec ? (
              <p className="text-gray-500 m-0">Select a section to edit.</p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100">
                  <h2 className="m-0 text-[15px] font-semibold text-gray-900">
                    Edit: {sec.label}
                  </h2>
                  <input
                    value={sec.label || ''}
                    onChange={(e) =>
                      updateSectionById(sec.id, (cur) => ({ ...cur, label: e.target.value }))
                    }
                    placeholder="Section label"
                    className="px-2.5 py-1 rounded border border-solid border-gray-300 text-[12px] w-40"
                  />
                </div>

                {(sec.fields || []).length === 0 ? (
                  <p className="text-[13px] text-gray-500 m-0">
                    No extracted text/attribute fields in this block. Use Advanced HTML below if needed.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {sec.fields.map((f) => {
                      const val =
                        sec.values && Object.prototype.hasOwnProperty.call(sec.values, f.id)
                          ? sec.values[f.id]
                          : f.value ?? '';
                      const isImageField = f.tag === 'img' && f.attr === 'src';
                      return (
                        <div key={f.id} className="space-y-1">
                          <label className="block text-[11.5px] font-semibold text-gray-500 uppercase">
                            {f.label || f.id}
                          </label>
                          {f.kind === 'attr' ? (
                            <div className="flex items-center gap-2">
                              <input
                                value={val}
                                onChange={(e) => updateFieldValue(sec.id, f.id, e.target.value)}
                                className="flex-1 px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
                              />
                              {isImageField && (
                                <button
                                  type="button"
                                  onClick={() => setPickerFieldId(f.id)}
                                  className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12px] font-medium border-0 cursor-pointer shrink-0"
                                >
                                  Choose image
                                </button>
                              )}
                            </div>
                          ) : (
                            <textarea
                              rows={Math.min(4, Math.max(2, Math.ceil(String(val).length / 65)))}
                              value={val}
                              onChange={(e) => updateFieldValue(sec.id, f.id, e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="pt-2 border-t border-gray-100">
                  <label className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                    Advanced HTML (optional override)
                  </label>
                  <textarea
                    rows={5}
                    value={sec.customHtml || ''}
                    onChange={(e) =>
                      updateSectionById(sec.id, (cur) => ({ ...cur, customHtml: e.target.value }))
                    }
                    placeholder="Leave empty to keep original HTML structure & responsive styling."
                    className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[12.5px] font-mono"
                  />
                </div>
              </>
            )}
          </div>

          {/* Live preview column */}
          {showPreview && (
            <div className="xl:col-span-5 bg-white rounded-xl border border-solid border-gray-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-semibold text-gray-900">Live preview</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('desktop')}
                    className={`px-3 py-1 rounded-md text-[12px] font-medium border-0 cursor-pointer ${
                      previewMode === 'desktop'
                        ? 'bg-brand text-white'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('mobile')}
                    className={`px-3 py-1 rounded-md text-[12px] font-medium border-0 cursor-pointer ${
                      previewMode === 'mobile'
                        ? 'bg-brand text-white'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    Mobile
                  </button>
                </div>
              </div>
              <div className="flex justify-center bg-gray-100 rounded-lg p-2 overflow-auto">
                <iframe
                  key={`${slug}-${previewMode}-${previewVersion}`}
                  src={`/api/preview/${encodeURIComponent(slug)}?v=${previewVersion}`}
                  style={{
                    width: previewMode === 'mobile' ? '375px' : '100%',
                    height: '620px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    background: '#fff',
                  }}
                  title="Page preview"
                />
              </div>
            </div>
          )}
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerFieldId)}
        onClose={() => setPickerFieldId(null)}
        onSelect={(url) => {
          if (sec && pickerFieldId) updateFieldValue(sec.id, pickerFieldId, url);
        }}
      />
    </div>
  );
}
