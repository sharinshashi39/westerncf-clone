'use client';
import { useState } from 'react';
import MediaPickerModal from './MediaPickerModal';

const EMPTY_ITEM = {
  _id: '',
  title: '',
  subtitle: '',
  description: '',
  image: '',
  link: '',
  order: 1,
  visible: true,
};

export default function ItemsManagerView({ type, heading, subtitle, items, onRefresh }) {
  const [editing, setEditing] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (!editing?.title?.trim()) return;
    const isNew = !editing._id;
    const r = await fetch('/api/items', {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...editing, type, order: Number(editing.order || 0) }),
    });
    if (r.ok) {
      setEditing(null);
      onRefresh();
    }
  }

  async function toggleVisible(item) {
    await fetch('/api/items', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id: item._id, visible: !(item.visible !== false) }),
    });
    onRefresh();
  }

  async function remove(item) {
    if (!confirm(`Delete "${item.title}"?`)) return;
    await fetch('/api/items?id=' + encodeURIComponent(item._id), { method: 'DELETE' });
    onRefresh();
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="m-0 text-[24px] font-bold text-gray-900">{heading}</h1>
          <p className="m-0 mt-1 text-[13px] text-gray-500">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_ITEM, order: items.length + 1 })}
          className="px-4 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer"
        >
          + Add new
        </button>
      </header>

      <div className="bg-white rounded-xl border border-solid border-gray-200 p-5">
        {items.length === 0 ? (
          <p className="text-gray-500 m-0">
            No custom items added yet. Click &ldquo;+ Add new&rdquo; to create one.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((it) => {
              const src = it.image ? (it.image.startsWith('/') ? it.image : '/' + it.image) : '';
              return (
                <div key={it._id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-[240px]">
                    {src && (
                      <img
                        src={src}
                        alt={it.title}
                        className="w-14 h-14 rounded-lg object-cover bg-gray-100 shrink-0"
                      />
                    )}
                    <div>
                      <div className="font-semibold text-gray-900">{it.title}</div>
                      <div className="text-[12px] text-gray-500">
                        {it.subtitle || it.link || '—'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] text-gray-500">#{it.order ?? 0}</span>
                    <button
                      type="button"
                      onClick={() => toggleVisible(it)}
                      className={`px-2.5 py-1 rounded-lg text-[12px] font-semibold border-0 cursor-pointer ${
                        it.visible !== false
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {it.visible !== false ? 'Visible' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...EMPTY_ITEM, ...it })}
                      className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12.5px] font-medium border-0 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(it)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-[12.5px] font-medium border-0 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={save}
            className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="m-0 text-[17px] font-bold text-gray-900">
                {editing._id ? 'Edit Item' : 'Add New Item'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-3 py-1 rounded-lg bg-gray-100 text-gray-700 border-0 cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Title *
              </span>
              <input
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>

            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Subtitle / Category / Country
              </span>
              <input
                value={editing.subtitle || ''}
                onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>

            <div>
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Image / Thumbnail
              </span>
              <div className="flex items-center gap-2">
                <input
                  value={editing.image || ''}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  placeholder="/uploads/... or assets/img/..."
                  className="flex-1 px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12.5px] font-medium border-0 cursor-pointer"
                >
                  Choose / Upload
                </button>
              </div>
            </div>

            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Link / Video URL
              </span>
              <input
                value={editing.link || ''}
                onChange={(e) => setEditing({ ...editing, link: e.target.value })}
                placeholder="https://... or blog-post-....html"
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>

            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Description / Summary
              </span>
              <textarea
                rows={3}
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>

            <div className="flex items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-[13px]">
                Order
                <input
                  type="number"
                  value={editing.order ?? 1}
                  onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-solid border-gray-300 text-[13px]"
                />
              </label>
              <label className="flex items-center gap-2 text-[13px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.visible !== false}
                  onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                />
                Visible on website
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-[13px] font-medium border-0 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer"
              >
                Save item
              </button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => setEditing((prev) => (prev ? { ...prev, image: url } : prev))}
      />
    </div>
  );
}
