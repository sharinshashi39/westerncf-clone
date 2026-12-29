'use client';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';

/* Media Library picker: choose an existing image from storage, or upload
   new photo(s) — uploads are saved into the Media Library automatically
   and the chosen/uploaded image is applied immediately. */
export function MediaPicker({ open, onClose, onSelect }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const fileRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try { setFiles(await api.listMedia()); } catch { setFiles([]); }
    finally { setLoading(false); }
  };
  useEffect(() => { if (open) void (async () => { await load(); })(); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  const handleUpload = async (e) => {
    const list = e.target.files;
    if (!list?.length) return;
    setUploading(true);
    try {
      let firstUrl = '';
      if (list.length === 1) {
        const r = await api.uploadMedia(list[0]);
        firstUrl = r.url;
      } else {
        const r = await api.uploadMediaBulk(list);
        firstUrl = r.files?.[0]?.url || '';
      }
      await load();
      if (firstUrl) { onSelect(firstUrl); onClose(); }
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  const images = files.filter((f) =>
    /\.(jpg|jpeg|png|gif|webp|svg|avif|ico)$/i.test(f.name) &&
    (tab === 'all' || f.source === tab) &&
    (!q || f.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} className="adm-card"
        style={{ width: 860, maxWidth: '96vw', maxHeight: '92vh', display: 'flex', flexDirection: 'column', padding: 20, background: 'var(--adm-surface)', color: 'var(--adm-text)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 17 }}>Choose image from Media Library</strong>
          <div style={{ display: 'flex', gap: 8 }}>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleUpload} style={{ display: 'none' }} />
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
              style={{ color: '#E82030', borderColor: '#E82030' }}>
              {uploading ? 'Uploading…' : '⬆ Upload your photo'}
            </button>
            <button type="button" onClick={onClose}>Close</button>
          </div>
        </div>
        <p className="adm-muted" style={{ fontSize: 12.5, margin: '6px 0 12px' }}>
          Click an image to use it. Uploaded photos are saved to the Media Library automatically.
        </p>
        <div className="adm-tabs" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
          {[['all', 'All images'], ['site', 'Used on website'], ['upload', 'Uploaded']].map(([key, label]) => (
            <button key={key} type="button" className={`adm-tab${tab === key ? ' on' : ''}`} onClick={() => setTab(key)}>{label}</button>
          ))}
          <input className="adm-input" placeholder="Search images…" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 240, marginLeft: 8 }} />
        </div>
        <div style={{ overflowY: 'auto' }}>
          {loading ? <div>Loading media…</div> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
              {images.map((f) => (
                <button key={f.id} type="button" title={f.name}
                  onClick={() => { onSelect(f.url); onClose(); }}
                  style={{ padding: 0, overflow: 'hidden', textAlign: 'left', display: 'block', width: '100%' }}>
                  <span style={{ display: 'flex', height: 96, alignItems: 'center', justifyContent: 'center', background: 'var(--adm-surface-2)', overflow: 'hidden' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.url} alt={f.name} loading="lazy" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  </span>
                  <span style={{ display: 'block', padding: '6px 8px', fontSize: 11, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
                </button>
              ))}
              {images.length === 0 && <p className="adm-muted">No images found. Upload your photo above.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* Image field: preview (click to choose), URL input, Choose / Upload buttons. */
export function ImageField({ value, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  const src = value ? (value.startsWith('http') || value.startsWith('/') ? value : '/' + value) : '';
  return (
    <div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <button type="button" onClick={() => setOpen(true)} title="Click to choose from Media Library or upload"
          style={{ width: 96, height: 72, padding: 0, overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--adm-surface-2)' }}>
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          ) : <span className="adm-muted" style={{ fontSize: 11 }}>No image<br />click to choose</span>}
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <input className="adm-input" value={value || ''} onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder || 'Image URL — or click the picture'} />
          <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
            <button type="button" onClick={() => setOpen(true)}>Choose from Media</button>
            {value && <button type="button" onClick={() => onChange('')}>Remove</button>}
          </div>
        </div>
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} onSelect={(url) => onChange(url)} />
    </div>
  );
}
