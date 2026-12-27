"use client";
import { useRouter } from "next/navigation";
import AdminIcon from "../AdminIcon";

export default function QuickActions({ actions }) {
  const router = useRouter();
  return (
    <div className="admin-card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Quick Actions</h3>
          <p className="card-subtitle">Common tasks</p>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {actions.map((a) => (
          <button key={a.label} className="quick-action" onClick={() => router.push(a.href)}>
            <span className="quick-action-icon">
              <AdminIcon name={a.icon} size={16} />
            </span>
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
}
