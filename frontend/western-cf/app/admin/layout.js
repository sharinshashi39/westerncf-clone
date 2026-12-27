import AdminLayoutClient from './AdminLayoutClient';

export const metadata = {
  title: 'Admin — Western Consulting Firm',
  description: 'Western Consulting Firm CMS Admin',
};

export default function AdminLayout({ children }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
