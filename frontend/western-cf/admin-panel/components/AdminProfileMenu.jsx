"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminIcon from "./AdminIcon";
import { loggedInAdmin } from "../lib/data/dashboard.mock";
import Modal from "./ui/Modal";
import Toast from "./ui/Toast";

export default function AdminProfileMenu({ admin, onLogout }) {
  const [open, setOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [toast, setToast] = useState("");
  const ref = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleAction = (action) => {
    setOpen(false);
    if (action === "profile") router.push("/admin/profile");
    if (action === "password") setToast("Password change will be connected in Phase 2");
    if (action === "logout") setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    setShowLogoutModal(false);
    setToast("Authentication will be connected in Phase 2");
    onLogout();
  };

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(!open)}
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
        <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{admin.initials}</div>
        <div className="topbar-profile-name" style={{ textAlign: "left" }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)", lineHeight: 1.2 }}>{admin.name}</div>
          <div style={{ fontSize: 10, color: "var(--text-muted)", lineHeight: 1.2 }}>{admin.role}</div>
        </div>
        <AdminIcon name="chevron-down" size={12} />
      </button>
      {open && (
        <div className="popover">
          <div className="popover-header">
            <strong>{admin.name}</strong>
            <span>{admin.email}</span>
          </div>
          <button className="popover-item" onClick={() => handleAction("profile")}>
            <AdminIcon name="user" size={14} /> My Profile
          </button>
          <button className="popover-item" onClick={() => handleAction("password")}>
            <AdminIcon name="lock" size={14} /> Change Password
          </button>
          <div className="popover-divider" />
          <button className="popover-item" onClick={() => handleAction("logout")} style={{ color: "#B91C1C" }}>
            <AdminIcon name="logout" size={14} /> Logout
          </button>
        </div>
      )}
      <Modal
        open={showLogoutModal}
        title="Log out of Western Admin?"
        message="You will be returned to the login screen."
        confirmLabel="Log out"
        cancelLabel="Cancel"
        danger
        onConfirm={confirmLogout}
        onCancel={() => setShowLogoutModal(false)}
      />
      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}
