'use client';
import { useParams } from 'next/navigation';
import PagesManager from '../../../../../components/PagesManager';

export default function GroupPage() {
  const params = useParams();
  const raw = params.group;
  let group = raw;
  if (typeof raw === 'string') {
    try { group = decodeURIComponent(raw); } catch { group = raw; }
  }
  return <PagesManager group={group} title={group || 'Group'} />;
}