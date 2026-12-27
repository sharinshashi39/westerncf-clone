"use client";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAdminAuth } from "./AdminAuthProvider";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, loading, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!session) {
      if (pathname !== "/admin/login") {
        router.replace("/admin/login");
      }
      return;
    }
    if (pathname === "/admin/login") {
      router.replace("/admin");
      return;
    }
  }, [session, loading, router, pathname]);

  useEffect(() => {
    const openSidebar = () => setSidebarOpen(true);
    const closeSidebar = () => setSidebarOpen(false);
    window.addEventListener("open-sidebar", openSidebar);
    window.addEventListener("close-sidebar", closeSidebar);
    return () => {
      window.removeEventListener("open-sidebar", openSidebar);
      window.removeEventListener("close-sidebar", closeSidebar);
    };
  }, []);

  if (loading) return null;

  // Not logged in but on /admin/login: render the login form (children)
  if (!session) {
    return <>{children}</>;
  }

  return (
    <div className="admin-shell">
      <div className="sidebar-drawer-backdrop" onClick={() => setSidebarOpen(false)} />
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} session={session} onLogout={logout} />
      <div className="admin-main">
        <AdminTopbar session={session} onLogout={logout} />
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
