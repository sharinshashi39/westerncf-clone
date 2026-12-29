'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/admin/AuthProvider';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('admin@westerncf.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      router.push('/admin');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!loading && user) {
      router.push('/admin');
    }
  }, [loading, user, router]);

  if (loading) return <div style={{ padding: 40 }}>Loading…</div>;
  if (user) return null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F4F5F7' }}>
      <form onSubmit={handleSubmit} style={{ background: 'var(--adm-surface)', padding: 32, borderRadius: 8, boxShadow: '0 8px 28px rgba(0,0,0,0.08)', width: 360 }}>
        <h1 style={{ fontSize: 22, marginBottom: 8, color: 'var(--adm-text)' }}>Admin Login</h1>
        <p style={{ fontSize: 13, color: 'var(--adm-muted)', marginBottom: 20 }}>Sign in to manage the Western Consulting Firm website.</p>
        {error && <div style={{ background: '#FCEAEC', color: '#E82030', padding: 10, borderRadius: 4, marginBottom: 12, fontSize: 13 }}>{error}</div>}
        <label style={{ display: 'block', marginBottom: 12 }}>
          <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Email</span>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
        </label>
        <label style={{ display: 'block', marginBottom: 16 }}>
          <span style={{ fontSize: 12, color: 'var(--adm-text)' }}>Password</span>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid var(--adm-input-border)', borderRadius: 4 }} />
        </label>
        <button type="submit" disabled={submitting} style={{ width: '100%', padding: 10, background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        <div style={{ marginTop: 12, textAlign: 'center' }}>
          <Link href="/admin/forgot-password" style={{ fontSize: 12, color: '#E82030', textDecoration: 'none' }}>Forgot password?</Link>
        </div>
      </form>
    </div>
  );
}
