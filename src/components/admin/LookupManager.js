'use client';
import { useEffect, useState } from 'react';

const btn = { padding: '7px 12px', background: 'var(--adm-surface)', border: '1px solid var(--adm-input-border)', borderRadius: 5, cursor: 'pointer', fontSize: 12, color: 'var(--adm-text)' };
const red = { padding: '7px 14px', background: '#E82030', color: '#fff', border: 0, borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 600 };
const input = { width: '100%', padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 5, fontSize: 13, boxSizing: 'border-box' };

export default function LookupManager({ title, itemLabel, listFn, saveFn, deleteFn, extraFields = [] }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const load = async () => {
    try { setItems(await listFn()); } catch (e) { alert('Load failed: ' + e.message); }
  };
  useEffect(() => { const id = setTimeout(() => { void load(); }, 0); return () => clearTimeout(id); }, []);

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 2200); };
  const startNew = () => { setEditing('new'); setForm({}); };
  const startEdit = (it) => { setEditing(it.id); setForm({ ...it }); };

  const handleSave = async () => {
    if (!String(form.name || '').trim()) { alert(`${itemLabel} name is required`); return; }
    setSaving(true);
    try {
      await saveFn(editing === 'new' ? null : editing, form);
      await load();
      setEditing(null);
      setForm({});
      showToast('Saved');
    } catch (e) { alert('Save failed: ' + e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (it) => {
    if (!confirm(`Delete "${it.name}"?`)) return;
    try { await deleteFn(it.id); await load(); showToast('Deleted'); }
    catch (e) { alert('Delete failed: ' + e.message); }
  };

  const shown = items.filter((it) => String(it.name || '').toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, margin: 0, color: 'var(--adm-text)' }}>{title}</h1>
        <button onClick={startNew} style={red}>+ New {itemLabel}</button>
      </div>
      <div style={{ background: 'var(--adm-surface)', borderRadius: 8, padding: 16, border: '1px solid var(--adm-border)' }}>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${title.toLowerCase()}…`} style={{ ...input, maxWidth: 320, marginBottom: 14 }} />
        {shown.length === 0 && <p style={{ fontSize: 13, color: 'var(--adm-muted)' }}>No {title.toLowerCase()} yet.</p>}
        {shown.map((it) => (
          <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: '1px solid #f3f4f6' }}>
            <div>
              <strong style={{ fontSize: 13, color: 'var(--adm-text)' }}>{it.name}</strong>
              {it.slug && <span style={{ marginLeft: 8, fontSize: 11, color: '#9ca3af' }}>/{it.slug}</span>}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => startEdit(it)} style={btn}>Edit</button>
              <button onClick={() => handleDelete(it)} style={{ ...btn, color: '#E82030', borderColor: '#E82030' }}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div onClick={() => setEditing(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: 'var(--adm-surface)', borderRadius: 8, padding: 20, width: 420 }}>
            <h2 style={{ fontSize: 16, margin: '0 0 14px' }}>{editing === 'new' ? 'New' : 'Edit'} {itemLabel}</h2>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 12 }}>
              Name
              <input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ ...input, marginTop: 5 }} />
            </label>
            {extraFields.map((f) => (
              <label key={f.key} style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 12 }}>
                {f.label}
                <input value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} style={{ ...input, marginTop: 5 }} />
              </label>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button onClick={() => setEditing(null)} style={btn}>Cancel</button>
              <button onClick={handleSave} disabled={saving} style={red}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
      {toast && <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13 }}>{toast}</div>}
    </div>
  );
}
