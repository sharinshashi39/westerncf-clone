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
    <div style={{ maxWidth: 560 }}>
      <h1 style={{ fontSize: 24, margin: '0 0 4px', letterSpacing: '-0.02em' }}>My Profile</h1>
      <p className="adm-muted" style={{ margin: '0 0 18px', fontSize: 13 }}>Your account, appearance and security — only yours, nobody else&apos;s.</p>
      <div className="adm-card" style={{ padding: 18, marginBottom: 16, display: 'flex', gap: 14, alignItems: 'center' }}>
        <span style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--adm-brand)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, flexShrink: 0 }}>
          {String(user?.name || 'A').charAt(0).toUpperCase()}
        </span>
        <span style={{ minWidth: 0 }}>
          <strong style={{ display: 'block', fontSize: 16 }}>{user?.name || 'Admin'}</strong>
          <span className="adm-muted" style={{ display: 'block', fontSize: 13 }}>{user?.email}</span>
          <span className="adm-pill red" style={{ marginTop: 6, display: 'inline-block' }}>{user?.role}</span>
        </span>
      </div>
      <div style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', padding: 20, borderRadius: 12, marginBottom: 16 }}>
        <form onSubmit={handleSaveProfile}>
          {err && <div style={{ background: 'var(--adm-brand-soft)', color: 'var(--adm-brand)', padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13 }}>{err}</div>}
          {msg && <div style={{ background: 'var(--adm-green-bg)', color: 'var(--adm-green)', padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13 }}>{msg}</div>}
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} type="text" required className="adm-input" style={{ marginTop: 5 }} />
          </label>
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="adm-input" style={{ marginTop: 5 }} />
          </label>
          <button type="submit" disabled={saving} style={{ padding: '8px 16px', background: 'var(--adm-brand)', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit' }}>
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </div>
      <div style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', padding: 20, borderRadius: 12, marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12, color: 'var(--adm-text)' }}>Change Password</h2>
        {pwErr && <div style={{ background: 'var(--adm-brand-soft)', color: 'var(--adm-brand)', padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13 }}>{pwErr}</div>}
        {pwMsg && <div style={{ background: 'var(--adm-green-bg)', color: 'var(--adm-green)', padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13 }}>{pwMsg}</div>}
        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Current Password</span>
            <input value={current} onChange={(e) => setCurrent(e.target.value)} type="password" required className="adm-input" style={{ marginTop: 5 }} />
          </label>
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>New Password</span>
            <input value={next} onChange={(e) => setNext(e.target.value)} type="password" required className="adm-input" style={{ marginTop: 5 }} />
          </label>
          <label style={{ display: 'block', marginBottom: 16 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Confirm New Password</span>
            <input value={confirm} onChange={(e) => setConfirm(e.target.value)} type="password" required className="adm-input" style={{ marginTop: 5 }} />
          </label>
          <button type="submit" disabled={savingPw} style={{ padding: '8px 16px', background: 'var(--adm-brand)', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit' }}>
            {savingPw ? 'Saving…' : 'Change Password'}
          </button>
        </form>
      </div>
      <div className="adm-card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 16, margin: '0 0 6px' }}>Appearance</h2>
        <p className="adm-muted" style={{ fontSize: 13, margin: '0 0 12px' }}>
          Light is the default for everyone. Use the ☀ Light / 🌙 Dark toggle in the top bar — your choice is remembered on this browser.
        </p>
        <h2 style={{ fontSize: 16, margin: '18px 0 6px' }}>Security</h2>
        <p className="adm-muted" style={{ fontSize: 13, margin: 0 }}>
          Sessions use a secure httpOnly cookie. Change your password above if you suspect it was shared.
          Two-factor authentication and session history are planned for the production phase.
        </p>
      </div>
    </div>
  );
}
