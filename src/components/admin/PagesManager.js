'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const TEMPLATES = [
  { value: 'country', label: 'Country Page', hint: 'Auto-generates the full study-abroad layout' },
  { value: 'blog-post', label: 'Blog Post', hint: 'Rich-text article' },
  { value: 'service', label: 'Service Page', hint: 'Service banner layout' },
  { value: 'course', label: 'Course', hint: 'Course content page' },
  { value: 'page', label: 'General Content Page', hint: 'Single hero section' },
];

function cleanTitle(title) {
  const s = String(title || '').trim();
  const i = s.indexOf(' | ');
  return i > 0 ? s.slice(0, i) : s;
}

const TYPE_FOR = { 'country': 'country', 'blog-post': 'blog-post', 'service': 'service', 'course': 'course', 'page': 'page' };

export default function PagesManager({ group = null, title = 'All Pages' }) {
  const router = useRouter();
  const [pages, setPages] = useState([]);
  const [groups, setGroups] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [tab, setTab] = useState('All');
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

  const groupTabs = ['All', ...Array.from(new Set(pages.map((p) => p.group || 'Main Pages'))), 'Drafts'];
  const filtered = pages.filter((p) => {
    if (tab === 'Drafts' && !(p.status !== 'published' || p.hasUnsaved)) return false;
    if (tab !== 'All' && tab !== 'Drafts' && (p.group || 'Main Pages') !== tab) return false;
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

  const statusBadge = (p) => (
    <span className={`adm-pill${p.status === 'published' ? '' : ' draft'}`}>
      {p.status === 'published' ? 'Published' : 'Draft'}
    </span>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4, gap: 14, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 24, margin: 0, letterSpacing: '-0.02em' }}>{title}</h1>
          <p className="adm-muted" style={{ margin: '4px 0 0', fontSize: 13 }}>
            {pages.length} pages · {pages.filter((p) => p.status === 'published').length} published · {pages.filter((p) => p.status !== 'published' || p.hasUnsaved).length} with draft changes
          </p>
        </div>
        <button onClick={openCreate} className="adm-btn">+ New Page</button>
      </div>

      {!group && (
        <div className="adm-tabs" style={{ margin: '16px 0 14px' }}>
          {groupTabs.map((g) => (
            <button key={g} type="button" className={`adm-tab${tab === g ? ' on' : ''}`} onClick={() => setTab(g)}>{g}</button>
          ))}
        </div>
      )}
      <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={group ? `Search in ${group}…` : 'Search pages…'}
          className="adm-input"
          style={{ width: 320, maxWidth: '100%' }}
        />
        <span className="adm-faint" style={{ fontSize: 12 }}>{filtered.length} shown</span>
      </div>

      {error && <div style={{ color: '#E82030', marginBottom: 12 }}>{error}</div>}

      {!loading && filtered.length === 0 ? (
        <div style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', borderRadius: 12, padding: 32, textAlign: 'center' }}>
          <div style={{ fontSize: 14, color: '#374151', marginBottom: 12 }}>
            {q.trim() ? 'No pages match your search.' : group ? `There are no pages in “${group}” yet.` : 'No pages yet.'}
          </div>
          <button onClick={openCreate} style={{ padding: '8px 16px', background: 'var(--adm-brand)', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}>
            {group ? '+ Create page in this group' : '+ Create page'}
          </button>
        </div>
      ) : (
        <div className="adm-card" style={{ overflow: 'hidden' }}>
          <table className="adm-table">
            <thead>
              <tr>
                <th>TITLE</th>
                {!group && <th className="col-hide-sm">GROUP</th>}
                <th>STATUS</th>
                <th className="col-hide-sm">SECTIONS</th>
                <th className="col-hide-md">UPDATED</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.slug}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{cleanTitle(p.title)}</div>
                    <div className="adm-faint" style={{ fontSize: 11.5 }}>{p.slug}</div>
                  </td>
                  {!group && (
                    <td className="col-hide-sm">{p.group || '—'}</td>
                  )}
                  <td>
                    {statusBadge(p)}
                    {p.hasUnsaved && <span className="adm-pill draft" style={{ marginLeft: 6 }}>Draft changes</span>}
                  </td>
                  <td className="col-hide-sm">{p.sectionCount}</td>
                  <td className="col-hide-md">{p.updatedAt ? new Date(p.updatedAt).toLocaleString() : '—'}</td>
                  <td>
                    <Link href={`/admin/pages/${p.slug}`} style={{ marginRight: 8, fontSize: 12, color: 'var(--adm-brand)', textDecoration: 'none', fontWeight: 700 }}>Edit →</Link>
                    <a href={`/${p.slug}`} target="_blank" rel="noopener" style={{ marginRight: 8, fontSize: 12, color: 'var(--adm-muted)', textDecoration: 'none', fontWeight: 600 }}>View</a>
                    {p.status !== 'published' && (
                      <>
                        <button onClick={() => handleSaveDraft(p.slug)} style={{ marginRight: 8, fontSize: 12, background: 'none', border: 'none', color: 'var(--adm-text)', cursor: 'pointer' }}>Save</button>
                        <button onClick={() => handlePublish(p.slug)} style={{ marginRight: 8, fontSize: 12, background: 'none', border: 'none', color: 'var(--adm-green)', cursor: 'pointer', fontWeight: 700 }}>Publish</button>
                      </>
                    )}
                    <button onClick={() => handleDuplicate(p.slug)} style={{ marginRight: 8, fontSize: 12, background: 'none', border: 'none', color: 'var(--adm-text)', cursor: 'pointer' }}>Dup</button>
                    <button onClick={() => handleDelete(p.slug)} style={{ fontSize: 12, background: 'none', border: 'none', color: 'var(--adm-brand)', cursor: 'pointer' }}>Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {createOpen && (
        <div onClick={() => setCreateOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: 'var(--adm-surface)', color: 'var(--adm-text)', border: '1px solid var(--adm-border)', borderRadius: 14, boxShadow: '0 24px 60px rgba(10,12,20,0.3)', width: 480, maxWidth: '92vw', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 17, margin: 0, color: '#111' }}>New Page</h2>
              <button onClick={() => setCreateOpen(false)} style={{ border: 0, background: 'none', fontSize: 18, cursor: 'pointer', color: '#6b7280' }}>×</button>
            </div>

            <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Template</label>
            <select id="new-page-template" defaultValue={group ? 'page' : 'page'} style={{ width: '100%', padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 8, background: 'var(--adm-surface)', color: 'var(--adm-text)', fontSize: 13, marginBottom: 12 }}>
              {TEMPLATES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>

            <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Title</label>
            <input id="new-page-title" placeholder="Page title" style={{ width: '100%', padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 8, background: 'var(--adm-surface)', color: 'var(--adm-text)', fontSize: 13, marginBottom: 12 }} />

            <input id="new-page-country" placeholder="Country name (for Country Pages)" style={{ width: '100%', padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 8, background: 'var(--adm-surface)', color: 'var(--adm-text)', fontSize: 13, marginBottom: 12 }} />

            <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Group</label>
            <select id="new-page-group" defaultValue={group || 'Main Pages'} style={{ width: '100%', padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 8, background: 'var(--adm-surface)', color: 'var(--adm-text)', fontSize: 13, marginBottom: 16 }}>
              {(groups.length ? groups : [{ name: 'Main Pages' }, { name: 'About Us' }, { name: 'Our Services' }, { name: 'Study Abroad' }, { name: 'Blog' }]).map((g) => (
                <option key={g.name} value={g.name}>{g.name}</option>
              ))}
            </select>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setCreateOpen(false)} style={{ padding: '8px 14px', background: '#fff', border: '1px solid var(--adm-input-border)', borderRadius: 8, background: 'var(--adm-surface)', color: 'var(--adm-text)', cursor: 'pointer' }}>Cancel</button>
              <button onClick={submitCreate} disabled={creating} style={{ padding: '8px 16px', background: 'var(--adm-brand)', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer', fontWeight: 700, opacity: creating ? 0.6 : 1 }}>
                {creating ? 'Creating…' : 'Create page'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}