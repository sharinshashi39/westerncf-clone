"use client";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import AdminIcon from "./AdminIcon";
import Modal from "./ui/Modal";
import { getStudyCountries } from "../lib/auth";

export default function AdminSidebar({ open, onClose, session, onLogout }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState({});
  const [openSubItems, setOpenSubItems] = useState({});
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);
  const [toast, setToast] = useState("");
  const [studyCountries, setStudyCountries] = useState(null);
  const [activeCountry, setActiveCountry] = useState("countries");

  useEffect(() => {
    const readCountry = () => {
      const params = new URLSearchParams(window.location.search);
      setActiveCountry(params.get("country") || "countries");
    };
    readCountry();
    const handleActive = (event) => {
      if (event.detail?.slug) setActiveCountry(event.detail.slug);
      else readCountry();
    };
    window.addEventListener("study-abroad-active", handleActive);
    window.addEventListener("popstate", readCountry);
    return () => {
      window.removeEventListener("study-abroad-active", handleActive);
      window.removeEventListener("popstate", readCountry);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getStudyCountries();
        if (!mounted) return;
        if (res.ok) setStudyCountries(res.data || []);
      } catch {
        if (mounted) setStudyCountries([]);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Re-fetch the country list whenever the route changes so a newly added
  // country appears immediately in the Study Abroad dropdown.
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getStudyCountries();
        if (mounted && res.ok) setStudyCountries(res.data || []);
      } catch {
        if (mounted) setStudyCountries([]);
      }
    })();
    return () => { mounted = false; };
  }, [pathname]);

  useEffect(() => {
    const refresh = async () => {
      try {
        const res = await getStudyCountries();
        if (res.ok) setStudyCountries(res.data || []);
      } catch {
        setStudyCountries([]);
      }
    };
    window.addEventListener("study-countries-changed", refresh);
    return () => window.removeEventListener("study-countries-changed", refresh);
  }, []);

  const toggleGroup = (label) => {
    setCollapsed((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const matchBadgeCount = (badgeKey) => {
    if (badgeKey === "leadsUnread") {
      return undefined;
    }
    return undefined;
  };

  const itemMatchesSearch = (item, term) => {
    if (!term) return true;
    const label = item.label.toLowerCase();
    if (label.includes(term.toLowerCase())) return true;
    if (item.subItems && item.subItems.some((s) => s.label.toLowerCase().includes(term.toLowerCase()))) return true;
    return false;
  };

  const groupMatchesSearch = (group, term) => {
    if (!term) return true;
    return group.items.some((it) => itemMatchesSearch(it, term));
  };

  const buildStudyAbroadSubItems = () => {
    if (studyCountries) {
      return studyCountries.map((c) => ({
        label: c.label,
        slug: c.slug,
        href:
          c.slug === "countries"
            ? "/admin/pages/study-abroad"
            : `/admin/pages/study-abroad?country=${encodeURIComponent(c.slug)}`,
      }));
    }
    return [
      { label: "Study in Australia", slug: "australia", href: "/admin/pages/study-abroad?country=australia" },
      { label: "Study in New Zealand", slug: "new-zealand", href: "/admin/pages/study-abroad?country=new-zealand" },
      { label: "Study in UK", slug: "uk", href: "/admin/pages/study-abroad?country=uk" },
      { label: "Study in Hungary", slug: "hungary", href: "/admin/pages/study-abroad?country=hungary" },
      { label: "Study in Greece", slug: "greece", href: "/admin/pages/study-abroad?country=greece" },
      { label: "Study in Malta", slug: "malta", href: "/admin/pages/study-abroad?country=malta" },
      { label: "Study in Cyprus", slug: "cyprus", href: "/admin/pages/study-abroad?country=cyprus" },
      { label: "Study in Ireland", slug: "ireland", href: "/admin/pages/study-abroad?country=ireland" },
      { label: "Study in Malaysia", slug: "malaysia", href: "/admin/pages/study-abroad?country=malaysia" },
      { label: "Study in Denmark", slug: "denmark", href: "/admin/pages/study-abroad?country=denmark" },
      { label: "Study in Finland", slug: "finland", href: "/admin/pages/study-abroad?country=finland" },
      { label: "Study in France", slug: "france", href: "/admin/pages/study-abroad?country=france" },
      { label: "Study in Sweden", slug: "sweden", href: "/admin/pages/study-abroad?country=sweden" },
      { label: "Study in Dubai", slug: "dubai", href: "/admin/pages/study-abroad?country=dubai" },
      { label: "Study in China", slug: "china", href: "/admin/pages/study-abroad?country=china" },
      { label: "See All Countries", slug: "countries", href: "/admin/pages/study-abroad" },
    ];
  };

  const filteredGroups = navGroups
    .map((g) => {
      if (g.label === "Pages") {
        return {
          ...g,
          items: g.items.map((it) => {
            if (it.label === "Study Abroad") {
              return { ...it, subItems: buildStudyAbroadSubItems() };
            }
            return it;
          }),
        };
      }
      return g;
    })
    .map((g) => ({
      ...g,
      items: g.items.filter((it) => itemMatchesSearch(it, search)),
    }))
    .filter((g) => g.items.length > 0);

  const isActive = (href) => pathname === href;
  const isSubActive = (sub) => (sub.slug ? activeCountry === sub.slug : isActive(sub.href));
  const isItemActive = (item) => {
    if (isActive(item.href)) return true;
    if (item.subItems) return item.subItems.some((sub) => isSubActive(sub));
    return false;
  };

  const handleNav = (href) => {
    router.push(href);
    if (onClose) onClose();
  };

  return (
    <aside className={`admin-sidebar ${open ? "open" : ""}`}>
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">W</div>
        <div className="sidebar-brand-text">
          <strong>WESTERN</strong>
          <span>Admin</span>
        </div>
      </div>
      <div className="sidebar-search">
        <input
          type="text"
          placeholder="Search pages…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <nav className="sidebar-nav">
        {filteredGroups.map((group) => (
          <div className="sidebar-group" key={group.label}>
            <div className="sidebar-group-label" onClick={() => toggleGroup(group.label)}>
              <span>{group.label}</span>
              <AdminIcon name={collapsed[group.label] ? "chevron-right" : "chevron-down"} size={12} />
            </div>
            {!collapsed[group.label] &&
              group.items.map((item) => {
                const itemKey = item.href || item.label;
                const hasSub = item.subItems && item.subItems.length > 0;
                const active = isItemActive(item);
                const subOpen = hasSub && (openSubItems[itemKey] || Boolean(search.trim()));
                return (
                  <div key={itemKey} className="sidebar-item-wrap">
                    <button
                      className={`sidebar-item ${active ? "active" : ""} ${hasSub ? "sidebar-item-parent" : ""}`}
                      onClick={() => {
                        if (hasSub) {
                          if (item.label === "Study Abroad") {
                            handleNav(item.href);
                            setOpenSubItems((prev) => ({ ...prev, [itemKey]: true }));
                          } else {
                            setOpenSubItems((prev) => ({ ...prev, [itemKey]: !prev[itemKey] }));
                          }
                        } else {
                          handleNav(item.href);
                        }
                      }}
                    >
                      <span className="sidebar-item-icon">
                        <AdminIcon name={item.icon || "file"} size={18} />
                      </span>
                      <span>{item.label}</span>
                      {hasSub && (
                        <AdminIcon name={subOpen ? "chevron-down" : "chevron-right"} size={12} />
                      )}
                      {item.badge && (
                        <span className={`sidebar-badge ${item.badgeTone === "danger" ? "danger" : ""}`}>{item.badge}</span>
                      )}
                    </button>
                    {subOpen && (
                      <div className="sidebar-subgroup">
                        {item.subItems.map((sub) => {
                          const subActive = isSubActive(sub);
                          return (
                            <button
                              key={sub.label}
                              className={`sidebar-item ${subActive ? "active" : ""} sidebar-item-child`}
                              onClick={() => handleNav(sub.href)}
                            >
                              <span className="sidebar-item-icon">
                                <AdminIcon name={sub.icon || "file"} size={16} style={{ opacity: 0.6 }} />
                              </span>
                              <span>{sub.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        ))}
      </nav>
      <div
        className="sidebar-footer"
        onClick={() => setMenuOpen(!menuOpen)}
        style={{ cursor: "pointer" }}
      >
        <div className="sidebar-avatar">{session.initials || session.name.split(" ").map((n) => n[0]).join("")}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="sidebar-footer-name">{session.name}</div>
          <div className="sidebar-footer-role">
            {String(session.role || "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          </div>
        </div>
        <AdminIcon name={menuOpen ? "chevron-up" : "chevron-right"} size={14} />
      </div>
      {menuOpen && (
        <div className="popover" style={{ position: "absolute", bottom: 56, left: 0, width: "100%", borderRadius: 0, border: "none", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div className="popover-header">
            <strong>{session.name}</strong>
            <span>{session.email}</span>
          </div>
          <button className="popover-item" onClick={() => { setMenuOpen(false); router.push("/admin/profile"); }}>
            <AdminIcon name="user" size={14} /> My Profile
          </button>
          <button className="popover-item" onClick={() => { setMenuOpen(false); setToast("Password change connects to live backend once MONGODB_URI is set"); }}>
            <AdminIcon name="lock" size={14} /> Change Password
          </button>
          <div className="popover-divider" />
          <button className="popover-item" onClick={() => { setMenuOpen(false); setLogoutModal(true); }} style={{ color: "#B91C1C" }}>
            <AdminIcon name="logout" size={14} /> Logout
          </button>
        </div>
      )}
      <Modal
        open={logoutModal}
        title="Log out of Western Admin?"
        message="You will be returned to the login screen."
        confirmLabel="Log out"
        cancelLabel="Cancel"
        onConfirm={async () => {
          setLogoutModal(false);
          await onLogout();
          setToast("Signed out");
          router.push("/admin/login");
        }}
        onCancel={() => setLogoutModal(false)}
      />
      {toast && <div className="toast">{toast}</div>}
    </aside>
  );
}

export const navGroups = [
  {
    label: "General",
    items: [{ label: "Dashboard", href: "/admin", icon: "layout" }],
  },
  {
    label: "Pages",
    items: [
      { label: "Home", href: "/admin/pages/index", icon: "file" },
      {
        label: "About US",
        icon: "users",
        subItems: [
          { label: "Who we are", href: "/admin/pages/who-we-are" },
          { label: "Team", href: "/admin/pages/team" },
          { label: "Immigration Expert", href: "/admin/pages/immigration-expert" },
        ],
      },
      {
        label: "Our Services",
        icon: "briefcase",
        subItems: [
          { label: "Training & Professional Development", href: "/admin/pages/training-professional-development" },
          { label: "Institutional Capacity Development", href: "/admin/pages/institutional-capacity-development" },
          { label: "Health Awareness & Community Wellbeing", href: "/admin/pages/health-awareness-community-wellbeing" },
          { label: "Women Empowerment & Gender Development", href: "/admin/pages/women-empowerment-gender-development" },
          { label: "Research, Consultancy & Project Management", href: "/admin/pages/research-consultancy-project-management" },
          { label: "International Education Consultancy", href: "/admin/pages/international-education-consultancy" },
        ],
      },
      {
        label: "Study Abroad",
        href: "/admin/pages/study-abroad",
        icon: "globe",
        subItems: [
          { label: "Study in Australia", slug: "australia", href: "/admin/pages/study-abroad?country=australia" },
          { label: "Study in New Zealand", slug: "new-zealand", href: "/admin/pages/study-abroad?country=new-zealand" },
          { label: "Study in UK", slug: "uk", href: "/admin/pages/study-abroad?country=uk" },
          { label: "Study in Hungary", slug: "hungary", href: "/admin/pages/study-abroad?country=hungary" },
          { label: "Study in Greece", slug: "greece", href: "/admin/pages/study-abroad?country=greece" },
          { label: "Study in Malta", slug: "malta", href: "/admin/pages/study-abroad?country=malta" },
          { label: "Study in Cyprus", slug: "cyprus", href: "/admin/pages/study-abroad?country=cyprus" },
          { label: "Study in Ireland", slug: "ireland", href: "/admin/pages/study-abroad?country=ireland" },
          { label: "Study in Malaysia", slug: "malaysia", href: "/admin/pages/study-abroad?country=malaysia" },
          { label: "Study in Denmark", slug: "denmark", href: "/admin/pages/study-abroad?country=denmark" },
          { label: "Study in Finland", slug: "finland", href: "/admin/pages/study-abroad?country=finland" },
          { label: "Study in France", slug: "france", href: "/admin/pages/study-abroad?country=france" },
          { label: "Study in Sweden", slug: "sweden", href: "/admin/pages/study-abroad?country=sweden" },
          { label: "Study in Dubai", slug: "dubai", href: "/admin/pages/study-abroad?country=dubai" },
          { label: "Study in China", slug: "china", href: "/admin/pages/study-abroad?country=china" },
          { label: "See All Countries", slug: "countries", href: "/admin/pages/study-abroad" },
        ],
      },
      {
        label: "Inquiries",
        icon: "inbox",
        subItems: [
          { label: "Student Inquiries", href: "/admin/pages/student-inquiries" },
          { label: "Partnership", href: "/admin/pages/b2b-partnership" },
        ],
      },
      { label: "Blog", href: "/admin/pages/blog", icon: "file" },
      { label: "Contact", href: "/admin/pages/contact", icon: "file" },
    ],
  },
  {
    label: "Manage",
    items: [
      { label: "Media Library", href: "/admin/media", icon: "image" },
      { label: "Success Stories", href: "/admin/success-stories", icon: "star" },
      { label: "Testimonials", href: "/admin/testimonials", icon: "message" },
      { label: "Certificates & Partners", href: "/admin/partners", icon: "star" },
      { label: "Videos", href: "/admin/videos", icon: "video" },
      { label: "Form Submissions", href: "/admin/submissions", icon: "inbox" },
      { label: "Appointments", href: "/admin/appointments", icon: "calendar" },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Site Settings", href: "/admin/settings", icon: "settings" },
      { label: "Menus & Footer", href: "/admin/menus-footer", icon: "menu" },
      { label: "Contact & Offices", href: "/admin/contact-offices", icon: "file" },
      { label: "Social Links", href: "/admin/social-links", icon: "file" },
      { label: "SEO", href: "/admin/seo", icon: "file" },
      { label: "Admin Users", href: "/admin/admin-users", icon: "users" },
      { label: "My Profile", href: "/admin/profile", icon: "user" },
    ],
  },
];
