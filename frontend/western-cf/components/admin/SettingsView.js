'use client';
import { useEffect, useState } from 'react';
import MediaPickerModal from './MediaPickerModal';

export default function SettingsView({ d, onRefresh }) {
  const [s, setS] = useState({});
  const [pickerTarget, setPickerTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (d.settings) setS({ ...d.settings });
  }, [d.settings]);

  const update = (k, v) => setS((prev) => ({ ...prev, [k]: v }));

  async function save() {
    setSaving(true);
    try {
      const r = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(s),
      });
      if (r.ok) {
        await onRefresh();
        setMsg('Settings saved across all pages');
        setTimeout(() => setMsg(''), 2500);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="m-0 text-[24px] font-bold text-gray-900">Company Settings</h1>
          {msg && (
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[12px] font-semibold">
              {msg}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => d.settings && setS({ ...d.settings })}
            className="px-4 py-2 rounded-lg bg-white border border-solid border-gray-300 text-gray-700 text-[13px] font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={save}
            className="px-5 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer hover:bg-red-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </header>

      <div className="px-4 py-3 rounded-xl bg-amber-50 border border-solid border-amber-200 text-amber-900 text-[13px]">
        Change once here, and every page header, top bar, mobile drawer, and footer updates automatically.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-solid border-gray-200 p-5 space-y-3.5">
          <h2 className="m-0 text-[16px] font-semibold text-gray-900">Brand &amp; Logos</h2>
          <label className="block">
            <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
              Site / Company Name
            </span>
            <input
              value={s.siteName || ''}
              onChange={(e) => update('siteName', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13.5px]"
            />
          </label>
          <div>
            <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
              Header Logo
            </span>
            <div className="flex items-center gap-2">
              <input
                value={s.logo || ''}
                onChange={(e) => update('logo', e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
              <button
                type="button"
                onClick={() => setPickerTarget('logo')}
                className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12.5px] font-medium border-0 cursor-pointer"
              >
                Change
              </button>
            </div>
          </div>
          <div>
            <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
              Footer White Logo
            </span>
            <div className="flex items-center gap-2">
              <input
                value={s.footerLogo || ''}
                onChange={(e) => update('footerLogo', e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
              <button
                type="button"
                onClick={() => setPickerTarget('footerLogo')}
                className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12.5px] font-medium border-0 cursor-pointer"
              >
                Change
              </button>
            </div>
          </div>
          <label className="block">
            <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
              Footer About Paragraph
            </span>
            <textarea
              rows={3}
              value={s.footerAbout || ''}
              onChange={(e) => update('footerAbout', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
            />
          </label>
          <label className="block">
            <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
              Copyright Notice
            </span>
            <input
              value={s.copyright || ''}
              onChange={(e) => update('copyright', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
            />
          </label>
        </div>

        <div className="bg-white rounded-xl border border-solid border-gray-200 p-5 space-y-3.5">
          <h2 className="m-0 text-[16px] font-semibold text-gray-900">Contact, Hours &amp; Address</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Primary Phone
              </span>
              <input
                value={s.phone || ''}
                onChange={(e) => update('phone', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Header Display Phone
              </span>
              <input
                value={s.headerPhone || ''}
                onChange={(e) => update('headerPhone', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Mobile Drawer Short Phone
              </span>
              <input
                value={s.shortPhone || ''}
                onChange={(e) => update('shortPhone', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Email
              </span>
              <input
                value={s.email || ''}
                onChange={(e) => update('email', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                WhatsApp Number
              </span>
              <input
                value={s.whatsapp || ''}
                onChange={(e) => update('whatsapp', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                WhatsApp Link URL
              </span>
              <input
                value={s.whatsappUrl || ''}
                onChange={(e) => update('whatsappUrl', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Footer Call-Or-WA Number
              </span>
              <input
                value={s.callWaPhone || ''}
                onChange={(e) => update('callWaPhone', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Opening Hours
              </span>
              <input
                value={s.openingHours || ''}
                onChange={(e) => update('openingHours', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
          </div>
          <label className="block">
            <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
              Office Address
            </span>
            <input
              value={s.address || ''}
              onChange={(e) => update('address', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
            />
          </label>
          <label className="block">
            <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
              Mobile Menu Address
            </span>
            <input
              value={s.mobileAddress || ''}
              onChange={(e) => update('mobileAddress', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
            />
          </label>
          <label className="block">
            <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
              Google Maps Location URL
            </span>
            <input
              value={s.locationUrl || ''}
              onChange={(e) => update('locationUrl', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
            />
          </label>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-solid border-gray-200 p-5">
          <h2 className="m-0 mb-3 text-[16px] font-semibold text-gray-900">Social Profile Links</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              ['facebook', 'Facebook'],
              ['youtube', 'YouTube'],
              ['instagram', 'Instagram'],
              ['tiktok', 'TikTok'],
              ['linkedin', 'LinkedIn'],
            ].map(([key, label]) => (
              <label key={key} className="block">
                <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                  {label}
                </span>
                <input
                  value={s[key] || ''}
                  onChange={(e) => update(key, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (pickerTarget) update(pickerTarget, url);
        }}
      />
    </div>
  );
}
