"use client";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { getUsers } from "../../lib/data";

const ICONS = {
  dashboard: "📊", pages: "📄", manage: "🛠️", settings: "⚙️", home: "🏠", about: "👥",
  services: "🛎️", study: "🌍", guides: "🗺️", inquiries: "✉️", courses: "📚", blog: "📰",
  contact: "📞", partners: "🤝", legal: "⚖️", shop: "🛒", media: "🖼️", stories: "🏆",
  testimonials: "💬", partnersCert: "📜", videos: "▶️", submissions: "📥", appointments: "📅",
  general: "🏷️", header: "🧭", footer: "🦶", offices: "🏢", social: "🔗", seo: "🔍", users: "👤",
  profile: "🙍",
};

const GROUPS = [
  { key: "dashboard", label: "Dashboard", icon: ICONS.dashboard, collapsible: false,
    items: [{ key: "dashboard", label: "Dashboard", icon: ICONS.home, href: "/admin/dashboard" }] },
  { key: "pages", label: "Website Pages", icon: ICONS.pages, collapsible: true,
    items: [
      { key: "home", label: "Home", icon: ICONS.home, href: "/admin/pages/home" },
      { key: "about", label: "About Us", icon: ICONS.about, sub: [
        { key: "who-we-are", label: "Who We Are", href: "/admin/pages/who-we-are" },
        { key: "team", label: "Team", href: "/admin/pages/team" },
        { key: "immigration-expert", label: "Immigration Expert", href: "/admin/pages/immigration-expert" },
      ]},
      { key: "services", label: "Our Services", icon: ICONS.services, sub: [
        { key: "services-overview", label: "Services Overview", href: "/admin/pages/services-overview" },
        { key: "training", label: "Training & Professional Development", href: "/admin/pages/training" },
        { key: "institutional", label: "Institutional Capacity Development", href: "/admin/pages/institutional" },
        { key: "health", label: "Health Awareness & Community Wellbeing", href: "/admin/pages/health" },
        { key: "women", label: "Women Empowerment & Gender Development", href: "/admin/pages/women" },
        { key: "research", label: "Research, Consultancy & Project Management", href: "/admin/pages/research" },
        { key: "international-education", label: "International Education Consultancy", href: "/admin/pages/international-education" },
      ]},
      { key: "study-abroad", label: "Study Abroad", icon: ICONS.study, sub: [
        { key: "all-countries", label: "All Countries", href: "/admin/pages/study-abroad" },
        { key: "australia", label: "Study in Australia", href: "/admin/pages/study-in-australia" },
        { key: "canada", label: "Study in Canada", href: "/admin/pages/study-in-canada" },
        { key: "china", label: "Study in China", href: "/admin/pages/study-in-china" },
        { key: "cyprus", label: "Study in Cyprus", href: "/admin/pages/study-in-cyprus" },
        { key: "denmark", label: "Study in Denmark", href: "/admin/pages/study-in-denmark" },
        { key: "dubai", label: "Study in Dubai", href: "/admin/pages/study-in-dubai" },
        { key: "finland", label: "Study in Finland", href: "/admin/pages/study-in-finland" },
        { key: "france", label: "Study in France", href: "/admin/pages/study-in-france" },
        { key: "greece", label: "Study in Greece", href: "/admin/pages/study-in-greece" },
        { key: "hungary", label: "Study in Hungary", href: "/admin/pages/study-in-hungary" },
        { key: "ireland", label: "Study in Ireland", href: "/admin/pages/study-in-ireland" },
        { key: "malaysia", label: "Study in Malaysia", href: "/admin/pages/study-in-malaysia" },
        { key: "malta", label: "Study in Malta", href: "/admin/pages/study-in-malta" },
        { key: "netherlands", label: "Study in Netherlands", href: "/admin/pages/study-in-netherlands" },
        { key: "new-zealand", label: "Study in New Zealand", href: "/admin/pages/study-in-new-zealand" },
        { key: "sweden", label: "Study in Sweden", href: "/admin/pages/study-in-sweden" },
        { key: "uk", label: "Study in UK", href: "/admin/pages/study-in-uk" },
      ]},
      { key: "country-guides", label: "Country Guides", icon: ICONS.guides, sub: [
        { key: "australia-guide", label: "Australia", href: "/admin/pages/country-australia" },
        { key: "bangladesh-guide", label: "Bangladesh", href: "/admin/pages/country-bangladesh" },
        { key: "canada-guide", label: "Canada", href: "/admin/pages/country-canada" },
        { key: "china-guide", label: "China", href: "/admin/pages/country-china" },
        { key: "new-zealand-guide", label: "New Zealand", href: "/admin/pages/country-new-zealand" },
        { key: "switzerland-guide", label: "Switzerland", href: "/admin/pages/country-switzerland" },
        { key: "uk-guide", label: "United Kingdom", href: "/admin/pages/country-uk" },
        { key: "us-guide", label: "United States", href: "/admin/pages/country-us" },
      ]},
      { key: "inquiries", label: "Inquiries", icon: ICONS.inquiries, sub: [
        { key: "student-inquiry", label: "Student Inquiry Form", href: "/admin/pages/student-inquiry" },
        { key: "partnership", label: "Partnership Form", href: "/admin/pages/partnership" },
        { key: "apply-now", label: "Apply Now", href: "/admin/pages/apply-now" },
        { key: "guidance", label: "Request for Guidance", href: "/admin/pages/guidance" },
      ]},
      { key: "courses", label: "Courses", icon: ICONS.courses, sub: [
        { key: "all-courses", label: "All Courses", href: "/admin/pages/courses" },
        { key: "course-categories", label: "Course Categories", href: "/admin/pages/course-categories" },
      ]},
      { key: "blog", label: "Blog", icon: ICONS.blog, sub: [
        { key: "all-posts", label: "All Posts", href: "/admin/blog/posts" },
        { key: "add-post", label: "Add New", href: "/admin/blog/posts/new" },
        { key: "categories", label: "Categories", href: "/admin/blog/categories" },
        { key: "tags", label: "Tags", href: "/admin/blog/tags" },
      ]},
      { key: "contact", label: "Contact", icon: ICONS.contact, href: "/admin/pages/contact" },
      { key: "partners", label: "Partners", icon: ICONS.partners, href: "/admin/pages/partners" },
      { key: "legal", label: "Legal", icon: ICONS.legal, sub: [
        { key: "privacy", label: "Privacy Policy", href: "/admin/pages/privacy" },
        { key: "terms", label: "Terms & Conditions", href: "/admin/pages/terms" },
        { key: "refund", label: "Refund Policy", href: "/admin/pages/refund" },
        { key: "return", label: "Return Policy", href: "/admin/pages/return" },
      ]},
      { key: "shop", label: "Shop", icon: ICONS.shop, sub: [
        { key: "cart", label: "Cart", href: "/admin/pages/cart" },
        { key: "checkout", label: "Checkout", href: "/admin/pages/checkout" },
      ]},
    ] },
  { key: "manage", label: "Manage", icon: ICONS.manage, collapsible: true,
    items: [
      { key: "media", label: "Media Library", icon: ICONS.media, href: "/admin/media" },
      { key: "stories", label: "Success Stories", icon: ICONS.stories, href: "/admin/stories" },
      { key: "testimonials", label: "Testimonials", icon: ICONS.testimonials, href: "/admin/testimonials" },
      { key: "partners-cert", label: "Partners & Certificates", icon: ICONS.partnersCert, href: "/admin/partners-cert" },
      { key: "videos", label: "Videos", icon: ICONS.videos, href: "/admin/videos" },
      { key: "submissions", label: "Form Submissions", icon: ICONS.submissions, href: "/admin/submissions", badge: "2" },
      { key: "appointments", label: "Appointments", icon: ICONS.appointments, href: "/admin/appointments" },
    ] },
  { key: "settings", label: "Site Settings", icon: ICONS.settings, collapsible: true,
    items: [
      { key: "general", label: "General", icon: ICONS.general, href: "/admin/settings/general" },
      { key: "header", label: "Header & Menu", icon: ICONS.header, href: "/admin/settings/header" },
      { key: "footer", label: "Footer", icon: ICONS.footer, href: "/admin/settings/footer" },
      { key: "offices", label: "Contact & Offices", icon: ICONS.offices, href: "/admin/settings/offices" },
      { key: "social", label: "Social Links", icon: ICONS.social, href: "/admin/settings/social" },
      { key: "seo", label: "SEO", icon: ICONS.seo, href: "/admin/settings/seo" },
      { key: "admin-users", label: "Admin Users", icon: ICONS.users, href: "/admin/settings/users" },
    ] },
];

const PROFILE_MENU = [
  { key: "profile", label: "My Profile", icon: ICONS.profile, href: "/admin/profile" },
  { key: "password", label: "Change Password", icon: "🔑", href: "/admin/profile/password" },
  { key: "logout", label: "Logout", icon: "🚪", href: "#" },
];

function SubLink({ sub, pathname }) {
  const active = pathname.startsWith(sub.href);
  return (
    <a
      href={sub.href}
      style={{
        display: "block", padding: "6px 10px", color: active ? "#E82030" : "#6B7280",
        textDecoration: "none", fontSize: 12, borderRadius: 4,
        background: active ? "#FDECEC" : "transparent",
        borderLeft: active ? "3px solid #E82030" : "none",
      }}
    >
      {sub.label}
    </a>
  );
}

function CategoryItem({ item, collapsed, openGroups, toggleItem, pathname }) {
  const hasSub = !!item.sub;
  const open = openGroups.has(item.key);
  const active = item.href
    ? pathname.startsWith(item.href)
    : item.sub && item.sub.some((s) => pathname.startsWith(s.href));
  return (
    <div key={item.key} style={{ marginBottom: 6 }}>
      {hasSub ? (
        <button
          onClick={() => toggleItem(item.key)}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "7px 10px",
            background: "transparent", border: "none", cursor: "pointer", fontSize: 12.5,
            color: active ? "#1B1C20" : "#4B5563", borderRadius: 6, textAlign: "left",
          }}
        >
          {item.icon}
          {!collapsed && <span style={{ flex: 1 }}>{item.label}</span>}
          <span style={{ fontSize: 10, color: "#9CA3AF" }}>{open ? "▾" : "▸"}</span>
        </button>
      ) : (
        <a
          href={item.href}
          style={{
            display: "flex", alignItems: "center", gap: 8, padding: "7px 10px",
            color: active ? "#fff" : "#4B5563", background: active ? "#E82030" : "transparent",
            textDecoration: "none", borderRadius: 6, fontSize: 12.5,
            border: active ? "none" : "1px solid transparent",
          }}
        >
          {item.icon}
          {!collapsed && <span style={{ flex: 1 }}>{item.label}</span>}
          {item.badge && (
            <span style={{ background: "#1B1C20", color: "#fff", fontSize: 10, padding: "2px 6px", borderRadius: 10, minWidth: 20, textAlign: "center" }}>{item.badge}</span>
          )}
        </a>
      )}
      {hasSub && open && (
        <div style={{ paddingLeft: collapsed ? 24 : 30, marginTop: 4 }}>
          {item.sub.map((sub) => <SubLink key={sub.key} sub={sub} pathname={pathname} />)}
        </div>
      )}
    </div>
  );
}

function GroupItem({ group, collapsed, openGroups, toggleGroup, toggleItem, pathname }) {
  const groupOpen = openGroups.has(group.key);
  const anyActive = group.items.some((i) =>
    i.href ? pathname.startsWith(i.href) : i.sub && i.sub.some((s) => pathname.startsWith(s.href)),
  );
  return (
    <div key={group.key} style={{ marginBottom: 10 }}>
      {!group.collapsible && group.items[0] && (
        <a
          href={group.items[0].href}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "8px 12px",
            background: "transparent", border: "none", cursor: "pointer", fontSize: 11, fontWeight: 700,
            textTransform: "uppercase", letterSpacing: 0.5, color: "#E82030", borderRadius: 6,
            textDecoration: "none",
          }}
        >
          {group.icon}
          {!collapsed && <span style={{ flex: 1 }}>{group.label}</span>}
        </a>
      )}
      {group.collapsible && (
        <button
          onClick={() => toggleGroup(group.key)}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "8px 12px",
            background: "transparent", border: "none", cursor: "pointer", fontSize: 11, fontWeight: 700,
            textTransform: "uppercase", letterSpacing: 0.5, color: anyActive ? "#E82030" : "#6B7280",
            borderRadius: 6,
          }}
        >
          {group.icon}
          {!collapsed && <span style={{ flex: 1 }}>{group.label}</span>}
          <span style={{ fontSize: 10, color: "#9CA3AF" }}>{groupOpen ? "▾" : "▸"}</span>
        </button>
      )}
      {group.collapsible && groupOpen && (
        <div style={{ paddingLeft: collapsed ? 0 : 16, marginTop: 4 }}>
          {group.items.map((item) => (
            <CategoryItem key={item.key} item={item} collapsed={collapsed} openGroups={openGroups} toggleItem={toggleItem} pathname={pathname} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState(new Set(["dashboard", "pages", "manage", "settings"]));
  const [profileOpen, setProfileOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const handler = () => setCollapsed(mq.matches);
    handler();
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const toggleGroup = (key) => {
    const next = new Set(openGroups);
    if (next.has(key)) next.delete(key); else next.add(key);
    setOpenGroups(next);
  };
  const toggleItem = (key) => {
    const next = new Set(openGroups);
    if (next.has(key)) next.delete(key); else next.add(key);
    setOpenGroups(next);
  };
  const handleLogout = (e) => {
    e.preventDefault();
    if (window.confirm("Are you sure you want to log out?")) {
      localStorage.removeItem("admin_user");
      router.replace("/admin/login");
    }
  };

  const users = getUsers();
  const avatarName = (users[0] && users[0].name) ? users[0].name[0] : "A";

  return (
    <aside
      className="admin-sidebar"
      style={{ width: collapsed ? 64 : 270, transition: "width 0.2s ease", overflow: collapsed ? "hidden" : "auto" }}
    >
      <div className="sidebar-inner" style={{ padding: collapsed ? 0 : 16, minWidth: collapsed ? 64 : 270 }}>
        {!collapsed && (
          <>
            <div className="brand" style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px" }}>
              <div className="brand-mark" style={{ width: 32, height: 32, borderRadius: 6, background: "#E82030", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#fff" }}>W</div>
              <div className="brand-text" style={{ fontWeight: 700, fontSize: 16, color: "#1B1C20" }}>Western Admin</div>
            </div>
            <div className="search-wrap" style={{ margin: "12px 16px" }}>
              <input
                className="search-input"
                type="text"
                placeholder="Search pages"
                style={{
                  width: "100%", padding: "8px 12px", border: "1px solid #D5D8DF", borderRadius: 6,
                  background: "#fff", fontSize: 13, color: "#1B1C20", boxSizing: "border-box",
                }}
              />
            </div>
          </>
        )}
        <nav className="groups" style={{ padding: collapsed ? "8px 0" : "0 16px" }}>
          {GROUPS.map((group) => (
            <GroupItem
              key={group.key}
              group={group}
              collapsed={collapsed}
              openGroups={openGroups}
              toggleGroup={toggleGroup}
              toggleItem={toggleItem}
              pathname={pathname}
            />
          ))}
        </nav>
      </div>

      <div
        className="sidebar-footer"
        style={{ padding: collapsed ? "12px 8px" : "16px", borderTop: collapsed ? "none" : "1px solid #E5E7EB", marginTop: collapsed ? 0 : "auto" }}
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            width: "100%", padding: collapsed ? 6 : 8, background: "transparent", border: "1px solid #D5D8DF",
            borderRadius: 6, cursor: "pointer", fontSize: collapsed ? 18 : 12, color: "#6B7280",
            display: "flex", alignItems: "center", justifyContent: "center", gap: collapsed ? 0 : 8,
          }}
        >
          {collapsed ? "↪" : "↩ Collapse"}
        </button>

        {!collapsed && (
          <>
            <div className="divider" style={{ height: 1, background: "#E5E7EB", margin: "12px 0" }} />
            <div className="profile-row" style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", onClick: () => setProfileOpen(!profileOpen) }}>
              <div className="avatar" style={{ width: 32, height: 32, borderRadius: "50%", background: "#E82030", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14 }}>{avatarName}</div>
              <div className="profile-info" style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#1B1C20" }}>Admin User</div>
                <div style={{ fontSize: 11, color: "#6B7280" }}>Super Admin</div>
              </div>
              <span style={{ fontSize: 10, color: "#9CA3AF" }}>{profileOpen ? "▲" : "▼"}</span>
            </div>
            {profileOpen && (
              <div className="profile-menu" style={{ marginTop: 8, padding: 8, background: "#fff", border: "1px solid #E5E7EB", borderRadius: 6, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
                {PROFILE_MENU.map((m) =>
                  m.key === "logout" ? (
                    <button key={m.key} onClick={handleLogout} style={{ width: "100%", textAlign: "left", padding: "7px 10px", background: "transparent", border: "none", cursor: "pointer", fontSize: 12.5, color: "#DC2626", borderRadius: 4, display: "flex", alignItems: "center", gap: 8 }}>
                      {m.icon} {m.label}
                    </button>
                  ) : (
                    <a key={m.key} href={m.href} onClick={() => setProfileOpen(false)} style={{ display: "block", padding: "7px 10px", color: "#4B5563", textDecoration: "none", fontSize: 12.5, borderRadius: 4, display: "flex", alignItems: "center", gap: 8 }}>
                      {m.icon} {m.label}
                    </a>
                  )
                )}
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
