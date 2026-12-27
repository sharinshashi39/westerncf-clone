'use client';
import LookupManager from '../../../components/admin/LookupManager';
import { api } from '../../../lib/api';

export default function WritersPage() {
  return <LookupManager title="Writers" itemLabel="Writer" listFn={api.listWriters} saveFn={api.saveWriter} deleteFn={api.deleteWriter}
    extraFields={[{ key: 'bio', label: 'Bio (optional)' }, { key: 'photo', label: 'Photo URL (optional)' }]} />;
}
