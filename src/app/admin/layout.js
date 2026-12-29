import AdminLayoutClient from '@/components/admin/AdminLayoutClient';
import './admin.css';

export const metadata = {
  title: 'Admin — Western Consulting Firm',
  description: 'Western Consulting Firm CMS Admin',
};

export default function AdminLayout({ children }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
