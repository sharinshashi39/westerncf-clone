'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

const STATUSES = ['new', 'contacted', 'counseling', 'applied', 'enrolled', 'lost', 'spam'];
const FORMS = ['country-inquiry', 'student-inquiry', 'contact', 'apply-now', 'b2b-partnership', 'newsletter', 'booking', 'general'];

export default function SubmissionsPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [formType, setFormType] = useState('');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [checked, setChecked] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (status) params.status = status;
      if (formType) params.formType = formType;
      if (q) params.q = q;
      const [d, s] = await Promise.all([api.listSubmissions(params), api.submissionStats()]);
      setItems(d.items || []); setTotal(d.total || 0); setStats(s);
    } catch (e) { alert('Load failed: ' + e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { void (async () => { await load(); })(); }, [status, formType]); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = async (id, body) => {
    const updated = await api.updateSubmission(id, body);
    setItems((xs) => xs.map((x) => (x._id === id ? updated : x)));
    if (selected?._id === id) setSelected(updated);
    api.submissionStats().then(setStats).catch(() => {});
  };

  const bulk = async (action, extra = {}) => {
    if (!checked.size) return;
    if (action === 'delete' && !confirm(`Delete ${checked.size} submissions?`)) return;
    await api.bulkSubmissions({ ids: [...checked], action, ...extra });
    setChecked(new Set()); await load();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h1 style={{ fontSize: 24, margin: 0 }}>Submissions</h1>
        <a className="adm-btn" href="/api/submissions/export.csv">Export CSV</a>
      </div>
      <p className="adm-muted" style={{ fontSize: 13 }}>
        Every form on the website lands here. {stats ? `${stats.total} total · ${stats.unread} new` : ''}
      </p>
      <div className="adm-tabs" style={{ margin: '12px 0', flexWrap: 'wrap' }}>
        <button type="button" className={`adm-tab${!status ? ' on' : ''}`} onClick={() => setStatus('')}>All</button>
        {STATUSES.map((s) => (
          <button key={s} type="button" className={`adm-tab${status === s ? ' on' : ''}`} onClick={() => setStatus(s)}>
            {s}{stats?.byStatus?.[s] ? ` (${stats.byStatus[s]})` : ''}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <select className="adm-input" style={{ maxWidth: 220 }} value={formType} onChange={(e) => setFormType(e.target.value)}>
          <option value="">All forms</option>
          {FORMS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <input className="adm-input" style={{ maxWidth: 280 }} placeholder="Search name, phone, email…" value={q}
          onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        <button onClick={load}>Search</button>
        {checked.size > 0 && (
          <>
            <button onClick={() => bulk('status', { status: 'contacted' })}>Mark contacted ({checked.size})</button>
            <button onClick={() => bulk('status', { status: 'spam' })}>Mark spam</button>
            <button onClick={() => bulk('delete')} style={{ color: '#E82030', borderColor: '#E82030' }}>Delete</button>
          </>
        )}
      </div>
      {loading ? <div>Loading…</div> : (
        <div className="adm-card" style={{ overflowX: 'auto' }}>
          <table className="adm-table">
            <thead><tr><th></th><th>LEAD</th><th>FORM</th><th className="col-hide-md">SOURCE</th><th>STATUS</th><th className="col-hide-md">RECEIVED</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {items.map((s) => (
                <tr key={s._id}>
                  <td><input type="checkbox" checked={checked.has(s._id)} onChange={(e) => {
                    const next = new Set(checked);
                    if (e.target.checked) next.add(s._id); else next.delete(s._id);
                    setChecked(next);
                  }} /></td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{s.name || '(no name)'}</div>
                    <div className="adm-faint" style={{ fontSize: 11.5 }}>{[s.phone, s.email].filter(Boolean).join(' · ')}</div>
                  </td>
                  <td>{s.formType}</td>
                  <td className="col-hide-md">{s.sourcePage}</td>
                  <td><span className={`adm-pill${s.status === 'new' ? ' red' : ''}`}>{s.status}</span></td>
                  <td className="col-hide-md">{s.createdAt ? new Date(s.createdAt).toLocaleString() : ''}</td>
                  <td>
                    <button onClick={() => setSelected(s)}>Open</button>
                    {s.phone && <a className="adm-btn" href={`https://wa.me/${s.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp</a>}
                  </td>
                </tr>
              ))}
              {items.length === 0 && <tr><td colSpan={7} className="adm-muted">No submissions yet. Website forms will appear here.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <p className="adm-muted" style={{ fontSize: 12 }}>{total} shown</p>

      {selected && (
        <div onClick={() => setSelected(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 440, maxWidth: '94vw', height: '100%', overflowY: 'auto', background: 'var(--adm-surface)', padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 19 }}>{selected.name || 'Lead'}</h2>
              <button onClick={() => setSelected(null)}>Close</button>
            </div>
            <p className="adm-muted" style={{ fontSize: 12.5 }}>{selected.formType} · {selected.sourcePage} · {new Date(selected.createdAt).toLocaleString()}</p>
            <table className="adm-table"><tbody>
              {Object.entries(selected.fields || {}).map(([k, v]) => (
                <tr key={k}><td style={{ fontWeight: 700, width: 140 }}>{k}</td><td>{Array.isArray(v) ? v.join(', ') : String(v)}</td></tr>
              ))}
            </tbody></table>
            <h3 style={{ fontSize: 14 }}>Pipeline</h3>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {STATUSES.map((s) => (
                <button key={s} onClick={() => patch(selected._id, { status: s })}
                  style={selected.status === s ? { color: '#E82030', borderColor: '#E82030' } : undefined}>{s}</button>
              ))}
            </div>
            <h3 style={{ fontSize: 14 }}>Assign counselor</h3>
            <input className="adm-input" defaultValue={selected.assignedTo || ''} placeholder="counselor email / name"
              onBlur={(e) => patch(selected._id, { assignedTo: e.target.value })} />
            <h3 style={{ fontSize: 14 }}>Notes</h3>
            {(selected.notes || []).map((n, i) => (
              <div key={i} className="adm-card" style={{ padding: 10, marginBottom: 8, fontSize: 13 }}>
                {n.text}<div className="adm-faint" style={{ fontSize: 11 }}>{n.by} · {new Date(n.at).toLocaleString()}</div>
              </div>
            ))}
            <textarea className="adm-input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add internal note…" />
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button onClick={async () => { if (note.trim()) { await patch(selected._id, { note }); setNote(''); } }}>Add note</button>
              <button style={{ color: '#E82030', borderColor: '#E82030' }}
                onClick={async () => { if (confirm('Delete this submission?')) { await api.deleteSubmission(selected._id); setSelected(null); await load(); } }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
