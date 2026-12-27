'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';

const btn = { padding: '7px 12px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 5, cursor: 'pointer', fontSize: 12, color: '#374151' };
const red = { padding: '7px 14px', background: '#E82030', color: '#fff', border: 0, borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 600, textDecoration: 'none', display: 'inline-block' };
const input = { width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 5, fontSize: 13, boxSizing: 'border-box' };
const STATUS = ['Draft', 'Published', 'Pending Approval'];
const TYPES = ['General', 'Photo', 'Video'];

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ categories: [], writers: [], media: [] });
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const limit = 20;

  const load = async () => {
    try {
      const [res, m] = await Promise.all([
        api.listPosts({ q: query, status, category_id: category, page, limit }),
        api.blogMeta(),
      ]);
      setPosts(res.items || []);
      setTotal(res.total || 0);
      setMeta(m);
    } catch (e) { alert('Load failed: ' + e.message); }
  };
  useEffect(() => { const id = setTimeout(() => { void load(); }, 0); return () => clearTimeout(id); }, [query, status, category, page]);

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 2200); };
  const startNew = () => {
    setEditing('new');
    setForm({ status: 0, post_type: 0, views: 0, pinned_post: 0, featured_post: 0, date: new Date().toISOString().slice(0, 10) });
  };
  const startEdit = (p) => { setEditing(p.id); setForm({ ...p }); };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.savePost(editing === 'new' ? null : editing, form);
      await load();
      setEditing(null);
      showToast('Post saved');
    } catch (e) { alert('Save failed: ' + e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (p) => {
    if (!confirm(`Delete post "${p.title}"?`)) return;
    try { await api.deletePost(p.id); await load(); showToast('Deleted'); }
    catch (e) { alert('Delete failed: ' + e.message); }
  };

  const F = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, margin: 0, color: '#111' }}>Blog Posts <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 400 }}>({total})</span></h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/admin/blog/bulk" style={btn}>Bulk Post Upload</Link>
          <button onClick={startNew} style={red}>+ New Post</button>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 8, padding: 16, border: '1px solid #e5e7eb' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
          <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search posts…" style={{ ...input, maxWidth: 260 }} />
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ ...btn, padding: 8 }}>
            <option value="">All statuses</option>
            {STATUS.map((s, i) => <option key={s} value={i}>{s}</option>)}
          </select>
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} style={{ ...btn, padding: 8 }}>
            <option value="">All categories</option>
            {(meta.categories || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        {posts.length === 0 && <p style={{ fontSize: 13, color: '#6b7280' }}>{'No blog posts yet. Use "+ New Post" or "Bulk Post Upload".'}</p>}
        {posts.map((p) => (
          <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: '1px solid #f3f4f6' }}>
            <div>
              <strong style={{ fontSize: 13, color: '#111' }}>{p.title}</strong>
              <div style={{ fontSize: 11, color: '#6b7280' }}>
                {STATUS[Number(p.status)] || 'Draft'} · {TYPES[Number(p.post_type)] || 'General'} · {p.date || ''} · {(meta.categories || []).find((c) => c.id === p.category_id)?.name || 'No category'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => startEdit(p)} style={btn}>Edit</button>
              <button onClick={() => handleDelete(p)} style={{ ...btn, color: '#E82030', borderColor: '#E82030' }}>Delete</button>
            </div>
          </div>
        ))}
        {total > limit && (
          <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} style={btn}>← Prev</button>
            <span style={{ fontSize: 12 }}>Page {page} of {Math.ceil(total / limit)}</span>
            <button onClick={() => setPage((p) => p + 1)} disabled={page * limit >= total} style={btn}>Next →</button>
          </div>
        )}
      </div>

      {editing && (
        <div onClick={() => setEditing(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 8, padding: 20, width: 'min(720px, 95vw)', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: 17, margin: '0 0 16px' }}>{editing === 'new' ? 'New Post' : 'Edit Post'}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, gridColumn: '1 / -1' }}>Title
                <input value={form.title || ''} onChange={(e) => F('title', e.target.value)} style={{ ...input, marginTop: 5 }} />
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, gridColumn: '1 / -1' }}>Sub-title
                <input value={form.sub_title || ''} onChange={(e) => F('sub_title', e.target.value)} style={{ ...input, marginTop: 5 }} />
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, gridColumn: '1 / -1' }}>Description (HTML allowed, sanitized on save)
                <textarea value={form.description || ''} onChange={(e) => F('description', e.target.value)} rows={8} style={{ ...input, marginTop: 5, fontFamily: 'monospace', fontSize: 12 }} />
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, gridColumn: '1 / -1' }}>Summary (plain text, max 5000)
                <textarea value={form.summary || ''} onChange={(e) => F('summary', e.target.value)} rows={2} maxLength={5000} style={{ ...input, marginTop: 5 }} />
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600 }}>Category
                <select value={form.category_id || ''} onChange={(e) => F('category_id', e.target.value)} style={{ ...input, marginTop: 5 }}>
                  <option value="">-- select --</option>
                  {(meta.categories || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600 }}>Writer
                <select value={form.writer_id || ''} onChange={(e) => F('writer_id', e.target.value)} style={{ ...input, marginTop: 5 }}>
                  <option value="">-- select --</option>
                  {(meta.writers || []).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, gridColumn: '1 / -1' }}>Featured Image URL (from Media Library)
                <select value="" onChange={(e) => { if (e.target.value) F('image_url', e.target.value); }} style={{ ...input, marginTop: 5 }}>
                  <option value="">-- pick from Media Library --</option>
                  {(meta.media || []).map((m) => <option key={m.id} value={m.url}>{m.name}</option>)}
                </select>
                <input value={form.image_url || ''} onChange={(e) => F('image_url', e.target.value)} placeholder="/uploads/..." style={{ ...input, marginTop: 5 }} />
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600 }}>Image Caption
                <input value={form.image_caption || ''} onChange={(e) => F('image_caption', e.target.value)} style={{ ...input, marginTop: 5 }} />
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600 }}>YouTube Video ID (11 chars)
                <input value={form.youtube_video_id || ''} onChange={(e) => F('youtube_video_id', e.target.value)} style={{ ...input, marginTop: 5 }} />
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600 }}>Status
                <select value={Number(form.status || 0)} onChange={(e) => F('status', Number(e.target.value))} style={{ ...input, marginTop: 5 }}>
                  {STATUS.map((s, i) => <option key={s} value={i}>{s}</option>)}
                </select>
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600 }}>Post Type
                <select value={Number(form.post_type || 0)} onChange={(e) => F('post_type', Number(e.target.value))} style={{ ...input, marginTop: 5 }}>
                  {TYPES.map((t, i) => <option key={t} value={i}>{t}</option>)}
                </select>
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600 }}>Date
                <input value={form.date || ''} onChange={(e) => F('date', e.target.value)} style={{ ...input, marginTop: 5 }} />
              </label>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600 }}>Views
                <input type="number" value={form.views || 0} onChange={(e) => F('views', Number(e.target.value))} style={{ ...input, marginTop: 5 }} />
              </label>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', gridColumn: '1 / -1' }}>
                <label style={{ fontSize: 12 }}><input type="checkbox" checked={Boolean(form.pinned_post)} onChange={(e) => F('pinned_post', e.target.checked ? 1 : 0)} /> Pinned</label>
                <label style={{ fontSize: 12 }}><input type="checkbox" checked={Boolean(form.featured_post)} onChange={(e) => F('featured_post', e.target.checked ? 1 : 0)} /> Featured</label>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
              <button onClick={() => setEditing(null)} style={btn}>Cancel</button>
              <button onClick={handleSave} disabled={saving} style={red}>{saving ? 'Saving…' : 'Save Post'}</button>
            </div>
          </div>
        </div>
      )}
      {toast && <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13 }}>{toast}</div>}
    </div>
  );
}
