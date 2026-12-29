'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';

function cleanTitle(title) {
  const t = String(title || '').trim();
  const i = t.indexOf(' | ');
  return i > 0 ? t.slice(0, i) : t;
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    void (async () => {
      try {
        setData(await api.dashboard());
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  if (error) return <div style={{ color: 'var(--adm-brand)' }}>Error: {error}</div>;
  if (!data) return <div className="adm-muted">Loading dashboard…</div>;

  const cards = [
    { label: 'Pages', value: data.pageCount, href: '/admin/pages', hint: 'website pages' },
    { label: 'Blog Posts', value: data.blogPostCount ?? 0, href: '/admin/blog', hint: 'in the blog system' },
    { label: 'Admin Users', value: data.adminUserCount, href: '/admin/admin-users', hint: 'with panel access' },
  ];

  const quick = [
    { href: '/admin/blog', title: '✎  Write a blog post', hint: 'Writers, categories, tags, bulk import' },
    { href: '/admin/media', title: '▦  Media Library', hint: 'Upload and reuse images and files' },
    { href: '/admin/settings', title: '⚙  Settings, menus & footer', hint: 'Contact, WhatsApp, social, navigation' },
    { href: '/', title: '↗  View live website', hint: 'Opens the public site', external: true },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, gap: 14, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 24, margin: 0, letterSpacing: '-0.02em' }}>Dashboard</h1>
          <p className="adm-muted" style={{ margin: '4px 0 0' }}>
            Welcome back — here&apos;s your website at a glance. Press <kbd>Ctrl</kbd> <kbd>K</kbd> to jump anywhere.
          </p>
        </div>
        <Link href="/admin/pages" className="adm-btn">+ New Page</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14, marginBottom: 16 }}>
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="adm-card" style={{ padding: 18, textDecoration: 'none', color: 'var(--adm-text)' }}>
            <div className="adm-muted" style={{ fontSize: 12.5, fontWeight: 600 }}>{c.label}</div>
            <div style={{ fontSize: 32, fontWeight: 800, margin: '4px 0 2px', letterSpacing: '-0.02em' }}>{c.value}</div>
            <div className="adm-faint" style={{ fontSize: 11.5 }}>{c.hint}</div>
          </Link>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, alignItems: 'start' }}>
        <div className="adm-card" style={{ padding: 18 }}>
          <strong style={{ fontSize: 15 }}>Recently edited pages</strong>
          {data.recentPages.length === 0 && <p className="adm-muted" style={{ fontSize: 13 }}>No pages yet.</p>}
          <div style={{ marginTop: 6 }}>
            {data.recentPages.map((p) => (
              <div key={p.slug} style={{ padding: '11px 0', borderBottom: '1px solid var(--adm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <span style={{ minWidth: 0 }}>
                  <strong style={{ display: 'block', fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cleanTitle(p.title)}</strong>
                  <span className="adm-faint" style={{ fontSize: 11.5 }}>{p.slug}</span>
                </span>
                <span style={{ display: 'flex', gap: 12, alignItems: 'center', flexShrink: 0 }}>
                  <span className={`adm-pill${p.status === 'published' ? '' : ' draft'}`}>{p.status === 'published' ? 'Published' : 'Draft'}</span>
                  <Link href={`/admin/pages/${p.slug}`} style={{ fontSize: 12.5, color: 'var(--adm-brand)', textDecoration: 'none', fontWeight: 700 }}>Edit →</Link>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          {quick.map((q) => (
            <Link
              key={q.title}
              href={q.href}
              {...(q.external ? { target: '_blank', rel: 'noopener' } : {})}
              className="adm-card"
              style={{ padding: '14px 16px', textDecoration: 'none', color: 'var(--adm-text)', fontWeight: 700, fontSize: 13.5 }}
            >
              {q.title}
              <span className="adm-faint" style={{ display: 'block', fontWeight: 600, fontSize: 11.5, marginTop: 2 }}>{q.hint}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
