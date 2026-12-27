'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';

const FIELDS = [
  { key: 'siteName', label: 'Site Name' },
  { key: 'logo', label: 'Logo URL' },
  { key: 'footerLogo', label: 'Footer Logo URL' },
  { key: 'openingHours', label: 'Opening Hours' },
  { key: 'locationUrl', label: 'Location URL (Google Maps)' },
  { key: 'address', label: 'Address' },
  { key: 'mobileAddress', label: 'Mobile Address' },
  { key: 'phone', label: 'Phone' },
  { key: 'headerPhone', label: 'Header Phone' },
  { key: 'shortPhone', label: 'Short Phone' },
  { key: 'whatsapp', label: 'WhatsApp Number' },
  { key: 'whatsappUrl', label: 'WhatsApp URL' },
  { key: 'callWaPhone', label: 'Call/WhatsApp Phone' },
  { key: 'callWaUrl', label: 'Call/WhatsApp URL' },
  { key: 'email', label: 'Email' },
  { key: 'facebook', label: 'Facebook URL' },
  { key: 'youtube', label: 'YouTube URL' },
  { key: 'instagram', label: 'Instagram URL' },
  { key: 'tiktok', label: 'TikTok URL' },
  { key: 'linkedin', label: 'LinkedIn URL' },
  { key: 'footerAbout', label: 'Footer About Text' },
  { key: 'copyright', label: 'Copyright Text' },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    void (async () => {
      try {
        const d = await api.getSettings();
        setSettings(d);
      } catch (e) {
        alert(e.message);
      }
    })();
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await api.saveSettings(settings);
      setToast('Settings saved');
      setTimeout(() => setToast(''), 2500);
    } catch (e) {
      alert('Save failed: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <div>Loading settings…</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 24, color: '#111', margin: 0 }}>Site Settings</h1>
        <button onClick={handleSave} disabled={saving} style={{ padding: '8px 16px', background: '#E82030', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </div>
      <div style={{ background: '#fff', padding: 20, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {FIELDS.map((f) => (
          <label key={f.key} style={{ display: 'block' }}>
            <span style={{ fontSize: 12, color: '#374151', fontWeight: 600 }}>{f.label}</span>
            <input
              value={settings[f.key] || ''}
              onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
              style={{ width: '100%', padding: 8, marginTop: 4, border: '1px solid #d1d5db', borderRadius: 4, fontSize: 13 }}
            />
          </label>
        ))}
      </div>
      {toast && <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13 }}>{toast}</div>}
    </div>
  );
}
