'use client';
import { AuthProvider } from './AuthProvider';
import AdminShell from './AdminShell';

export default function AdminLayoutClient({ children }) {
  return (
    <AuthProvider>
      <AdminShell>{children}</AdminShell>
    </AuthProvider>
  );
}
