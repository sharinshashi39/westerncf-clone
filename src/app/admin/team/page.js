import { redirect } from 'next/navigation';

// Team management lives inside the Team page editor (About Us -> Team).
export default function TeamRedirectPage() {
  redirect('/admin/pages/team');
}
