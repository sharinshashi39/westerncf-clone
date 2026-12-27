'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../lib/api';

const TEMPLATES = [
  { value: 'country', label: 'Country Page', hint: 'Auto-generates the full study-abroad layout' },
  { value: 'blog-post', label: 'Blog Post', hint: 'Rich-text article' },
  { value: 'service', label: 'Service Page', hint: 'Service banner layout' },
  { value: 'course', label: 'Course', hint: 'Course content page' },
  { value: 'page', label: 'General Content Page', hint: 'Single hero section' },
];

const TYPE_FOR = { 'country': 'country', 'blog-post': 'blog-post', 'service': 'service', 'course': 'course', 'page': 'page' };

export default function PagesManager({ group = null, title = 'All Pages' }) {
  const router = useRouter();
  const [pages, setPages] = useState([]);
  const [groups, setGroups] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api.listPages(null, null, null, group);
      setPages(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [group]);

  // Initial fetch. State updates happen only after the async request resolves.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  const filtered = pages.filter((p) => {
    if (!q.trim()) return true;
    const s = q.trim().toLowerCase();
    return (p.title || '').toLowerCase().includes(s) || p.slug.toLowerCase().includes(s);
  });

  const openCreate = async () => {
    try { setGroups(await api.getGroups()); } catch { /* keep fallback options */ }
    setCreateOpen(true);
  };

  const submitCreate = async () => {
    const t = document.getElementById('new-page-template');
    const titleEl = document.getElementById('new-page-title');
    const countryEl = document.getElementById('new-page-country');
    const groupEl = document.getElementById('new-page-group');
    const template = t ? t.value : 'page';
    const title = (titleEl ? titleEl.value : '').trim();
    if (!title) { alert('Please enter a page title.'); return; }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!slug) { alert('Could not generate a slug from that title.'); return; }
    const countryName = template === 'country' ? (countryEl ? countryEl.value.trim() || title : title) : undefined;
    const targetGroup = groupEl ? groupEl.value : (group || 'Main Pages');
    setCreating(true);
    try {
      const data = await api.createPage({ type: TYPE_FOR[template] || 'page', title, slug, countryName, group: targetGroup });
      setCreateOpen(false);
      router.push(`/admin/pages/${data.page.slug}`);
    } catch (e) {
      alert('Create failed: ' + e.message);
      setCreating(false);
    }
  };

  const handleDelete = async (slug) => {
    if (!confirm(`Delete page "${slug}"? This cannot be undone.`)) return;
    try {
      await api.deletePage(slug);
      load();
    } catch (e) {
      alert('Delete failed: ' + e.message);
    }
  };

  const handleDuplicate = async (slug) => {
    const title = window.prompt('Title for the duplicate:', `Copy of ${slug}`);
    if (title === null) return;
    try {
      await api.duplicatePage(slug, title);
      load();
    } catch (e) {
      alert('Duplicate failed: ' + e.message);
    }
  };

  const handlePublish = async (slug) => {
    try {
      await api.publishPage(slug);
      load();
    } catch (e) {
      alert('Publish failed: ' + e.message);
    }
  };

  const handleSaveDraft = async (slug) => {
    try {
      const doc = await api.getPage(slug);
      await api.savePage(slug, {
        title: doc.title,
        type: doc.type,
        group: doc.group,
        navVisible: doc.navVisible !== false,
        status: 'draft',
        seo: doc.seo,
        sections: doc.sections,
      });
      load();
    } catch (e) {
      alert('Save failed: ' + e.message);
    }
  };

  const statusBadge = (p) => {
    const published = p.status === 'published';
    return (
      <span style={{ padding: '2px 8px', borderRadius: 10, fontSize: 11, background: published ? '#EAF7EE' : '#FCEAEC', color: published ? '#1A8A2E' : '#E82030' }}>
        {published ? 'Published' : 'Draft'}
      </span>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <h1 style={{ fontSize: 24, color: '#111', margin: 0 }}>{title}</h1>
        <button onClick={openCreate} style={{ padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>+ New Page</button>
      </div>
      <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 14 }}>
        {group ? `Showing ${filtered.length} page${filtered.length === 1 ? '' : 's'} in “${group}”.` : `Showing all ${filtered.length} pages.`}
      </div>

      <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
          placeholder={group ? `Search in ${group}…` : 'Search pages…'}
          style={{ padding: 8, border: '1px solid #d1d5db', borderRadius: 4, width: 300 }}
        />
        <button onClick={() => load()} style={{ padding: '8px 12px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 4, cursor: 'pointer' }}>Search</button>
      </div>

      {error && <div style={{ color: '#E82030', marginBottom: 12 }}>{error}</div>}

      {!loading && filtered.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', padding: 32, textAlign: 'center' }}>
          <div style={{ fontSize: 14, color: '#374151', marginBottom: 12 }}>
            {q.trim() ? 'No pages match your search.' : group ? `There are no pages in “${group}” yet.` : 'No pages yet.'}
          </div>
          <button onClick={openCreate} style={{ padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
            {group ? '+ Create page in this group' : '+ Create page'}
          </button>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                <th style={{ padding: 10, textAlign: 'left' }}>Title / Slug</th>
                {!group && <th style={{ padding: 10, textAlign: 'left' }}>Group</th>}
                <th style={{ padding: 10, textAlign: 'left' }}>Status</th>
                <th style={{ padding: 10, textAlign: 'left' }}>Sections</th>
                <th style={{ padding: 10, textAlign: 'left' }}>Updated</th>
                <th style={{ padding: 10, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.slug} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: 10 }}>
                    <div style={{ fontWeight: 600 }}>{p.title}</div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>{p.slug}</div>
                  </td>
                  {!group && (
                    <td style={{ padding: 10, fontSize: 12, color: '#374151' }}>{p.group || '—'}</td>
                  )}
                  <td style={{ padding: 10 }}>
                    {statusBadge(p)}
                    {p.hasUnsaved && <span style={{ marginLeft: 6, fontSize: 11, color: '#b45309' }}>Unsaved</span>}
                  </td>
                  <td style={{ padding: 10 }}>{p.sectionCount}</td>
                  <td style={{ padding: 10, fontSize: 11, color: '#6b7280' }}>{p.updatedAt ? new Date(p.updatedAt).toLocaleString() : '—'}</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>
                    <Link href={`/admin/pages/${p.slug}`} style={{ marginRight: 8, fontSize: 12, color: '#E82030', textDecoration: 'none' }}>Edit</Link>
                    <a href={`/${p.slug}`} target="_blank" rel="noopener" style={{ marginRight: 8, fontSize: 12, color: '#2563eb', textDecoration: 'none' }}>View</a>
                    {p.status !== 'published' && (
                      <>
                        <button onClick={() => handleSaveDraft(p.slug)} style={{ marginRight: 8, fontSize: 12, background: 'none', border: 'none', color: '#374151', cursor: 'pointer' }}>Save</button>
                        <button onClick={() => handlePublish(p.slug)} style={{ marginRight: 8, fontSize: 12, background: 'none', border: 'none', color: '#1A8A2E', cursor: 'pointer' }}>Publish</button>
                      </>
                    )}
                    <button onClick={() => handleDuplicate(p.slug)} style={{ marginRight: 8, fontSize: 12, background: 'none', border: 'none', color: '#374151', cursor: 'pointer' }}>Dup</button>
                    <button onClick={() => handleDelete(p.slug)} style={{ fontSize: 12, background: 'none', border: 'none', color: '#E82030', cursor: 'pointer' }}>Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {createOpen && (
        <div onClick={() => setCreateOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 10, boxShadow: '0 12px 40px rgba(0,0,0,0.2)', width: 480, maxWidth: '92vw', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 17, margin: 0, color: '#111' }}>New Page</h2>
              <button onClick={() => setCreateOpen(false)} style={{ border: 0, background: 'none', fontSize: 18, cursor: 'pointer', color: '#6b7280' }}>×</button>
            </div>

            <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Template</label>
            <select id="new-page-template" defaultValue={group ? 'page' : 'page'} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 13, marginBottom: 12 }}>
              {TEMPLATES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>

            <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Title</label>
            <input id="new-page-title" placeholder="Page title" style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 13, marginBottom: 12 }} />

            <input id="new-page-country" placeholder="Country name (for Country Pages)" style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 13, marginBottom: 12 }} />

            <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Group</label>
            <select id="new-page-group" defaultValue={group || 'Main Pages'} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 13, marginBottom: 16 }}>
              {(groups.length ? groups : [{ name: 'Main Pages' }, { name: 'About Us' }, { name: 'Our Services' }, { name: 'Study Abroad' }, { name: 'Blog' }]).map((g) => (
                <option key={g.name} value={g.name}>{g.name}</option>
              ))}
            </select>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setCreateOpen(false)} style={{ padding: '8px 14px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 4, cursor: 'pointer' }}>Cancel</button>
              <button onClick={submitCreate} disabled={creating} style={{ padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600, opacity: creating ? 0.6 : 1 }}>
                {creating ? 'Creating…' : 'Create page'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}