'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';

const GROUPS = [
  { id: 'general', label: 'General', helper: 'Site identity, footer about text and logos.', keys: ['siteName', 'footerAbout', 'copyright', 'logo', 'footerLogo'] },
  { id: 'topbar-contact', label: 'Topbar & Contact', helper: 'Opening hours, location, address and phone numbers.', keys: ['openingHours', 'locationUrl', 'address', 'mobileAddress', 'phone', 'headerPhone', 'shortPhone', 'email'] },
  { id: 'whatsapp-call', label: 'WhatsApp & Call', helper: 'WhatsApp and click-to-call details.', keys: ['whatsapp', 'whatsappUrl', 'callWaPhone', 'callWaUrl'] },
  { id: 'social', label: 'Social Links', helper: 'Social profile URLs.', keys: ['facebook', 'youtube', 'instagram', 'tiktok', 'linkedin'] },
];

const LABELS = {
  siteName: 'Site Name',
  logo: 'Logo URL',
  footerLogo: 'Footer Logo URL',
  openingHours: 'Opening Hours',
  locationUrl: 'Location URL (Google Maps)',
  address: 'Address',
  mobileAddress: 'Mobile Address',
  phone: 'Phone',
  headerPhone: 'Header Phone',
  shortPhone: 'Short Phone',
  whatsapp: 'WhatsApp Number',
  whatsappUrl: 'WhatsApp URL',
  callWaPhone: 'Call/WhatsApp Phone',
  callWaUrl: 'Call/WhatsApp URL',
  email: 'Email',
  facebook: 'Facebook URL',
  youtube: 'YouTube URL',
  instagram: 'Instagram URL',
  tiktok: 'TikTok URL',
  linkedin: 'LinkedIn URL',
  footerAbout: 'Footer About Text',
  copyright: 'Copyright Text',
};

const HELPERS = {
  siteName: 'Shown in the browser tab and site header.',
  logo: 'Header logo image URL. Pick from Media Library or paste a URL.',
  footerLogo: 'Footer logo image URL. Pick from Media Library or paste a URL.',
  openingHours: 'e.g. 10:00 AM - 6:00 PM',
  locationUrl: 'Google Maps link for your office location.',
  address: 'Office street address.',
  mobileAddress: 'Address shown on mobile view.',
  phone: 'Main contact phone number.',
  headerPhone: 'Phone shown in the top header bar.',
  shortPhone: 'Shortened phone number for display.',
  email: 'Contact email address.',
  whatsapp: 'WhatsApp number with country code.',
  whatsappUrl: 'WhatsApp chat link, e.g. https://wa.me/...',
  callWaPhone: 'Phone for click-to-call / WhatsApp.',
  callWaUrl: 'tel: or wa.me link for calling.',
  facebook: 'Facebook profile or page URL.',
  youtube: 'YouTube channel URL.',
  instagram: 'Instagram profile URL.',
  tiktok: 'TikTok profile URL.',
  linkedin: 'LinkedIn company URL.',
  footerAbout: 'Short about text shown in the footer.',
  copyright: 'Copyright line shown in the footer.',
};

const MEDIA_KEYS = new Set(['logo', 'footerLogo']);

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [original, setOriginal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [media, setMedia] = useState([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [pickerKey, setPickerKey] = useState(null);

  useEffect(() => {
    void (async () => {
      try {
        const [s, m] = await Promise.all([api.getSettings(), api.listMedia()]);
        setSettings(s);
        setOriginal(JSON.parse(JSON.stringify(s)));
        setMedia(Array.isArray(m) ? m : []);
      } catch (e) {
        alert('Failed to load settings: ' + e.message);
      }
    })();
  }, []);

  const dirty = (() => {
    if (!original || !settings) return false;
    return Object.keys(original).some((k) => settings[k] !== original[k]);
  })();

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const setField = (key, value) => setSettings((prev) => ({ ...prev, [key]: value }));

  const selectMedia = (url) => {
    if (pickerKey) setField(pickerKey, url);
    setPickerKey(null);
  };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await api.saveSettings(settings);
      setOriginal(JSON.parse(JSON.stringify(settings)));
      setToast('Settings saved');
      setTimeout(() => setToast(''), 2500);
    } catch (e) {
      alert('Save failed: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  const fieldInput = (key) => {
    const value = settings ? settings[key] || '' : '';
    const inputStyle = { width: '100%', padding: 8, marginTop: 4, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 13 };
    if (MEDIA_KEYS.has(key)) {
      return (
        <div style={{ position: 'relative', display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
          <input value={value} onChange={(e) => setField(key, e.target.value)} style={{ ...inputStyle, flex: 1 }} />
          <button
            type="button"
            onClick={() => setPickerKey(pickerKey === key ? null : key)}
            disabled={mediaLoading}
            style={{
              padding: '8px 12px',
              border: 0,
              borderRadius: 4,
              background: mediaLoading ? '#cbd5e1' : '#E82030',
              color: '#fff',
              fontSize: 12,
              fontWeight: 600,
              cursor: mediaLoading ? 'not-allowed' : 'pointer',
            }}
          >
            {pickerKey === key ? 'Close' : 'Media Library'}
          </button>
          {pickerKey === key && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: '#fff', border: '1px solid #e6e8eb', borderRadius: 6, boxShadow: '0 6px 20px rgba(0,0,0,0.12)', zIndex: 50, maxHeight: 300, overflowY: 'auto' }}>
              {media.length === 0 ? (
                <div style={{ padding: 10, fontSize: 12, color: '#6b7280', textAlign: 'center' }}>No media uploaded yet.</div>
              ) : (
                media.map((f) => (
                  <div
                    key={f.id}
                    onClick={() => selectMedia(f.url)}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f2f2f2' }}
                  >
                    <img src={f.url} alt={f.name} style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 4, border: '1px solid #e6e8eb', background: '#f4f5f7' }} />
                    <span style={{ fontSize: 12, color: '#1a1d21', minWidth: 0, flex: 1 }}>{f.name}</span>
                    <span style={{ fontSize: 11, color: '#6b7280' }}>Select</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      );
    }
    return <input value={value} onChange={(e) => setField(key, e.target.value)} style={inputStyle} />;
  };

  if (!settings) return <div>Loading settings…</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 24, color: '#111', margin: 0 }}>Site Settings</h1>
        <button onClick={handleSave} disabled={saving} style={{ padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
        {dirty && <span style={{ fontSize: 12, color: '#E82030', fontWeight: 600, marginLeft: 10 }}>Unsaved changes</span>}
      </div>
      {GROUPS.map((g) => (
        <div key={g.id} style={{ background: '#fff', padding: 16, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 14 }}>
          <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: '1px solid #f2f2f2' }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#1a1d21' }}>{g.label}</span>
            <span style={{ fontSize: 12, color: '#6b7280', marginLeft: 10 }}>{g.helper}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {g.keys.map((key) => (
              <label key={key} style={{ display: 'block' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: '#374151', fontWeight: 600 }}>{LABELS[key]}</span>
                </div>
                <span style={{ fontSize: 11, color: '#6b7280', marginBottom: 6, display: 'block' }}>{HELPERS[key]}</span>
                {fieldInput(key)}
              </label>
            ))}
          </div>
        </div>
      ))}
      {toast && <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13 }}>{toast}</div>}
    </div>
  );
}
