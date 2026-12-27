'use client';
import LookupManager from '../../../components/admin/LookupManager';
import { api } from '../../../lib/api';

export default function TagsPage() {
  return <LookupManager title="Tags" itemLabel="Tag" listFn={api.listTags} saveFn={api.saveTag} deleteFn={api.deleteTag} />;
}
