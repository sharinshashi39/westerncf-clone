import Link from "next/link";
import { getPages, getSubmissions, getAppointments, getSettings } from "../../../lib/data";

export default function DashboardPage() {
  const pages = getPages();
  const submissions = getSubmissions();
  const appointments = getAppointments();
  const settings = getSettings();

  const unread = submissions.filter((s) => s.status === "unread").length;
  const recent = [...pages].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 16, marginBottom: 24 }}>
        <StatCard label="Pages" value={pages.length} icon="📄" href="/admin/pages/home" />
        <StatCard label="Submissions (unread)" value={unread} icon="📥" href="/admin/submissions" accent />
        <StatCard label="Appointments" value={appointments.length} icon="📅" href="/admin/appointments" />
        <StatCard label="Site" value={settings.siteName} icon="🏷️" href="/admin/settings/general" />
      </div>

      <div style={{ display: "flex", flexDirection: "row", gap: 16 }}>
        <section style={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: 8, padding: 16, display: "flex", flexDirection: "column", gap: 10, minWidth: 260 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "space-between" }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: "#1B1C20" }}>Recent submissions</div>
            <Link href="/admin/submissions" style={{ fontSize: 12.5, color: "#E82030", fontWeight: 600 }}>View all →</Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {submissions.slice(0, 5).map((s) => (
              <div key={s._id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid #F3F4F6" }}>
                <div style={{ fontSize: 13, color: "#1B1C20" }}>{s.name}</div>
                <div style={{ flex: 1, fontSize: 12, color: "#6B7280" }}>{s.email}</div>
                <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 10, background: s.status === "unread" ? "#FDECEC" : "#EEF4FF", color: s.status === "unread" ? "#B91C1C" : "#2563EB" }}>{s.status}</span>
              </div>
            ))}
            {submissions.length === 0 && <div style={{ fontSize: 13, color: "#6B7280" }}>No submissions yet.</div>}
          </div>
        </section>

        <section style={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: 8, padding: 16, display: "flex", flexDirection: "column", gap: 10, minWidth: 260 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "space-between" }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: "#1B1C20" }}>Recently edited pages</div>
            <Link href="/admin/pages/home" style={{ fontSize: 12.5, color: "#E82030", fontWeight: 600 }}>View all →</Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {recent.map((p) => (
              <Link key={p._id} href={"/admin/pages/" + p.slug} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid #F3F4F6", textDecoration: "none", color: "#4B5563" }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#1B1C20" }}>{p.title}</div>
                <div style={{ flex: 1, fontSize: 12, color: "#6B7280", overflow: "hidden", textOverflow: "ellipsis" }}>{p.slug}</div>
                <span style={{ fontSize: 11, color: "#9CA3AF" }}>{p.status}</span>
              </Link>
            ))}
            {recent.length === 0 && <div style={{ fontSize: 13, color: "#6B7280" }}>No pages yet.</div>}
          </div>
        </section>
      </div>

      <section style={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: 8, padding: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: "#1B1C20", marginBottom: 12 }}>Quick actions</div>
        <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          <QuickAction label="Edit Home page" icon="🏠" href="/admin/pages/home" />
          <QuickAction label="Add blog post" icon="📰" href="/admin/blog/posts/new" />
          <QuickAction label="Change phone number" icon="📞" href="/admin/settings/header" />
          <QuickAction label="Edit contact page" icon="📞" href="/admin/pages/contact" />
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, icon, href, accent }) {
  return (
    <a href={href} style={{ textDecoration: "none" }}>
      <div style={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: 8, padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minWidth: 160 }}>
        <div>
          <div style={{ fontSize: 12, color: "#6B7280" }}>{label}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#1B1C20" }}>{value}</div>
        </div>
        <div style={{ width: 34, height: 34, borderRadius: 8, background: accent ? "#FDECEC" : "#EEF4FF", color: accent ? "#B91C1C" : "#1B1C20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{icon}</div>
      </div>
    </a>
  );
}

function QuickAction({ label, icon, href }) {
  return (
    <a href={href} style={{ textDecoration: "none" }}>
      <button style={{ width: "100%", padding: 12, background: "#fff", border: "1px solid #E5E7EB", borderRadius: 8, textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "#1B1C20" }}>
        {icon} {label}
      </button>
    </a>
  );
}
