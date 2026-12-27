"use client";
import { useState } from "react";
import StatusPill from "../ui/StatusPill";
import AdminIcon from "../AdminIcon";

export default function RecentApplicationsTable({ rows }) {
  const [openMenu, setOpenMenu] = useState(null);

  return (
    <div className="admin-card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Recent Applications & Inquiries</h3>
          <p className="card-subtitle">Latest submissions from prospective students</p>
        </div>
        <button className="text-link">View all</button>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Destination</th>
              <th>Program / Type</th>
              <th>Status</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="avatar avatar-sm">{r.studentName.split(" ").map((n) => n[0]).join("")}</div>
                    <div>
                      <div style={{ fontWeight: 500, color: "var(--text-primary)" }}>{r.studentName}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{r.email}</div>
                    </div>
                  </div>
                </td>
                <td>{r.destination}</td>
                <td>
                  <div>{r.program}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{r.type}</div>
                </td>
                <td><StatusPill status={r.status} /></td>
                <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{r.createdAt}</td>
                <td>
                  <div style={{ position: "relative" }}>
                    <button className="topbar-icon-btn" style={{ width: 28, height: 28, border: "none" }} onClick={() => setOpenMenu(openMenu === r._id ? null : r._id)}>
                      <AdminIcon name="more" size={14} />
                    </button>
                    {openMenu === r._id && (
                      <div className="popover" style={{ minWidth: 120, right: 0 }}>
                        <button className="popover-item" onClick={() => setOpenMenu(null)}>View</button>
                        <button className="popover-item" onClick={() => setOpenMenu(null)}>Edit</button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
