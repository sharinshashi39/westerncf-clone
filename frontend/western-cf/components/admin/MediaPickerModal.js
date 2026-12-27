'use client';
import { useEffect, useState } from 'react';

export default function MediaPickerModal({ open, onClose, onSelect }) {
  const [media, setMedia] = useState({ uploads: [], assets: [] });
  const [tab, setTab] = useState('uploads');
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);

  async function load() {
    const r = await fetch('/api/media');
    if (r.ok) setMedia(await r.json());
  }

  useEffect(() => {
    if (open) load();
  }, [open]);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const r = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await r.json();
      if (r.ok && json.url) {
        await load();
        onSelect(json.url);
        onClose();
      } else {
        alert(json.error || 'Upload failed');
      }
    } finally {
      setUploading(false);
    }
  }

  if (!open) return null;

  const list = (tab === 'uploads' ? media.uploads : media.assets).filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-3">
          <h3 className="m-0 text-[16px] font-bold text-gray-900">Choose or Upload Image</h3>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 border-0 cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="px-5 py-3 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3 bg-gray-50">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('uploads')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium border-0 cursor-pointer ${
                tab === 'uploads' ? 'bg-brand text-white' : 'bg-white text-gray-700'
              }`}
            >
              Uploaded ({media.uploads.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('assets')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium border-0 cursor-pointer ${
                tab === 'assets' ? 'bg-brand text-white' : 'bg-white text-gray-700'
              }`}
            >
              Site Assets ({media.assets.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search image name…"
              className="px-3 py-1.5 rounded-lg border border-solid border-gray-300 text-[13px]"
            />
            <label className="px-3 py-1.5 rounded-lg bg-brand text-white text-[13px] font-semibold cursor-pointer">
              {uploading ? 'Uploading…' : '+ Upload image'}
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          {list.length === 0 ? (
            <p className="col-span-full text-center text-gray-500 py-8 m-0">No images found.</p>
          ) : (
            list.map((img) => {
              const previewSrc = img.url.startsWith('/') ? img.url : '/' + img.url;
              return (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => {
                    onSelect(img.url);
                    onClose();
                  }}
                  className="group text-left bg-white border border-solid border-gray-200 hover:border-brand rounded-xl p-2 cursor-pointer transition"
                >
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-1.5 flex items-center justify-center">
                    <img
                      src={previewSrc}
                      alt={img.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-[11.5px] text-gray-700 truncate font-medium">{img.name}</div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
