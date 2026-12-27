import "../../admin-panel/styles/admin.css";
import AdminAuthProvider from "../../admin-panel/components/AdminAuthProvider";
import AdminShell from "../../admin-panel/components/AdminShell";

export default function AdminLayout({ children }) {
  return (
    <div id="admin-root">
      <AdminAuthProvider>
        <AdminShell>{children}</AdminShell>
      </AdminAuthProvider>
    </div>
  );
}
