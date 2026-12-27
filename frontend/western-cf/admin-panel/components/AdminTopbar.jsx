"use client";
import { useState, useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import AdminIcon from "./AdminIcon";
import Modal from "./ui/Modal";

export default function AdminTopbar({ session, onLogout }) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);
  const [toast, setToast] = useState("");
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const crumbs = pathname.split("/").filter(Boolean).map((s) => s.replace(/-/g, " "));

  const handleViewWebsite = () => {
    window.open("/", "_blank", "noopener");
  };

  const handleMenuAction = (action) => {
    setMenuOpen(false);
    if (action === "profile") router.push("/admin/profile");
    if (action === "password") setToast("Password change connects to live backend once MONGODB_URI is set");
    if (action === "logout") setLogoutModal(true);
  };

  const confirmLogout = async () => {
    setLogoutModal(false);
    await onLogout();
    setToast("Signed out");
    router.push("/admin/login");
  };

  return (
    <div ref={menuRef}>
      <header className="admin-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="topbar-hamburger" onClick={() => window.dispatchEvent(new CustomEvent("open-sidebar"))}>
            <AdminIcon name="menu" size={18} />
          </button>
          <span className="topbar-breadcrumb">
            Home / <span>{crumbs.join(" › ") || "Dashboard"}</span>
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="btn btn-secondary" onClick={handleViewWebsite}>
            <AdminIcon name="external" size={14} /> View website
          </button>
          <div style={{ position: "relative", opacity: 0.5, cursor: "default" }} title="Notifications require live backend">
            <button className="topbar-icon-btn" disabled>
              <AdminIcon name="bell" size={18} />
            </button>
          </div>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 10px",
              borderRadius: 6,
              border: "1px solid var(--border)",
              background: "#fff",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
              {session.initials || session.name.split(" ").map((n) => n[0]).join("")}
            </div>
            <div className="topbar-profile-name" style={{ textAlign: "left" }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)", lineHeight: 1.2 }}>{session.name}</div>
              <div style={{ fontSize: 10, color: "var(--text-muted)", lineHeight: 1.2 }}>
                {String(session.role || "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </div>
            </div>
            <AdminIcon name="chevron-down" size={12} />
          </button>
          {menuOpen && (
            <div className="popover">
              <div className="popover-header">
                <strong>{session.name}</strong>
                <span>{session.role}</span>
              </div>
              <button className="popover-item" onClick={() => handleMenuAction("profile")}>
                <AdminIcon name="user" size={14} /> My Profile
              </button>
              <button className="popover-item" onClick={() => handleMenuAction("password")}>
                <AdminIcon name="lock" size={14} /> Change Password
              </button>
              <div className="popover-divider" />
              <button className="popover-item" onClick={() => handleMenuAction("logout")} style={{ color: "#B91C1C" }}>
                <AdminIcon name="logout" size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </header>
      <Modal
        open={logoutModal}
        title="Log out of Western Admin?"
        message="You will be returned to the login screen."
        confirmLabel="Log out"
        cancelLabel="Cancel"
        onConfirm={confirmLogout}
        onCancel={() => setLogoutModal(false)}
      />
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
