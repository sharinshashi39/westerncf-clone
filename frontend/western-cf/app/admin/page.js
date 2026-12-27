"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AdminIcon from "../../admin-panel/components/AdminIcon";
import { getLeads, getPages } from "../../admin-panel/lib/auth";
import StatusPill from "../../admin-panel/components/ui/StatusPill";

function fmtDate(iso) {
  try {
    return new Date(iso || Date.now()).toLocaleDateString();
  } catch {
    return "—";
  }
}

export default function DashboardPage() {
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [leadsRes, pagesRes] = await Promise.all([getLeads(), getPages()]);
        if (!mounted) return;
        if (leadsRes.ok) setLeads(leadsRes.data || []);
        if (pagesRes.ok) setPages(pagesRes.data || []);
      } catch (err) {
        setError(err.message || "Failed to load dashboard data");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const totalLeads = leads.length;
  const newLeads = leads.filter((l) => l.status === "New").length;
  const publishedPages = pages.filter((p) => p.published).length;
  const draftPages = pages.filter((p) => !p.published && p.draft).length;

  if (loading) {
    return (
      <div className="admin-card" style={{ padding: 40, textAlign: "center" }}>
        <p style={{ color: "var(--text-secondary)" }}>Loading dashboard…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-card" style={{ padding: 40, textAlign: "center" }}>
        <p style={{ color: "#B91C1C" }}>{error}</p>
        <button className="btn btn-primary" onClick={() => router.push("/admin/login")} style={{ marginTop: 12 }}>
          Sign in again
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">Inquiries, applications and site content at a glance</p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div className="kpi-icon" style={{ background: "rgba(232,32,48,0.1)", color: "#E82030" }}>
              <AdminIcon name="inbox" size={18} strokeWidth={1.75} />
            </div>
            <span className={`kpi-trend ${newLeads >= 0 ? "up" : "down"}`}>
              <AdminIcon name="arrow-up" size={12} strokeWidth={2} />
              +{newLeads} new
            </span>
          </div>
          <div>
            <div className="kpi-label">New Inquiries</div>
            <div className="kpi-value">{totalLeads}</div>
          </div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>from /api/leads</div>
        </div>

        <div className="kpi-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div className="kpi-icon" style={{ background: "rgba(29,78,216,0.1)", color: "#1D4ED8" }}>
              <AdminIcon name="file" size={18} strokeWidth={1.75} />
            </div>
            <span className="kpi-trend up">
              <AdminIcon name="arrow-up" size={12} strokeWidth={2} />
              Published
            </span>
          </div>
          <div>
            <div className="kpi-label">Pages Published</div>
            <div className="kpi-value">{publishedPages}</div>
          </div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>from /api/pages</div>
        </div>

        <div className="kpi-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div className="kpi-icon" style={{ background: "rgba(21,128,61,0.1)", color: "#15803D" }}>
              <AdminIcon name="file" size={18} strokeWidth={1.75} />
            </div>
            <span className="kpi-trend up">
              <AdminIcon name="arrow-up" size={12} strokeWidth={2} />
              Drafts
            </span>
          </div>
          <div>
            <div className="kpi-label">Pages in Draft</div>
            <div className="kpi-value">{draftPages}</div>
          </div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>unpublished edits</div>
        </div>

        <div className="kpi-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div className="kpi-icon" style={{ background: "rgba(185,28,28,0.1)", color: "#B91C1C" }}>
              <AdminIcon name="calendar" size={18} strokeWidth={1.75} />
            </div>
            <span className="kpi-trend down">
              <AdminIcon name="arrow-down" size={12} strokeWidth={2} />
              Unread
            </span>
          </div>
          <div>
            <div className="kpi-label">Unread Submissions</div>
            <div className="kpi-value">{newLeads}</div>
          </div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{newLeads > 0 ? "Form Submissions" : "No unread submissions"}</div>
        </div>
      </div>

      <div className="content-grid">
        <div style={{ minWidth: 0 }}>
          <div className="admin-card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Recent Submissions</h3>
                <p className="card-subtitle">Latest form submissions from the website</p>
              </div>
              <Link href="/admin/submissions" className="text-link">View all</Link>
            </div>
            {leads.length === 0 ? (
              <div style={{ padding: 32, textAlign: "center", color: "var(--text-muted)" }}>
                <AdminIcon name="inbox" size={32} style={{ opacity: 0.3, display: "block", margin: "0 auto 12px" }} />
                <p>No submissions yet.</p>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Form</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.slice(0, 8).map((l) => (
                      <tr key={l._id}>
                        <td>
                          <div style={{ fontWeight: 500, color: "var(--text-primary)" }}>{l.formType || "Contact form"}</div>
                          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{l.page || "—"}</div>
                        </td>
                        <td><StatusPill status={l.status || "New"} /></td>
                        <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{fmtDate(l.createdAt)}</td>
                        <td>
                          <button className="topbar-icon-btn" style={{ width: 28, height: 28, border: "none" }}>
                            <AdminIcon name="more" size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="admin-card" style={{ marginTop: 20 }}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Recently Edited Pages</h3>
                <p className="card-subtitle">Pages with draft or published changes</p>
              </div>
            </div>
            {pages.length === 0 ? (
              <div style={{ padding: 32, textAlign: "center", color: "var(--text-muted)" }}>
                <p>No pages found.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                {pages.slice(0, 6).map((p) => (
                  <div key={p.slug} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="avatar avatar-sm" style={{ background: "var(--canvas)", color: "var(--text-secondary)" }}>
                        {p.slug.split("-").map((n) => n[0]).join("").toUpperCase()}
                      </span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>{p.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{p.published ? "Published" : p.draft ? "Unpublished changes" : "Not published"}</div>
                      </div>
                    </div>
                    <Link href={`/admin/pages/${p.slug}`} className="text-link">Edit</Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="side-rail">
          <div className="admin-card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Top Study Destinations</h3>
                <p className="card-subtitle">Placeholder — connect destinations data</p>
              </div>
            </div>
            <div style={{ padding: 24, textAlign: "center", color: "var(--text-muted)" }}>
              <p>No destination data configured yet.</p>
            </div>
          </div>

          <div className="admin-card" style={{ marginTop: 20 }}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Visa Status Funnel</h3>
                <p className="card-subtitle">Placeholder — connect visa data</p>
              </div>
            </div>
            <div style={{ padding: 24, textAlign: "center", color: "var(--text-muted)" }}>
              <p>No funnel data configured yet.</p>
            </div>
          </div>

          <div className="admin-card" style={{ marginTop: 20 }}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Quick Actions</h3>
                <p className="card-subtitle">Common admin tasks</p>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "0 4px 4px" }}>
              <Link href="/admin/pages/index" className="quick-action">
                <span className="quick-action-icon"><AdminIcon name="layout" size={16} /></span>
                Edit Home page
              </Link>
              <Link href="/admin/settings" className="quick-action">
                <span className="quick-action-icon"><AdminIcon name="settings" size={16} /></span>
                Site Settings
              </Link>
              <Link href="/admin/submissions" className="quick-action">
                <span className="quick-action-icon"><AdminIcon name="inbox" size={16} /></span>
                Form Submissions
              </Link>
              <Link href="/admin/admin-users" className="quick-action">
                <span className="quick-action-icon"><AdminIcon name="users" size={16} /></span>
                Admin Users
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
