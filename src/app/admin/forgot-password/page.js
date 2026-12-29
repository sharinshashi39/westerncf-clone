'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    setSubmitting(true);
    try {
      const d = await api.forgotPassword(email);
      setMsg(d.message || 'If an account exists, a reset link has been sent.');
    } catch (e) {
      setErr(e.message || 'Request failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F4F5F7' }}>
      <form onSubmit={handleSubmit} style={{ background: 'var(--adm-surface)', padding: 32, borderRadius: 8, boxShadow: '0 8px 28px rgba(0,0,0,0.08)', width: 360 }}>
        <h1 style={{ fontSize: 22, marginBottom: 8, color: 'var(--adm-text)' }}>Forgot Password</h1>
        <p style={{ fontSize: 13, color: 'var(--adm-muted)', marginBottom: 20 }}>Enter your email to receive a reset link.</p>
        {err && <div style={{ background: '#FCEAEC', color: '#E82030', padding: 10, borderRadius: 4, marginBottom: 12, fontSize: 13 }}>{err}</div>}
        {msg && <div style={{ background: '#EAF7EE', color: '#1A8A2E', padding: 10, borderRadius: 4, marginBottom: 12, fontSize: 13 }}>{msg}</div>}
        <label style={{ display: 'block', marginBottom: 16 }}>
          <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Email</span>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
        </label>
        <button type="submit" disabled={submitting} style={{ width: '100%', padding: 10, background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
          {submitting ? 'Sending…' : 'Send reset link'}
        </button>
        <div style={{ marginTop: 12, textAlign: 'center' }}>
          <Link href="/admin/login" style={{ fontSize: 12, color: '#E82030', textDecoration: 'none' }}>Back to login</Link>
        </div>
      </form>
    </div>
  );
}
