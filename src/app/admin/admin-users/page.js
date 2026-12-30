'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'editor' });
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.request ? await api.request('/api/admin-users') : await fetch('http://localhost:4000/api/admin-users', { credentials: 'include' }).then((r) => r.json());
      setUsers(data);
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void (async () => { await load(); })(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('http://localhost:4000/api/admin-users', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await res.text());
      setForm({ name: '', email: '', password: '', role: 'editor' });
      await load();
    } catch (e) {
      alert('Create failed: ' + e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this admin user?')) return;
    try {
      await fetch(`http://localhost:4000/api/admin-users/${id}`, { method: 'DELETE', credentials: 'include' });
      await load();
    } catch (e) {
      alert('Delete failed: ' + e.message);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, color: 'var(--adm-text)', marginBottom: 16 }}>Admin Users</h1>
      <div style={{ background: 'var(--adm-surface)', padding: 20, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 24 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12, color: 'var(--adm-text)' }}>Add New User</h2>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: 8, alignItems: 'end' }}>
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required style={{ padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
          <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" required style={{ padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
          <input placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" required style={{ padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={{ padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 4 }}>
            <option value="editor">Editor</option>
            <option value="super-admin">Super Admin</option>
          </select>
          <button type="submit" disabled={creating} style={{ padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
            {creating ? 'Creating…' : 'Create'}
          </button>
        </form>
      </div>
      {loading ? <div>Loading…</div> : (
        <div style={{ background: 'var(--adm-surface)', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f9fafb', borderBottom: '1px solid var(--adm-border)' }}>
                <th style={{ padding: 10, textAlign: 'left' }}>Name</th>
                <th style={{ padding: 10, textAlign: 'left' }}>Email</th>
                <th style={{ padding: 10, textAlign: 'left' }}>Role</th>
                <th style={{ padding: 10, textAlign: 'left' }}>Created</th>
                <th style={{ padding: 10, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: 10 }}>{u.name}</td>
                  <td style={{ padding: 10 }}>{u.email}</td>
                  <td style={{ padding: 10 }}>{u.role}</td>
                  <td style={{ padding: 10, fontSize: 11, color: 'var(--adm-muted)' }}>{u.createdAt ? new Date(u.createdAt).toLocaleString() : '—'}</td>
                  <td style={{ padding: 10, textAlign: 'center' }}>
                    <button onClick={() => handleDelete(u.id)} style={{ fontSize: 12, background: 'none', border: 'none', color: '#E82030', cursor: 'pointer' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
