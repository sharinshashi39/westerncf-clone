'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

const BLUE = '#2563EB';
const border = '1px solid #e5e7eb';
const badge = { padding: '5px 10px', background: '#EFF6FF', color: '#1D4ED8', borderRadius: 5, fontSize: 11, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 };
const btn = { padding: '6px 12px', background: 'var(--adm-surface)', border: '1px solid var(--adm-input-border)', borderRadius: 5, cursor: 'pointer', fontSize: 12, color: 'var(--adm-text)' };
const blueBtn = { padding: '8px 16px', background: BLUE, color: '#fff', border: 0, borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 600 };
const copyBtn = { padding: '4px 10px', background: BLUE, color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontSize: 11, fontWeight: 600 };

const SAMPLE = JSON.stringify([{
  title: 'Sample Post Title',
  sub_title: '',
  description: '<p>Full post body in HTML.</p>',
  summary: 'Short lead paragraph (up to 5000 characters).',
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

const FIELD_GUIDE = [
  ['Post type', '0 = General, 1 = Photo, 2 = Video'],
  ['Status', '0 = Draft, 1 = Publish, 2 = Pending Approval'],
  ['Selection fields', 'category_id, writer_id'],
  ['Youtube video_id', 'Typical 11-character ID, no full URL'],
  ['Summary', 'Plain text up to 5,000 characters'],
  ['Image', 'image_url must be a full URL from the Image Gallery / Media Library'],
];

function LookupPanel({ title, subtitle, items, labelFn, idFn, searchPlaceholder }) {
  const [q, setQ] = useState('');
  const copy = (text) => navigator.clipboard?.writeText(String(text));
  const shown = (items || []).filter((it) => String(labelFn(it)).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div style={{ background: 'var(--adm-surface)', borderRadius: 8, padding: 14, border }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <strong style={{ fontSize: 13, color: 'var(--adm-text)' }}>{title}</strong>
        <button onClick={() => copy((items || []).map(idFn).join('\n'))} style={copyBtn}>Copy all</button>
      </div>
      <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginBottom: 8 }}>{subtitle}</div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} style={{ flex: 1, padding: '6px 9px', border: '1px solid var(--adm-input-border)', borderRadius: 4, fontSize: 12 }} />
        <button onClick={() => setQ('')} style={btn}>Clear</button>
      </div>
      <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 6 }}>{shown.length} entries</div>
      <div style={{ maxHeight: 220, overflowY: 'auto' }}>
        {shown.map((it, i) => (
          <div key={idFn(it) || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderTop: '1px solid #f3f4f6', fontSize: 12 }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 8 }}>
              {labelFn(it)} <code style={{ fontSize: 10, color: '#9ca3af' }}>{idFn(it)}</code>
            </span>
            <button onClick={() => copy(idFn(it))} style={copyBtn}>Copy</button>
          </div>
        ))}
        {shown.length === 0 && <div style={{ fontSize: 11, color: '#9ca3af', padding: '8px 0' }}>No matching entries</div>}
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
  const [step, setStep] = useState(1);

  useEffect(() => { const id = setTimeout(() => { api.blogMeta().then(setMeta).catch((e) => setError(e.message)); }, 0); return () => clearTimeout(id); }, []);
  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 2500); };
  const copy = (text) => navigator.clipboard?.writeText(String(text));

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
      const res = await api.validateBulkPosts(posts);
      setResult(res);
      setStep(2);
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
      setResult(null); setJson(''); setStep(1);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', padding: '18px 22px 36px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, fontSize: 12, color: 'var(--adm-muted)' }}>
        <span><Link href="/admin" style={{ color: 'var(--adm-muted)', textDecoration: 'none' }}>Home</Link> / Bulk Post Upload</span>
        <Link href="/admin/blog" style={{ color: BLUE, textDecoration: 'none' }}>← Back to Blog</Link>
      </div>

      {/* STEP CARD */}
      <div style={{ background: 'var(--adm-surface)', borderRadius: 8, border, padding: 18, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.6, color: 'var(--adm-muted)', marginBottom: 4 }}>STEP {step} OF 2</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--adm-text)' }}>Prepare your posts</div>
            <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 2 }}>Paste your JSON, then review each post before importing.</div>
          </div>
          <a href="#sample-reference" style={{ ...btn, textDecoration: 'none' }}>View sample ↓</a>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
          <span style={badge}>50 posts per batch</span>
          <span style={badge}>Maximum 2 MB</span>
          <span style={badge}>Draft by default</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <strong style={{ fontSize: 12, color: 'var(--adm-text)' }}>Post JSON</strong>
          <span style={{ fontSize: 11, color: 'var(--adm-muted)' }}>JSON array · [ ]</span>
        </div>
        <textarea
          value={json}
          onChange={(e) => { setJson(e.target.value); setResult(null); setStep(1); }}
          rows={11}
          placeholder="Paste your JSON array here..."
          style={{ width: '100%', padding: 10, border: '1px solid var(--adm-input-border)', borderRadius: 5, fontSize: 12, fontFamily: 'monospace', boxSizing: 'border-box' }}
        />

        <div style={{ marginTop: 10, padding: '9px 12px', background: '#EFF6FF', borderRadius: 5, fontSize: 12, color: '#1E3A8A' }}>
          Required per post: <code>title, description, category_id, writer_id, image_url</code> and <code>image_caption</code>.
        </div>

        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, padding: '9px 12px', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 5, fontSize: 12, color: '#92400E' }}>
            Preview does not create posts. Set <code>status: 1</code> only when you want to publish.
          </div>
          <button onClick={handleValidate} disabled={busy} style={blueBtn}>{busy ? 'Working…' : 'Validate & Preview →'}</button>
        </div>

        {error && <div style={{ marginTop: 10, padding: 10, background: '#FCEAEC', color: '#E82030', borderRadius: 5, fontSize: 12 }}>{error}</div>}

        {result && (
          <div style={{ marginTop: 14, padding: 14, background: '#f9fafb', borderRadius: 6, border }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
              Preview: {result.valid.length} valid · {result.duplicates} duplicate(s) skipped · {result.errors.length} error(s)
            </div>
            {result.errors.map((e, i) => <div key={i} style={{ color: '#E82030', fontSize: 12, marginTop: 4 }}>{e}</div>)}
            {result.valid.map((p, i) => (
              <div key={i} style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid var(--adm-border)', fontSize: 12 }}>
                <strong>{p.title}</strong> — {p.status === 1 ? 'Publish' : 'Draft'} · {p.category_id}
              </div>
            ))}
            {result.valid.length > 0 && (
              <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={handleImport} disabled={busy} style={blueBtn}>Import {result.valid.length} post(s)</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* JSON SAMPLE & REFERENCE */}
      <div id="sample-reference" style={{ background: 'var(--adm-surface)', borderRadius: 8, border, padding: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--adm-text)', marginBottom: 12 }}>JSON sample &amp; reference</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
          <div style={{ border, borderRadius: 6, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 12 }}>Sample JSON</strong>
              <button onClick={() => copy(SAMPLE)} style={copyBtn}>Copy</button>
            </div>
            <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginBottom: 8 }}>Replace the example values with your post details.</div>
            <pre style={{ margin: 0, padding: 10, background: '#F8FAFC', borderRadius: 5, fontSize: 10, lineHeight: 1.5, overflowX: 'auto', maxHeight: 300 }}>{SAMPLE}</pre>
          </div>
          <div style={{ border, borderRadius: 6, padding: 12 }}>
            <strong style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>Field guide</strong>
            <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginBottom: 8 }}>An overview of types and useful defaults.</div>
            {FIELD_GUIDE.map(([k, v]) => (
              <div key={k} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--adm-text)' }}>{k}</div>
                <div style={{ fontSize: 11, color: '#4b5563' }}>{v}</div>
              </div>
            ))}
            <div style={{ marginTop: 10, padding: 8, background: '#EFF6FF', borderRadius: 5, fontSize: 11, color: '#1E3A8A' }}>
              Untouched raw HTML is not automatically imported. It is trimmed.
            </div>
          </div>
        </div>
      </div>

      {/* LOOKUP PANELS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        <LookupPanel title="Category IDs" subtitle="Use the ID as category_id in your JSON." items={meta.categories} labelFn={(c) => c.name} idFn={(c) => c.id} searchPlaceholder="Search categories…" />
        <LookupPanel title="Writer IDs" subtitle="Use the ID as writer_id in your JSON." items={meta.writers} labelFn={(w) => w.name} idFn={(w) => w.id} searchPlaceholder="Search writers…" />
        <LookupPanel title="Image URLs" subtitle="Copy a full URL for image_url." items={meta.media} labelFn={(m) => m.name} idFn={(m) => m.url} searchPlaceholder="Search images by name…" />
      </div>

      <div style={{ marginTop: 20, textAlign: 'center', fontSize: 11, color: '#9ca3af' }}>Copyright © 2026 Western Consulting Firm. All rights reserved.</div>

      {toast && <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13 }}>{toast}</div>}
    </div>
  );
}
