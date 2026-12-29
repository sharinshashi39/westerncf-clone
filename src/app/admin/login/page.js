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
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      <div className="adm-side" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 36, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <span style={{ width: 22, height: 22, borderRadius: 6, background: '#e82030', display: 'inline-block' }} />
          <strong style={{ fontSize: 18, color: '#fff' }}>WesternCF</strong>
          <span style={{ color: '#6b7280', fontWeight: 600, fontSize: 13 }}>Studio</span>
        </div>
        <div>
          <div style={{ color: '#ff5a68', fontSize: 11, fontWeight: 800, letterSpacing: '0.14em' }}>CONSULTING · DEVELOPMENT · EMPOWERMENT</div>
          <h2 style={{ color: '#fff', fontFamily: 'Georgia, serif', fontSize: 42, lineHeight: 1.15, margin: '14px 0' }}>
            Building Potential.<br />Creating Impact.
          </h2>
          <p style={{ color: '#9aa3b2', maxWidth: 420, lineHeight: 1.6, margin: 0 }}>
            Manage pages, blog, media and settings for the Western Consulting Firm website — draft, preview, publish.
          </p>
        </div>
        <div style={{ color: '#6b7280', fontSize: 12 }}>Western Consulting Firm · Admin Panel</div>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--adm-bg)', padding: 24 }}>
        <form onSubmit={handleSubmit} className="adm-card" style={{ padding: 32, width: 380, maxWidth: '100%', boxShadow: 'var(--adm-shadow)' }}>
          <h1 style={{ fontSize: 24, margin: '0 0 6px', letterSpacing: '-0.02em' }}>Welcome back</h1>
          <p className="adm-muted" style={{ fontSize: 13, margin: '0 0 22px' }}>Sign in to manage the Western Consulting Firm website.</p>
          {error && <div style={{ background: 'var(--adm-brand-soft)', color: 'var(--adm-brand)', padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13 }}>{error}</div>}
          <label style={{ display: 'block', marginBottom: 14 }}>
            <span style={{ fontSize: 12, fontWeight: 700 }}>Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="adm-input" style={{ marginTop: 5 }} />
          </label>
          <label style={{ display: 'block', marginBottom: 18 }}>
            <span style={{ fontSize: 12, fontWeight: 700 }}>Password</span>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required className="adm-input" style={{ marginTop: 5 }} />
          </label>
          <button type="submit" disabled={submitting} className="adm-btn" style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
          <div style={{ marginTop: 14, textAlign: 'center' }}>
            <Link href="/admin/forgot-password" style={{ fontSize: 12.5, color: 'var(--adm-brand)', textDecoration: 'none', fontWeight: 600 }}>Forgot password?</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
