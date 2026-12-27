'use client';
import { useState } from 'react';
import { api } from '../../../lib/api';
import { useAuth } from '../AuthProvider';

export default function ProfilePage() {
  const { user } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    setSaving(true);
    try {
      await api.changePassword(current, next);
      setMsg('Password changed successfully.');
      setCurrent('');
      setNext('');
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 480 }}>
      <h1 style={{ fontSize: 24, color: '#111', marginBottom: 16 }}>My Profile</h1>
      <div style={{ background: '#fff', padding: 20, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: '#374151' }}><strong>Name:</strong> {user?.name}</div>
        <div style={{ fontSize: 13, color: '#374151', marginTop: 4 }}><strong>Email:</strong> {user?.email}</div>
        <div style={{ fontSize: 13, color: '#374151', marginTop: 4 }}><strong>Role:</strong> {user?.role}</div>
      </div>
      <div style={{ background: '#fff', padding: 20, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <h2 style={{ fontSize: 16, marginBottom: 12, color: '#111' }}>Change Password</h2>
        {err && <div style={{ background: '#FCEAEC', color: '#E82030', padding: 10, borderRadius: 4, marginBottom: 12, fontSize: 13 }}>{err}</div>}
        {msg && <div style={{ background: '#EAF7EE', color: '#1A8A2E', padding: 10, borderRadius: 4, marginBottom: 12, fontSize: 13 }}>{msg}</div>}
        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 12, color: '#374151' }}>Current Password</span>
            <input value={current} onChange={(e) => setCurrent(e.target.value)} type="password" required style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid #d1d5db', borderRadius: 4 }} />
          </label>
          <label style={{ display: 'block', marginBottom: 16 }}>
            <span style={{ fontSize: 12, color: '#374151' }}>New Password</span>
            <input value={next} onChange={(e) => setNext(e.target.value)} type="password" required style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid #d1d5db', borderRadius: 4 }} />
          </label>
          <button type="submit" disabled={saving} style={{ padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
            {saving ? 'Saving…' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
