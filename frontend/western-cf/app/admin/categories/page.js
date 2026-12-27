'use client';
import LookupManager from '../../../components/admin/LookupManager';
import { api } from '../../../lib/api';

export default function CategoriesPage() {
  return <LookupManager title="Categories" itemLabel="Category" listFn={api.listCategories} saveFn={api.saveCategory} deleteFn={api.deleteCategory}
    extraFields={[{ key: 'slug', label: 'Slug (auto from name if empty)' }]} />;
}
