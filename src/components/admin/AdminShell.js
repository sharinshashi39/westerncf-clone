'use client';
import { useAuth } from './AuthProvider';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '@/lib/api';

/* Studio shell (Option B style): dark sidebar, light default content with
   dark/light toggle, Ctrl+K command palette. */

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return isMobile;
}

function cleanTitle(title) {
  const t = String(title || '').trim();
  const i = t.indexOf(' | ');
  return i > 0 ? t.slice(0, i) : t;
}

function isActiveItem(href, pathname) {
  if (href === '/admin') return pathname === '/admin';
  return pathname === href || pathname.startsWith(href + '/');
}

const CANONICAL_GROUPS = [
  'Main Pages', 'About Us', 'Our Services', 'Study Abroad',
  'Inquiries', 'Blog', 'Contact', 'Partners', 'Legal',
];

const ACTIONS = [
  { label: 'New page', hint: 'Action · create a website page', href: '/admin/pages' },
  { label: 'Write a blog post', hint: 'Action · blog editor', href: '/admin/blog' },
  { label: 'Bulk import blog posts', hint: 'Action · blog', href: '/admin/blog/bulk' },
  { label: 'Submissions / leads', hint: 'Operations · form inbox', href: '/admin/submissions' },
  { label: 'Team / employees', hint: 'People · teams shown on website', href: '/admin/team' },
  { label: 'Upload media', hint: 'Action · media library', href: '/admin/media' },
  { label: 'Site settings', hint: 'Action · settings, menus, footer', href: '/admin/settings' },
  { label: 'Admin users', hint: 'Action · roles and access', href: '/admin/admin-users' },
  { label: 'View live website', hint: 'Action · opens the public site', href: '/', external: true },
];

export default function AdminShell({ children }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isMobile = useIsMobile();

  const [pages, setPages] = useState([]);
  const [unreadLeads, setUnreadLeads] = useState(0);
  const [theme, setTheme] = useState(() =>
    typeof window !== 'undefined' && window.localStorage.getItem('wcf-admin-theme') === 'dark' ? 'dark' : 'light'
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [groupsOpen, setGroupsOpen] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [paletteIndex, setPaletteIndex] = useState(0);
  const paletteInputRef = useRef(null);

  const isPublicAdminRoute = pathname === '/admin/login' || pathname === '/admin/forgot-password';

  // Theme: light by default, remembered per browser.
  const chooseTheme = (t) => {
    setTheme(t);
    window.localStorage.setItem('wcf-admin-theme', t);
  };

  useEffect(() => {
    if (!user || isPublicAdminRoute) return;
    let cancelled = false;
    api.submissionStats().then((d) => setUnreadLeads(d.unread || 0)).catch(() => {});
    api.submissionStats().then((d) => setUnreadLeads(d.unread || 0)).catch(() => {});
    api.listPages()
      .then((d) => { if (!cancelled) setPages(Array.isArray(d) ? d : (d.pages || [])); })
      .catch(() => { if (!cancelled) setPages([]); });
    return () => { cancelled = true; };
  }, [user, isPublicAdminRoute]);

  useEffect(() => {
    if (!loading && !user && !isPublicAdminRoute) router.replace('/admin/login');
  }, [loading, user, isPublicAdminRoute, router]);

  // Ctrl+K / Cmd+K command palette
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        setPaletteQuery('');
        setPaletteIndex(0);
      }
      if (e.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (paletteOpen) paletteInputRef.current?.focus();
  }, [paletteOpen]);

  const pagesByGroup = useMemo(() => {
    const map = {};
    for (const p of pages) {
      const g = p.group || 'Main Pages';
      (map[g] = map[g] || []).push(p);
    }
    return map;
  }, [pages]);

  const groupNames = useMemo(() => {
    const names = [...CANONICAL_GROUPS];
    for (const g of Object.keys(pagesByGroup)) if (!names.includes(g)) names.push(g);
    return names.filter((n) => n !== 'Blog');
  }, [pagesByGroup]);

  const blogCount = (pagesByGroup.Blog || []).length;

  const paletteResults = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    const pageHits = pages
      .filter((p) => !q || cleanTitle(p.title).toLowerCase().includes(q) || p.slug.toLowerCase().includes(q))
      .slice(0, 8)
      .map((p) => ({
        key: 'page-' + p.slug,
        label: cleanTitle(p.title),
        hint: `Page · ${p.group || 'Main Pages'}${p.hasUnsaved ? ' · draft changes' : ''}`,
        href: `/admin/pages/${p.slug}`,
      }));
    const actionHits = ACTIONS
      .filter((a) => !q || a.label.toLowerCase().includes(q))
      .map((a) => ({ key: 'action-' + a.label, ...a }));
    return [...pageHits, ...actionHits].slice(0, 10);
  }, [pages, paletteQuery]);

  const openPaletteResult = (r) => {
    if (!r) return;
    setPaletteOpen(false);
    if (r.external) window.open(r.href, '_blank', 'noopener');
    else router.push(r.href);
  };

  const handleLogout = async () => {
    if (!confirm('Log out?')) return;
    await logout();
    router.push('/admin/login');
  };

  if (loading) return <div className="adm" style={{ padding: 40, textAlign: 'center', minHeight: '100vh' }}>Loading…</div>;
  if (!user && !isPublicAdminRoute) return <div className="adm" style={{ padding: 40, textAlign: 'center', minHeight: '100vh' }}>Redirecting to login…</div>;
  if (isPublicAdminRoute) return <div className="adm" data-admin-theme={theme}>{children}</div>;

  const navItem = (href, label, count) => (
    <Link key={href + label} href={href} className={`item${isActiveItem(href, pathname) ? ' on' : ''}`} onClick={() => setDrawerOpen(false)}>
      <span>{label}</span>
      {typeof count === 'number' && count > 0 && <span className="adm-count">{count}</span>}
    </Link>
  );

  const sidebar = (
    <aside className="adm-side" style={{ width: 232, display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div style={{ padding: '16px 16px 6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 20, height: 20, borderRadius: 5, background: '#e82030', display: 'inline-block' }} />
          <strong style={{ fontSize: 16, color: '#fff' }}>WesternCF</strong>
        </div>
        <div style={{ fontSize: 11, color: '#6b7280', margin: '2px 0 0 28px', fontWeight: 600 }}>Studio</div>
      </div>

      <div style={{ padding: '12px 12px 0' }}>
        <button
          type="button"
          onClick={() => { setPaletteOpen(true); setPaletteQuery(''); setPaletteIndex(0); }}
          style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 11px', borderRadius: 8, border: '1px solid #2c303c', background: '#1d2029', color: '#9aa3b2', cursor: 'pointer', fontSize: 12.5, fontFamily: 'inherit' }}
        >
          <span>⌕&nbsp; Search…</span>
          <span><kbd style={{ background: '#262a35', border: '1px solid #2c303c', borderRadius: 4, padding: '1px 5px', fontSize: 10.5, color: '#c7ccd6' }}>Ctrl K</kbd></span>
        </button>
      </div>

      <nav style={{ flex: 1, overflowY: 'auto', padding: '4px 12px 12px' }}>
        <div className="grp">WORKSPACE</div>
        {navItem('/admin', '⌂  Dashboard')}
        {navItem('/admin/pages', '▤  Pages', pages.length)}
        <button type="button" className="item" onClick={() => setGroupsOpen((v) => !v)}>
          <span style={{ color: '#9aa3b2', fontSize: 12 }}>{groupsOpen ? '▾' : '▸'} Page groups</span>
        </button>
        {groupsOpen && groupNames.map((name) => {
          const gpath = `/admin/pages/group/${encodeURIComponent(name)}`;
          const active = pathname === gpath || (pagesByGroup[name] || []).some((p) => pathname === `/admin/pages/${p.slug}`);
          return (
            <Link key={name} href={gpath} className={`item sub${active ? ' on' : ''}`} onClick={() => setDrawerOpen(false)}>
              <span>{name}</span>
              {(pagesByGroup[name] || []).length > 0 && <span className="adm-count">{pagesByGroup[name].length}</span>}
            </Link>
          );
        })}
        {navItem('/admin/submissions', '✉  Submissions', unreadLeads || undefined)}
        {navItem('/admin/team', '👥  Team & Employees')}
        {navItem('/admin/blog', '✎  Blog', blogCount)}
        {navItem('/admin/media', '▦  Media')}

        <div className="grp">SITE</div>
        {navItem('/admin/settings', '⚙  Settings')}
        {navItem('/admin/admin-users', '◉  Users')}

        <div className="grp">QUICK ACTIONS</div>
        {navItem('/admin/pages', '＋  New page')}
        <a href="/" target="_blank" rel="noopener" className="item"><span>↗  View site</span></a>
      </nav>

      <div style={{ borderTop: '1px solid #262a35', padding: '12px 14px 14px', position: 'relative' }}>
        <button
          type="button"
          onClick={() => setProfileOpen((v) => !v)}
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: 4, border: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}
        >
          <span style={{ width: 34, height: 34, borderRadius: '50%', background: '#e82030', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, flexShrink: 0 }}>
            {String(user?.name || 'A').charAt(0).toUpperCase()}
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'Admin'}</span>
            <span style={{ display: 'block', fontSize: 11.5, color: '#6b7280' }}>{user?.role || 'Admin'}</span>
          </span>
          <span style={{ color: '#6b7280', fontSize: 10 }}>{profileOpen ? '▲' : '▼'}</span>
        </button>
        {profileOpen && (
          <div style={{ position: 'absolute', bottom: '100%', left: 12, right: 12, marginBottom: 6, background: '#1d2029', border: '1px solid #2c303c', borderRadius: 10, boxShadow: '0 12px 32px rgba(0,0,0,0.4)', overflow: 'hidden', zIndex: 60 }}>
            <Link href="/admin/profile" onClick={() => setProfileOpen(false)} style={{ display: 'block', padding: '10px 14px', fontSize: 13, color: '#e8eaf0', textDecoration: 'none' }}>My Profile</Link>
            <Link href="/admin/settings" onClick={() => setProfileOpen(false)} style={{ display: 'block', padding: '10px 14px', fontSize: 13, color: '#e8eaf0', textDecoration: 'none' }}>Settings</Link>
            <button type="button" onClick={handleLogout} style={{ display: 'block', width: '100%', padding: '10px 14px', fontSize: 13, background: 'none', border: 0, borderTop: '1px solid #2c303c', color: '#ff5a68', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>Logout</button>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <div className="adm" data-admin-theme={theme} style={{ display: 'flex', minHeight: '100vh' }}>
      {isMobile && drawerOpen && (
        <div onClick={() => setDrawerOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 40 }} />
      )}
      <div
        style={{
          width: 232, flexShrink: 0,
          position: isMobile ? 'fixed' : 'sticky', top: 0, height: '100vh',
          zIndex: isMobile ? 41 : undefined,
          transform: isMobile ? (drawerOpen ? 'translateX(0)' : 'translateX(-100%)') : 'none',
          transition: 'transform .2s ease',
        }}
      >
        {sidebar}
      </div>

      <main className="adm-main" style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header style={{ background: 'var(--adm-surface)', borderBottom: '1px solid var(--adm-border)', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 30, gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            {isMobile && (
              <button type="button" onClick={() => setDrawerOpen(true)} className="adm-btn ghost" style={{ padding: '6px 11px' }}>☰</button>
            )}
            <button
              type="button"
              onClick={() => { setPaletteOpen(true); setPaletteQuery(''); setPaletteIndex(0); }}
              style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '8px 13px', borderRadius: 9, border: '1px solid var(--adm-border)', background: 'var(--adm-surface)', color: 'var(--adm-faint)', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit', minWidth: isMobile ? 0 : 320, justifyContent: 'space-between' }}
            >
              <span>⌕&nbsp; Search pages, posts, actions…</span>
              <span><kbd>Ctrl</kbd> <kbd>K</kbd></span>
            </button>
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexShrink: 0 }}>
            <div className="adm-theme-toggle" role="group" aria-label="Theme">
              <button type="button" className={theme === 'light' ? 'on' : ''} onClick={() => chooseTheme('light')}>☀ Light</button>
              <button type="button" className={theme === 'dark' ? 'on' : ''} onClick={() => chooseTheme('dark')}>🌙 Dark</button>
            </div>
            <span style={{ width: 32, height: 32, borderRadius: '50%', background: '#e82030', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800 }}>
              {String(user?.name || 'A').charAt(0).toUpperCase()}
            </span>
            {!isMobile && <span className="adm-muted" style={{ fontSize: 12.5 }}>{user?.role || 'Admin'}</span>}
          </div>
        </header>
        <div style={{ flex: 1, padding: isMobile ? 16 : 24, overflow: 'auto' }}>{children}</div>
      </main>

      {paletteOpen && (
        <div className="adm-palette-backdrop" onClick={() => setPaletteOpen(false)}>
          <div className="adm-palette" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', paddingRight: 14 }}>
              <input
                ref={paletteInputRef}
                value={paletteQuery}
                onChange={(e) => { setPaletteQuery(e.target.value); setPaletteIndex(0); }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') { e.preventDefault(); setPaletteIndex((i) => Math.min(i + 1, paletteResults.length - 1)); }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setPaletteIndex((i) => Math.max(i - 1, 0)); }
                  if (e.key === 'Enter') openPaletteResult(paletteResults[paletteIndex]);
                }}
                placeholder="Search pages, posts, actions…"
              />
              <kbd>esc</kbd>
            </div>
            <div className="res">
              {paletteResults.length === 0 && <div className="adm-muted" style={{ padding: '14px 12px' }}>No matches for “{paletteQuery}”</div>}
              {paletteResults.map((r, i) => (
                <div
                  key={r.key}
                  className={`r${i === paletteIndex ? ' on' : ''}`}
                  onMouseEnter={() => setPaletteIndex(i)}
                  onClick={() => openPaletteResult(r)}
                >
                  <span><strong>{r.label}</strong><small>{r.hint}</small></span>
                  {i === paletteIndex && <kbd>↵</kbd>}
                </div>
              ))}
            </div>
            <div style={{ padding: '10px 16px', background: 'var(--adm-surface-2)', color: 'var(--adm-faint)', fontSize: 11.5, borderTop: '1px solid var(--adm-border)' }}>
              ↑↓ navigate&nbsp;&nbsp;·&nbsp;&nbsp;↵ open&nbsp;&nbsp;·&nbsp;&nbsp;Ctrl+K anywhere
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
