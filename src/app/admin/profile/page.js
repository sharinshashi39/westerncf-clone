'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/components/admin/AuthProvider';

export default function ProfilePage() {
  const { user, updateMe } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    if (!name.trim()) return setErr('Name is required');
    if (!email.trim()) return setErr('Email is required');
    setSaving(true);
    try {
      await updateMe({ name: name.trim(), email: email.trim() });
      setMsg('Profile updated.');
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPwErr('');
    setPwMsg('');
    if (!current) return setPwErr('Current password is required');
    if (!next) return setPwErr('New password is required');
    if (next !== confirm) return setPwErr('New passwords do not match');
    setSavingPw(true);
    try {
      await api.changePassword(current, next);
      setPwMsg('Password changed successfully.');
      setCurrent('');
      setNext('');
      setConfirm('');
    } catch (e) {
      setPwErr(e.message);
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div style={{ maxWidth: 480 }}>
      <h1 style={{ fontSize: 24, color: 'var(--adm-text)', marginBottom: 16 }}>My Profile</h1>
      <div style={{ background: 'var(--adm-surface)', padding: 20, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16 }}>
        <form onSubmit={handleSaveProfile}>
          {err && <div style={{ background: '#FCEAEC', color: '#E82030', padding: 10, borderRadius: 4, marginBottom: 12, fontSize: 13 }}>{err}</div>}
          {msg && <div style={{ background: '#EAF7EE', color: '#1A8A2E', padding: 10, borderRadius: 4, marginBottom: 12, fontSize: 13 }}>{msg}</div>}
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} type="text" required style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
          </label>
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
          </label>
          <div style={{ fontSize: 13, color: 'var(--adm-text)', marginBottom: 12 }}><strong>Role:</strong> {user?.role}</div>
          <button type="submit" disabled={saving} style={{ padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </div>
      <div style={{ background: 'var(--adm-surface)', padding: 20, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <h2 style={{ fontSize: 16, marginBottom: 12, color: 'var(--adm-text)' }}>Change Password</h2>
        {pwErr && <div style={{ background: '#FCEAEC', color: '#E82030', padding: 10, borderRadius: 4, marginBottom: 12, fontSize: 13 }}>{pwErr}</div>}
        {pwMsg && <div style={{ background: '#EAF7EE', color: '#1A8A2E', padding: 10, borderRadius: 4, marginBottom: 12, fontSize: 13 }}>{pwMsg}</div>}
        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Current Password</span>
            <input value={current} onChange={(e) => setCurrent(e.target.value)} type="password" required style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
          </label>
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>New Password</span>
            <input value={next} onChange={(e) => setNext(e.target.value)} type="password" required style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
          </label>
          <label style={{ display: 'block', marginBottom: 16 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Confirm New Password</span>
            <input value={confirm} onChange={(e) => setConfirm(e.target.value)} type="password" required style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
          </label>
          <button type="submit" disabled={savingPw} style={{ padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
            {savingPw ? 'Saving…' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
