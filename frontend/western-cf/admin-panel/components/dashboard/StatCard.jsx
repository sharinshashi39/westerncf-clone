import AdminIcon from "../AdminIcon";

export default function StatCard({ label, value, trend, trendDir, icon, iconBg, iconColor }) {
  return (
    <div className="kpi-card">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div className="kpi-icon" style={{ background: iconBg, color: iconColor }}>
          <AdminIcon name={icon} size={18} strokeWidth={1.75} />
        </div>
        <span className={`kpi-trend ${trendDir}`}>
          <AdminIcon name={trendDir === "up" ? "arrow-up" : "arrow-down"} size={12} strokeWidth={2} />
          {trend}
        </span>
      </div>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
      </div>
      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>vs last month</div>
    </div>
  );
}
