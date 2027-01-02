'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

const input = { width: '100%', padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 6, fontSize: 13, boxSizing: 'border-box', background: 'var(--adm-surface)', color: 'var(--adm-text)' };
const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--adm-text)' };

export default function BlogOperationsPage() {
  const [state, setState] = useState(null);
  const [livePosts, setLivePosts] = useState([]);
  const [liveCats, setLiveCats] = useState([]);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    Promise.all([api.getBlogOps(), api.blogMeta()]).then(([r, m]) => {
      if (!live) return;
      setState(r.state);
      setLivePosts((r.state?.posts || []).map((p) => p.title));
      setLiveCats((m.categories || []).map((c) => ({ name: c.name, slug: c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') })));
    }).catch((e) => {
      if (!live) return;
      setError('Could not load blog settings: ' + e.message);
    });
    return () => { live = false; };
  }, []);

  const change = (fn) => { setState((s) => { const next = { ...s }; fn(next); return next; }); setDirty(true); setError(''); };
  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const r = await api.saveBlogOps(state);
      setState(r.state || state);
      setDirty(false);
      setToast('Saved — sidebar and guidance updated');
      setTimeout(() => setToast(''), 2500);
    } catch (e) { setError('Save failed: ' + e.message); }
    finally { setSaving(false); }
  };

  if (!state) return <div className="adm-card" style={{ padding: 24 }}>{error || 'Loading blog settings…'}</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
        <div>
          <h1 style={{ fontSize: 22, margin: 0, color: 'var(--adm-text)' }}>Blog sidebars &amp; guidance</h1>
          <p className="adm-muted" style={{ fontSize: 12.5, margin: '4px 0 0' }}>
            Posts, card images, categories and tags are managed in their own screens — no duplicate entry needed.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Link href="/admin/blog" className="adm-btn ghost" style={{ textDecoration: 'none' }}>← Blog Posts</Link>
          <Link href="/admin/blog/bulk" className="adm-btn ghost" style={{ textDecoration: 'none' }}>Bulk Post Upload</Link>
          {dirty && <span className="adm-pill draft">Unsaved changes</span>}
          <button onClick={save} disabled={saving} className="adm-btn">{saving ? 'Saving…' : 'Save changes'}</button>
        </div>
      </div>

      {error && <div style={{ background: '#FDECEE', color: '#B91C1C', padding: '10px 14px', borderRadius: 8, marginBottom: 12, fontSize: 13 }}>{error}</div>}

      <div className="adm-card" style={{ padding: 16, marginBottom: 14 }}>
        <strong style={{ fontSize: 14 }}>Where to manage everything</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginTop: 10, fontSize: 12.5 }}>
          <Link href="/admin/blog" style={{ padding: 10, border: '1px solid var(--adm-border)', borderRadius: 8, textDecoration: 'none', color: 'var(--adm-text)' }}>
            <strong>Blog Posts &amp; images</strong><br /><span className="adm-muted">Add/edit posts, upload images, choose category &amp; tags</span>
          </Link>
          <Link href="/admin/blog/bulk" style={{ padding: 10, border: '1px solid var(--adm-border)', borderRadius: 8, textDecoration: 'none', color: 'var(--adm-text)' }}>
            <strong>Bulk Post Upload</strong><br /><span className="adm-muted">Import many posts at once (same blog list)</span>
          </Link>
          <Link href="/admin/categories" style={{ padding: 10, border: '1px solid var(--adm-border)', borderRadius: 8, textDecoration: 'none', color: 'var(--adm-text)' }}>
            <strong>Categories</strong><br /><span className="adm-muted">Filters posts on /blog.html — no extra pages</span>
          </Link>
          <Link href="/admin/tags" style={{ padding: 10, border: '1px solid var(--adm-border)', borderRadius: 8, textDecoration: 'none', color: 'var(--adm-text)' }}>
            <strong>Tags</strong><br /><span className="adm-muted">Tag cloud &amp; tag filtering on /blog.html</span>
          </Link>
        </div>
      </div>

      <div className="adm-card" style={{ padding: 16, marginBottom: 14, fontSize: 12.5 }}>
        <strong>Currently live</strong>
        <div style={{ marginTop: 8, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <a href="/blog.html" target="_blank" rel="noopener noreferrer">/blog.html</a>
          {liveCats.map((c) => <a key={c.slug} href={`/blog.html?category=${encodeURIComponent(c.slug)}`} target="_blank" rel="noopener noreferrer">{c.name}</a>)}
        </div>
        <div className="adm-muted" style={{ marginTop: 8 }}>{livePosts.length} published posts: {livePosts.join(' | ')}</div>
      </div>

      <div className="adm-card" style={{ padding: 18 }}>
        <h2 style={{ fontSize: 15, margin: '0 0 12px' }}>“Need guidance?” box &amp; sidebar labels</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label style={labelStyle}>Guidance box heading
            <input value={state.guidance?.title || ''} onChange={(e) => change((s) => { s.guidance.title = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>Guidance box text
            <input value={state.guidance?.text || ''} onChange={(e) => change((s) => { s.guidance.text = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>Button text
            <input value={state.guidance?.buttonText || ''} onChange={(e) => change((s) => { s.guidance.buttonText = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>Button link
            <input value={state.guidance?.buttonLink || ''} onChange={(e) => change((s) => { s.guidance.buttonLink = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>“Categories” sidebar heading
            <input value={state.categoriesTitle || ''} onChange={(e) => change((s) => { s.categoriesTitle = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>“Recent News” sidebar heading
            <input value={state.recentTitle || ''} onChange={(e) => change((s) => { s.recentTitle = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>“Tags” sidebar heading
            <input value={state.tagsTitle || ''} onChange={(e) => change((s) => { s.tagsTitle = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>Search box placeholder
            <input value={state.searchPlaceholder || ''} onChange={(e) => change((s) => { s.searchPlaceholder = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
          <button onClick={save} disabled={saving} className="adm-btn">{saving ? 'Saving…' : 'Save changes'}</button>
        </div>
      </div>
      {toast && <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13 }}>{toast}</div>}
    </div>
  );
}
