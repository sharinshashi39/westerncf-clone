"use client";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import Login from "./Login";

export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(() => {
    if (typeof window === "undefined") return null;
    const u = localStorage.getItem("admin_user");
    return u ? JSON.parse(u) : null;
  });

  useEffect(() => {
    const isLogin = pathname === "/admin/login";
    if (!user && !isLogin) router.replace("/admin/login");
    if (user && isLogin) router.replace("/admin/dashboard");
  }, [user, pathname, router]);

  const handleLogin = (u) => {
    localStorage.setItem("admin_user", JSON.stringify(u));
    setUser(u);
    router.replace("/admin/dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_user");
    setUser(null);
    router.replace("/admin/login");
  };

  if (pathname === "/admin/login") {
    return <Login onLogin={handleLogin} />;
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="admin-shell" style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar />
      <div className="admin-body" style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
        <header className="admin-topbar" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", background: "#fff", borderBottom: "1px solid #E5E7EB", position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              className="mobile-menu"
              onClick={() => {}}
              style={{ display: "none", alignItems: "center", justifyContent: "center", width: 34, height: 34, background: "#F4F5F7", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 16, color: "#1B1C20" }}
            >
              ☰
            </button>
            <h1 className="page-title" style={{ fontSize: 18, fontWeight: 700, color: "#1B1C20", margin: 0 }}>
              {pathname.replace("/admin/", "").replace(/\//g, " › ").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Dashboard"}
            </h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              className="btn-logout"
              onClick={handleLogout}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", background: "#E82030", color: "#fff", border: "none", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}
            >
              🚪 Logout
            </button>
          </div>
        </header>
        <main className="admin-content" style={{ flex: 1, overflow: "auto", padding: 24, background: "#F4F5F7" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
