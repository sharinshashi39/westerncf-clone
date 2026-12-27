'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import Link from 'next/link';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    void (async () => {
      try {
        const d = await api.dashboard();
        setData(d);
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  if (error) return <div style={{ color: '#E82030' }}>Error: {error}</div>;
  if (!data) return <div>Loading dashboard…</div>;

  const cards = [
    { label: 'Pages', value: data.pageCount, href: '/admin/pages' },
    { label: 'Admin Users', value: data.adminUserCount, href: '/admin/admin-users' },
    { label: 'New Submissions', value: data.newSubmissions, href: '/admin/leads' },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 16, color: '#111' }}>Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        {cards.map((c) => (
          <Link key={c.label} href={c.href} style={{ background: '#fff', padding: 20, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', textDecoration: 'none', color: '#111' }}>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#E82030' }}>{c.value}</div>
          </Link>
        ))}
      </div>
      <div style={{ background: '#fff', padding: 20, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <h2 style={{ fontSize: 16, marginBottom: 12, color: '#111' }}>Recently Edited Pages</h2>
        {data.recentPages.length === 0 && <p style={{ color: '#6b7280', fontSize: 13 }}>No pages yet.</p>}
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {data.recentPages.map((p) => (
            <li key={p.slug} style={{ padding: '8px 0', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13 }}>{p.title}</span>
              <Link href={`/admin/pages/${p.slug}`} style={{ fontSize: 12, color: '#E82030', textDecoration: 'none' }}>Edit</Link>
            </li>
          ))}
        </ul>
      </div>
      <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link href="/admin/pages" style={{ padding: '10px 16px', background: '#E82030', color: '#fff', borderRadius: 4, textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>Manage Pages</Link>
        <Link href="/admin/media" style={{ padding: '10px 16px', background: '#fff', color: '#111', borderRadius: 4, textDecoration: 'none', fontSize: 13, fontWeight: 600, border: '1px solid #d1d5db' }}>Media Library</Link>
        <Link href="/admin/settings" style={{ padding: '10px 16px', background: '#fff', color: '#111', borderRadius: 4, textDecoration: 'none', fontSize: 13, fontWeight: 600, border: '1px solid #d1d5db' }}>Settings</Link>
      </div>
    </div>
  );
}
