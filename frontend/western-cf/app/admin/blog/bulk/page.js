'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../../../lib/api';

const btn = { padding: '7px 12px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 5, cursor: 'pointer', fontSize: 12, color: '#374151' };
const red = { padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 600 };
const copyBtn = { padding: '3px 9px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 4, cursor: 'pointer', fontSize: 11, color: '#374151' };

const SAMPLE = JSON.stringify([{
  title: 'Sample Post Title',
  sub_title: '',
  description: '<p>Full post body in HTML.</p>',
  summary: 'Short lead paragraph.',
  category_id: '<category_id>',
  writer_id: '<writer_id>',
  image_url: '/uploads/sample.jpg',
  image_caption: 'Image caption',
  youtube_video_id: '',
  post_type: 0,
  views: 0,
  status: 0,
  pinned_post: 0,
  featured_post: 0,
}], null, 2);

function LookupPanel({ title, subtitle, items, labelFn, idFn, searchPlaceholder }) {
  const [q, setQ] = useState('');
  const shown = (items || []).filter((it) => String(labelFn(it)).toLowerCase().includes(q.trim().toLowerCase()));
  const copy = (text) => navigator.clipboard?.writeText(String(text));
  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: 14, border: '1px solid #e5e7eb' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <strong style={{ fontSize: 14 }}>{title}</strong>
        <span style={{ fontSize: 11, color: '#9ca3af' }}>{items?.length || 0}</span>
      </div>
      <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 8 }}>{subtitle}</div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} style={{ width: '100%', padding: 6, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 12, marginBottom: 8, boxSizing: 'border-box' }} />
      <div style={{ maxHeight: 260, overflowY: 'auto' }}>
        {shown.map((it, i) => (
          <div key={idFn(it) || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderTop: '1px solid #f3f4f6', fontSize: 12 }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{labelFn(it)} <code style={{ fontSize: 10, color: '#9ca3af' }}>{idFn(it)}</code></span>
            <button onClick={() => copy(idFn(it))} style={copyBtn}>Copy</button>
          </div>
        ))}
        {shown.length === 0 && <div style={{ fontSize: 11, color: '#9ca3af' }}>No entries</div>}
      </div>
    </div>
  );
}

export default function BulkUploadPage() {
  const [meta, setMeta] = useState({ categories: [], writers: [], media: [] });
  const [json, setJson] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => { api.blogMeta().then(setMeta).catch((e) => setError(e.message)); }, []);
  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 2500); };

  const parsePosts = () => {
    if (!json.trim()) throw new Error('Paste a JSON array first');
    if (new Blob([json]).size > 2 * 1024 * 1024) throw new Error('Maximum 2 MB');
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) throw new Error('JSON must be an array of posts');
    if (parsed.length > 50) throw new Error('Maximum 50 posts per batch');
    return parsed;
  };

  const handleValidate = async () => {
    setError(''); setResult(null);
    try {
      const posts = parsePosts();
      setBusy(true);
      setResult(await api.validateBulkPosts(posts));
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const handleImport = async () => {
    if (!result?.valid?.length) return;
    if (!confirm(`Import ${result.valid.length} post(s)? ${result.duplicates} duplicate(s) will be skipped.`)) return;
    setError('');
    try {
      const posts = parsePosts();
      setBusy(true);
      const res = await api.importBulkPosts(posts);
      showToast(`Imported ${res.created} post(s), skipped ${res.duplicates} duplicate(s)`);
      setResult(null); setJson('');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const copy = (text) => navigator.clipboard?.writeText(String(text));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, margin: 0 }}>Bulk Post Upload</h1>
        <Link href="/admin/blog" style={btn}>← Back to Blog</Link>
      </div>

      <div style={{ background: '#fff', borderRadius: 8, padding: 18, border: '1px solid #e5e7eb', marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Prepare your posts</div>
        <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 12 }}>Paste your JSON, then review each post before importing.</div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', fontSize: 11 }}>
          <span style={btn}>50 posts per batch</span>
          <span style={btn}>Maximum 2 MB</span>
          <span style={btn}>Draft by default</span>
          <button onClick={() => { setJson(SAMPLE); setResult(null); setError(''); }} style={btn}>View sample</button>
          {json && <button onClick={() => copy(json)} style={btn}>Copy JSON</button>}
        </div>
        <textarea value={json} onChange={(e) => { setJson(e.target.value); setResult(null); }} rows={12} placeholder="Paste your JSON array here…" style={{ width: '100%', padding: 10, border: '1px solid #d1d5db', borderRadius: 5, fontFamily: 'monospace', fontSize: 12, boxSizing: 'border-box' }} />
        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 8 }}>
          Required per post: <code>title, description, category_id, writer_id, image_url, image_caption</code>.
          Preview does not create posts. Set <code>status: 1</code> only when you want to publish.
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={handleValidate} disabled={busy} style={btn}>{busy ? 'Working…' : 'Validate & Preview →'}</button>
          {result?.valid?.length > 0 && <button onClick={handleImport} disabled={busy} style={red}>Import {result.valid.length} post(s)</button>}
        </div>
        {error && <div style={{ marginTop: 10, padding: 10, background: '#FCEAEC', color: '#E82030', borderRadius: 5, fontSize: 12 }}>{error}</div>}
        {result && (
          <div style={{ marginTop: 14, padding: 12, background: '#f9fafb', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12 }}>
            <strong>Validation result:</strong> {result.valid.length} valid · {result.duplicates} duplicate(s) skipped · {result.errors.length} error(s)
            {result.errors.map((e, i) => <div key={i} style={{ color: '#E82030', marginTop: 4 }}>{e}</div>)}
            {result.valid.map((p, i) => <div key={i} style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid #e5e7eb' }}><strong>{p.title}</strong> — {p.status === 1 ? 'Publish' : 'Draft'} · {p.category_id}</div>)}
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        <LookupPanel title="Category IDs" subtitle="Use the ID as category_id in your JSON." items={meta.categories} labelFn={(c) => c.name} idFn={(c) => c.id} searchPlaceholder="Search categories…" />
        <LookupPanel title="Writer IDs" subtitle="Use the ID as writer_id in your JSON." items={meta.writers} labelFn={(w) => w.name} idFn={(w) => w.id} searchPlaceholder="Search writers…" />
        <LookupPanel title="Image URLs" subtitle="Copy a full URL for image_url." items={meta.media} labelFn={(m) => m.name} idFn={(m) => m.url} searchPlaceholder="Search images by name…" />
      </div>

      {toast && <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13 }}>{toast}</div>}
    </div>
  );
}
