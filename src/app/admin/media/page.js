'use client';
import { useEffect, useMemo, useState, useRef } from 'react';
import { api } from '@/lib/api';

export default function MediaPage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const fileRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try { setFiles(await api.listMedia()); }
    catch (e) { alert('Load failed: ' + e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { void (async () => { await load(); })(); }, []);

  const handleUpload = async (e) => {
    const list = e.target.files;
    if (!list?.length) return;
    setUploading(true);
    try {
      if (list.length === 1) await api.uploadMedia(list[0]);
      else await api.uploadMediaBulk(list);
      await load();
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  const handleDelete = async (f) => {
    if (!confirm(`Delete uploaded file ${f.name}?`)) return;
    try { await api.deleteMedia(f.id); await load(); }
    catch (e) { alert('Delete failed: ' + e.message); }
  };

  const counts = useMemo(() => ({
    all: files.length,
    site: files.filter((f) => f.source === 'site').length,
    upload: files.filter((f) => f.source === 'upload').length,
  }), [files]);

  const shown = files.filter((f) =>
    (tab === 'all' || f.source === tab) &&
    (!q || f.name.toLowerCase().includes(q.toLowerCase()) || f.url.toLowerCase().includes(q.toLowerCase())));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 10 }}>
        <h1 style={{ fontSize: 24, margin: 0 }}>Media Library</h1>
        <div>
          <input ref={fileRef} type="file" multiple onChange={handleUpload} style={{ display: 'none' }} />
          <button onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? 'Uploading…' : 'Upload files (single or bulk)'}
          </button>
        </div>
      </div>
      <p className="adm-muted" style={{ fontSize: 13, margin: '0 0 14px' }}>
        Every picture used on the website, plus your uploads. Site images show where they are used.
      </p>
      <div className="adm-tabs" style={{ marginBottom: 14 }}>
        {[['all', `All (${counts.all})`], ['site', `Used on website (${counts.site})`], ['upload', `Uploaded (${counts.upload})`]].map(([key, label]) => (
          <button key={key} type="button" className={`adm-tab${tab === key ? ' on' : ''}`} onClick={() => setTab(key)}>{label}</button>
        ))}
        <input className="adm-input" placeholder="Search media…" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 260, marginLeft: 8 }} />
      </div>
      {loading ? <div>Loading…</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 12 }}>
          {shown.map((f) => (
            <div key={f.id} className="adm-card" style={{ overflow: 'hidden' }}>
              <div style={{ height: 120, background: 'var(--adm-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {/\.(jpg|jpeg|png|gif|webp|svg|avif|ico)$/i.test(f.name) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={f.url} alt={f.name} loading="lazy" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                ) : (
                  <span className="adm-muted" style={{ fontSize: 12 }}>{f.name.split('.').pop().toUpperCase()}</span>
                )}
              </div>
              <div style={{ padding: 9, fontSize: 11.5 }}>
                <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={f.name}>{f.name}</div>
                <div className="adm-muted" style={{ marginTop: 3 }}>
                  {f.source === 'site'
                    ? <>Used on {f.usedCount} page{f.usedCount === 1 ? '' : 's'}{f.external ? ' · external' : ''}</>
                    : <>{(f.size / 1024).toFixed(1)} KB · uploaded</>}
                </div>
                {f.source === 'site' && f.usedOn?.length > 0 && (
                  <div className="adm-faint" style={{ marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={f.usedOn.join(', ')}>
                    {f.usedOn.slice(0, 3).join(', ')}{f.usedCount > 3 ? '…' : ''}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <button onClick={() => { navigator.clipboard.writeText(f.url); alert('URL copied'); }}>Copy URL</button>
                  <a className="adm-btn" href={f.url} target="_blank" rel="noreferrer">Open</a>
                  {f.source === 'upload' && (
                    <button onClick={() => handleDelete(f)} style={{ color: '#E82030', borderColor: '#E82030' }}>Delete</button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {shown.length === 0 && <p className="adm-muted">No media found.</p>}
        </div>
      )}
    </div>
  );
}
