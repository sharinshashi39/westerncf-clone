'use client';
import { useAuth } from './AuthProvider';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';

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
  'Main Pages', 'About Us', 'Our Services', 'Study Abroad', 'Country Guides',
  'Inquiries', 'Courses', 'Blog', 'Contact', 'Partners', 'Legal', 'Shop',
];

export default function AdminShell({ children }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isMobile = useIsMobile();

  const [pages, setPages] = useState([]);
  const [newSubmissions, setNewSubmissions] = useState(0);
  const [openSections, setOpenSections] = useState(() => new Set());
  const [pagesOpen, setPagesOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState(() => new Set());
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isPublicAdminRoute = pathname === '/admin/login' || pathname === '/admin/forgot-password';

  useEffect(() => {
    if (!user || isPublicAdminRoute) return;
    let cancelled = false;
    api.listPages()
      .then((d) => { if (!cancelled) setPages(Array.isArray(d) ? d : (d.pages || [])); })
      .catch(() => { if (!cancelled) setPages([]); });
    api.dashboard()
      .then((d) => { if (!cancelled) setNewSubmissions(Number(d && d.newSubmissions) || 0); })
      .catch(() => { if (!cancelled) setNewSubmissions(0); });
    return () => { cancelled = true; };
  }, [user, isPublicAdminRoute]);

  useEffect(() => {
    if (!loading && !user && !isPublicAdminRoute) {
      router.replace('/admin/login');
    }
  }, [loading, user, isPublicAdminRoute, router]);

  const pagesByGroup = useMemo(() => {
    const map = {};
    for (const p of pages) {
      const g = p.group || 'Ungrouped';
      (map[g] = map[g] || []).push(p);
    }
    for (const g of Object.keys(map)) {
      map[g].sort((a, b) => cleanTitle(a.title).localeCompare(cleanTitle(b.title)));
    }
    return map;
  }, [pages]);

  const groupNames = useMemo(() => {
    const names = [...CANONICAL_GROUPS];
    for (const g of Object.keys(pagesByGroup)) if (!names.includes(g)) names.push(g);
    return names;
  }, [pagesByGroup]);

  const groupKids = (name) => (pagesByGroup[name] || []).map((p) => ({
    slug: p.slug,
    label: cleanTitle(p.title),
    href: `/admin/pages/${p.slug}`,
  }));

  const groupIsActive = (name) => {
    const gpath = `/admin/pages/group/${encodeURIComponent(name)}`;
    if (pathname === gpath || pathname.startsWith(gpath + '/')) return true;
    return (pagesByGroup[name] || []).some((p) => {
      const href = `/admin/pages/${p.slug}`;
      return pathname === href || pathname.startsWith(href + '/');
    });
  };

  const toggleSection = (key) => setOpenSections((prev) => {
    const next = new Set(prev);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });

  const toggleGroup = (name) => setOpenGroups((prev) => {
    const next = new Set(prev);
    if (next.has(name)) next.delete(name); else next.add(name);
    return next;
  });

  const arrow = (open) => (
    <span style={{ fontSize: 10, transform: open ? 'rotate(90deg)' : 'none', transition: 'transform .15s', display: 'inline-block' }}>▶</span>
  );

  const q = query.trim().toLowerCase();
  const searchMode = Boolean(q);
  const matches = (s) => String(s || '').toLowerCase().includes(q);

  const sections = [
    { key: 'main', label: 'MAIN', items: [{ key: 'dashboard', label: 'Dashboard', href: '/admin' }] },
    {
      key: 'website',
      label: 'WEBSITE PAGES',
      items: [
        { key: 'pages', label: 'Pages', expandable: true },
        { key: 'study-countries', label: 'Study Countries', href: '/admin/study-countries' },
      ],
    },
    {
      key: 'manage',
      label: 'MANAGE',
      items: [
        { key: 'media', label: 'Media Library', href: '/admin/media' },
        { key: 'services', label: 'Our Services', href: '/admin/services' },
        { key: 'blog', label: 'Blog', href: '/admin/blog' },
        { key: 'team', label: 'Team', href: '/admin/team' },
        { key: 'success-stories', label: 'Success Stories', href: '/admin/success-stories' },
        { key: 'certificates', label: 'Certificates & Partners', href: '/admin/certificates' },
        { key: 'videos', label: 'Videos', href: '/admin/videos' },
        { key: 'leads', label: 'Form Submissions', href: '/admin/leads', badge: true },
      ],
    },
    {
      key: 'site',
      label: 'SITE SETTINGS',
      items: [
        { key: 'menus', label: 'Menus & Footer', href: '/admin/menus' },
        { key: 'settings', label: 'Settings', href: '/admin/settings' },
        { key: 'admin-users', label: 'Admin Users', href: '/admin/admin-users' },
      ],
    },
  ];

  const renderLink = (it) => {
    const active = isActiveItem(it.href, pathname);
    const badge = it.badge && newSubmissions > 0 ? newSubmissions : null;
    return (
      <div key={it.key} style={{ display: 'flex', alignItems: 'center' }}>
        <Link
          href={it.href}
          style={{
            flex: 1, display: 'block', padding: '7px 18px 7px 34px', fontSize: 13, textDecoration: 'none',
            color: active ? '#E82030' : '#374151',
            background: active ? '#fdecee' : 'transparent',
            borderLeft: active ? '3px solid #E82030' : '3px solid transparent',
          }}
        >
          {it.label}
        </Link>
        {badge ? (
          <span style={{ marginRight: 14, fontSize: 10, fontWeight: 700, color: '#fff', background: '#E82030', borderRadius: 10, padding: '1px 6px' }}>
            {badge}
          </span>
        ) : null}
      </div>
    );
  };

  const renderGroupRow = (name) => {
    const kids = groupKids(name);
    const active = groupIsActive(name);
    const expanded = searchMode || openGroups.has(name);
    const gpath = `/admin/pages/group/${encodeURIComponent(name)}`;
    return (
      <div key={name} style={{ marginBottom: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Link
            href={gpath}
            style={{
              flex: 1, display: 'block', padding: '6px 18px 6px 48px', fontSize: 12.5, textDecoration: 'none',
              color: active ? '#E82030' : '#374151',
              background: active ? '#fdecee' : 'transparent',
              borderLeft: active ? '3px solid #E82030' : '3px solid transparent',
            }}
          >
            {name}
            {typeof pagesByGroup[name]?.length === 'number' && (
              <span style={{ marginLeft: 6, fontSize: 10, color: '#9ca3af' }}>({pagesByGroup[name].length})</span>
            )}
          </Link>
          {kids.length > 0 && (
            <button
              type="button"
              aria-label={`Toggle ${name}`}
              onClick={(e) => { e.stopPropagation(); toggleGroup(name); }}
              style={{
                width: 24, height: 24, border: 0, background: 'transparent', cursor: 'pointer',
                color: active ? '#E82030' : '#6b7280', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9,
              }}
            >
              {arrow(expanded)}
            </button>
          )}
        </div>
        {expanded && kids.map((k) => {
          const kActive = pathname === k.href || pathname.startsWith(k.href + '/');
          return (
            <Link
              key={k.slug}
              href={k.href}
              style={{
                display: 'block', padding: '5px 18px 5px 68px', fontSize: 12, textDecoration: 'none',
                color: kActive ? '#E82030' : '#374151',
                background: kActive ? '#fdecee' : 'transparent',
                borderLeft: kActive ? '3px solid #E82030' : '3px solid transparent',
              }}
            >
              {k.label}
            </Link>
          );
        })}
      </div>
    );
  };

  const renderPagesItem = () => {
    const shownGroups = searchMode ? groupNames.filter((n) => matches(n) || groupKids(n).some((k) => matches(k.label))) : groupNames;
    const showAllPages = !q || matches('All Pages');
    const expanded = searchMode || pagesOpen;
    const pagesActive = pathname === '/admin/pages' || pathname.startsWith('/admin/pages/group/');
    return (
      <div key="pages">
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setPagesOpen((v) => !v)}
            style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '7px 18px 7px 34px', fontSize: 13, cursor: 'pointer', border: 0,
              background: pagesActive ? '#fdecee' : 'transparent',
              color: pagesActive ? '#E82030' : '#1a1d21', textAlign: 'left',
            }}
          >
            <span>Pages</span>
            {arrow(expanded)}
          </button>
        </div>
        {expanded && (
          <div style={{ marginBottom: 4 }}>
            {showAllPages && (
              <Link
                href="/admin/pages"
                style={{
                  display: 'block', padding: '6px 18px 6px 48px', fontSize: 12.5, textDecoration: 'none',
                  color: pathname === '/admin/pages' ? '#E82030' : '#374151',
                  background: pathname === '/admin/pages' ? '#fdecee' : 'transparent',
                  borderLeft: pathname === '/admin/pages' ? '3px solid #E82030' : '3px solid transparent',
                }}
              >
                All Pages
              </Link>
            )}
            {shownGroups.map(renderGroupRow)}
          </div>
        )}
      </div>
    );
  };

  const handleLogout = async () => {
    if (!confirm('Log out?')) return;
    await logout();
    router.push('/admin/login');
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading…</div>;
  if (!user && !isPublicAdminRoute) return <div style={{ padding: 40, textAlign: 'center' }}>Redirecting to login…</div>;
  if (isPublicAdminRoute) return children;

  const sidebar = (
    <aside style={{ width: 270, background: '#fff', color: '#1a1d21', borderRight: '1px solid #e6e8eb', display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div style={{ padding: '16px 18px 14px', borderBottom: '1px solid #e6e8eb' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 22, height: 22, borderRadius: 6, background: '#E82030', display: 'inline-block' }} />
          <strong style={{ fontSize: 15, color: '#1a1d21' }}>WesternCF</strong>
        </div>
        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>Admin Panel</div>
      </div>

      <div style={{ padding: '12px 14px', borderBottom: '1px solid #e6e8eb' }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search pages…"
          style={{ width: '100%', padding: '7px 10px', border: '1px solid #d8dbe0', borderRadius: 6, fontSize: 12, outline: 'none' }}
        />
      </div>

      <nav onClick={() => { setDrawerOpen(false); setProfileOpen(false); }} style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
        {sections.map((s) => {
          const items = searchMode
            ? s.items.filter((it) => it.expandable ? groupNames.some((g) => matches(g) || groupKids(g).some((k) => matches(k.label))) : matches(it.label))
            : s.items;
          if (!items.length) return null;
          const expanded = searchMode || openSections.has(s.key);
          const activeSection = items.some((it) => it.expandable
            ? (pathname === '/admin/pages' || pathname.startsWith('/admin/pages/group/'))
            : isActiveItem(it.href, pathname));
          return (
            <div key={s.key} style={{ marginBottom: 4 }}>
              <button
                type="button"
                onClick={() => toggleSection(s.key)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 18px', fontSize: 10, fontWeight: 700, letterSpacing: 0.8, cursor: 'pointer',
                  background: activeSection ? '#fdecee' : 'transparent',
                  color: activeSection ? '#E82030' : '#6b7280',
                  border: 0, textAlign: 'left',
                }}
              >
                <span>{s.label}</span>
                {arrow(expanded)}
              </button>
              {expanded && items.map((it) => (it.expandable ? renderPagesItem() : renderLink(it)))}
            </div>
          );
        })}
      </nav>

      <div style={{ borderTop: '1px solid #e6e8eb', padding: '10px 14px 14px' }}>
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setProfileOpen((v) => !v)}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px', border: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left', borderRadius: 6 }}
          >
            <span style={{ width: 30, height: 30, borderRadius: '50%', background: '#E82030', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
              {String(user?.name || 'A').charAt(0).toUpperCase()}
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#1a1d21', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'Admin'}</span>
              <span style={{ display: 'block', fontSize: 11, color: '#6b7280' }}>{user?.role || 'Admin'}</span>
            </span>
            <span style={{ fontSize: 10, transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }}>▼</span>
          </button>
          {profileOpen && (
            <div style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: 6, background: '#fff', border: '1px solid #e6e8eb', borderRadius: 8, boxShadow: '0 6px 20px rgba(0,0,0,0.12)', overflow: 'hidden', zIndex: 50 }}>
              <Link href="/admin/profile" style={{ display: 'block', padding: '9px 12px', fontSize: 12.5, color: '#374151', textDecoration: 'none' }}>My Profile</Link>
              <Link href="/admin/settings" style={{ display: 'block', padding: '9px 12px', fontSize: 12.5, color: '#374151', textDecoration: 'none' }}>Settings</Link>
              <button onClick={handleLogout} style={{ display: 'block', width: '100%', padding: '9px 12px', fontSize: 12.5, background: 'none', border: 0, borderTop: '1px solid #e6e8eb', color: '#E82030', cursor: 'pointer', textAlign: 'left' }}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F4F5F7' }}>
      {isMobile && drawerOpen && (
        <div onClick={() => setDrawerOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 40 }} />
      )}
      <div
        style={{
          width: 270,
          flexShrink: 0,
          position: isMobile ? 'fixed' : 'sticky',
          top: 0,
          height: '100vh',
          zIndex: isMobile ? 41 : undefined,
          transform: isMobile ? (drawerOpen ? 'translateX(0)' : 'translateX(-100%)') : 'none',
          transition: 'transform .2s ease',
        }}
      >
        {sidebar}
      </div>
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header style={{ background: '#fff', borderBottom: '1px solid #e6e8eb', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 30 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isMobile && (
              <button onClick={() => setDrawerOpen(true)} style={{ padding: '6px 10px', border: '1px solid #d8dbe0', background: '#fff', borderRadius: 6, cursor: 'pointer', fontSize: 14 }}>☰</button>
            )}
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1d21' }}>{user?.name || 'Admin'}</span>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: '#6b7280' }}>{user?.role || 'Admin'}</span>
          </div>
        </header>
        <div style={{ flex: 1, padding: 24, overflow: 'auto' }}>{children}</div>
      </main>
    </div>
  );
}
