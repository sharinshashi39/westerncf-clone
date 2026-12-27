'use client';
import { useEffect, useState } from 'react';

export default function MediaLibraryView() {
  const [media, setMedia] = useState({ uploads: [], assets: [] });
  const [tab, setTab] = useState('uploads');
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);

  async function load() {
    const r = await fetch('/api/media');
    if (r.ok) setMedia(await r.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const r = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await r.json();
      if (!r.ok) alert(json.error || 'Upload failed');
      await load();
    } finally {
      setUploading(false);
    }
  }

  async function removeUpload(name) {
    if (!confirm(`Delete ${name}?`)) return;
    const r = await fetch('/api/media?name=' + encodeURIComponent(name), { method: 'DELETE' });
    if (r.ok) await load();
  }

  function copyPath(url) {
    navigator.clipboard?.writeText(url);
    alert('Copied: ' + url);
  }

  const list = (tab === 'uploads' ? media.uploads : media.assets).filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="m-0 text-[24px] font-bold text-gray-900">Media Library</h1>
          <p className="m-0 mt-1 text-[13px] text-gray-500">
            Upload new images or copy paths from existing website assets.
          </p>
        </div>
        <label className="px-4 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold cursor-pointer hover:bg-red-700">
          {uploading ? 'Uploading…' : '+ Upload image'}
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
      </header>

      <div className="bg-white rounded-xl border border-solid border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('uploads')}
            className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium border-0 cursor-pointer ${
              tab === 'uploads' ? 'bg-brand text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            Uploaded Images ({media.uploads.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('assets')}
            className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium border-0 cursor-pointer ${
              tab === 'assets' ? 'bg-brand text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            Original Site Assets ({media.assets.length})
          </button>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search filename…"
          className="px-3 py-1.5 rounded-lg border border-solid border-gray-300 text-[13px] min-w-[220px]"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {list.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl border border-solid border-gray-200 p-10 text-center text-gray-500">
            No images in this tab yet.
          </div>
        ) : (
          list.map((img) => {
            const src = img.url.startsWith('/') ? img.url : '/' + img.url;
            return (
              <div
                key={img.url}
                className="bg-white rounded-xl border border-solid border-gray-200 p-3 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-2 flex items-center justify-center">
                    <img src={src} alt={img.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-[12px] font-semibold text-gray-800 truncate" title={img.name}>
                    {img.name}
                  </div>
                  <div className="text-[11px] text-gray-400 truncate">{img.url}</div>
                </div>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => copyPath(img.url)}
                    className="flex-1 px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 text-[11.5px] font-medium border-0 cursor-pointer"
                  >
                    Copy URL
                  </button>
                  {img.source === 'upload' && (
                    <button
                      type="button"
                      onClick={() => removeUpload(img.name)}
                      className="px-2 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 text-[11.5px] font-medium border-0 cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
