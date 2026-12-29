'use client';
import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api';

export default function MediaPage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.listMedia();
      setFiles(data);
    } catch (e) {
      alert('Load failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void (async () => { await load(); })(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await api.uploadMedia(file);
      await load();
    } catch (e) {
      alert('Upload failed: ' + e.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!confirm(`Delete ${id}?`)) return;
    try {
      await api.deleteMedia(id);
      await load();
    } catch (e) {
      alert('Delete failed: ' + e.message);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 24, color: 'var(--adm-text)', margin: 0 }}>Media Library</h1>
        <div>
          <input ref={fileRef} type="file" onChange={handleUpload} style={{ display: 'none' }} />
          <button onClick={() => fileRef.current?.click()} disabled={uploading} style={{ padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
            {uploading ? 'Uploading…' : 'Upload File'}
          </button>
        </div>
      </div>
      {loading ? <div>Loading…</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
          {files.map((f) => (
            <div key={f.id} style={{ background: 'var(--adm-surface)', borderRadius: 8, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <div style={{ height: 120, background: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(f.name) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={f.url} alt={f.name} style={{ maxWidth: '100%', maxHeight: '100%' }} />
                ) : (
                  <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>{f.name.split('.').pop().toUpperCase()}</span>
                )}
              </div>
              <div style={{ padding: 8, fontSize: 11 }}>
                <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</div>
                <div style={{ color: 'var(--adm-muted)', marginTop: 2 }}>{(f.size / 1024).toFixed(1)} KB</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                  <button onClick={() => { navigator.clipboard.writeText(f.url); alert('URL copied'); }} style={{ fontSize: 10, padding: '2px 6px', background: 'var(--adm-surface)', border: '1px solid var(--adm-input-border)', borderRadius: 3, cursor: 'pointer' }}>Copy URL</button>
                  <button onClick={() => handleDelete(f.id)} style={{ fontSize: 10, padding: '2px 6px', background: 'var(--adm-surface)', border: '1px solid #E82030', borderRadius: 3, cursor: 'pointer', color: '#E82030' }}>Delete</button>
                </div>
              </div>
            </div>
          ))}
          {files.length === 0 && <p style={{ color: 'var(--adm-muted)' }}>No files uploaded yet.</p>}
        </div>
      )}
    </div>
  );
}
