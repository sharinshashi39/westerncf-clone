"use client";
import AdminIcon from "../AdminIcon";

export default function AdminPlaceholder({ title }) {
  return (
    <div className="admin-card placeholder-card">
      <h2 style={{ fontSize: 20, fontWeight: 600, margin: "0 0 8px", color: "var(--text-primary)" }}>{title}</h2>
      <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 16px" }}>
        Full editing workflow will be built in Phase 2.
      </p>
      <div className="placeholder-wireframe">
        <div className="placeholder-wireframe-line" />
        <div className="placeholder-wireframe-line medium" />
        <div className="placeholder-wireframe-line short" />
        <div className="placeholder-wireframe-line" />
        <div className="placeholder-wireframe-line medium" />
      </div>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 6, background: "#FEF3C7", color: "#B45309", fontSize: 12, fontWeight: 600 }}>
        <AdminIcon name="settings" size={14} />
        Coming soon — Layout placeholder
      </div>
    </div>
  );
}
