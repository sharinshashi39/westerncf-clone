'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

const GROUPS = [
  { id: 'general', label: 'General', helper: 'Site identity, footer about text and logos.', keys: ['siteName', 'footerAbout', 'copyright', 'logo', 'footerLogo'] },
  { id: 'topbar-contact', label: 'Topbar & Contact', helper: 'Opening hours, location, address and phone numbers.', keys: ['openingHours', 'topbarCtaText', 'topbarCtaUrl', 'floatCtaText', 'locationUrl', 'address', 'mobileAddress', 'phone', 'headerPhone', 'shortPhone', 'email'] },
  { id: 'whatsapp-call', label: 'WhatsApp & Call', helper: 'WhatsApp and click-to-call details.', keys: ['whatsapp', 'whatsappUrl', 'callWaPhone', 'callWaUrl'] },
  { id: 'social', label: 'Social Links', helper: 'Social profile URLs.', keys: ['facebook', 'youtube', 'instagram', 'tiktok', 'linkedin'] },
  { id: 'seo', label: 'SEO Defaults', helper: 'Used when a page has no SEO of its own.', keys: ['seoTitle', 'seoDescription', 'shareImage', 'favicon'] },
];

const LABELS = {
  siteName: 'Site Name', logo: 'Logo URL', footerLogo: 'Footer Logo URL', openingHours: 'Opening Hours', topbarCtaText: 'Topbar Button Text', topbarCtaUrl: 'Topbar Button Link', floatCtaText: 'Floating WhatsApp Button Text',
  locationUrl: 'Location URL (Google Maps)', address: 'Address', mobileAddress: 'Mobile Address',
  phone: 'Phone', headerPhone: 'Header Phone', shortPhone: 'Short Phone', whatsapp: 'WhatsApp Number',
  whatsappUrl: 'WhatsApp URL', callWaPhone: 'Call/WhatsApp Phone', callWaUrl: 'Call/WhatsApp URL',
  email: 'Email', facebook: 'Facebook URL', youtube: 'YouTube URL', instagram: 'Instagram URL',
  tiktok: 'TikTok URL', linkedin: 'LinkedIn URL', footerAbout: 'Footer About Text', copyright: 'Copyright Text',
  seoTitle: 'Default Meta Title', seoDescription: 'Default Meta Description', shareImage: 'Default Share Image', favicon: 'Favicon',
};
const HELPERS = {
  siteName: 'Shown in the browser tab and site header.', logo: 'Header logo image URL. Pick from Media Library or paste a URL.',
  footerLogo: 'Footer logo image URL. Pick from Media Library or paste a URL.', openingHours: 'e.g. 10:00 AM - 6:00 PM',
  locationUrl: 'Google Maps link for your office location.', address: 'Office street address.',
  mobileAddress: 'Address shown on mobile view.', phone: 'Main contact phone number.',
  headerPhone: 'Phone shown in the top header bar.', shortPhone: 'Shortened phone number for display.',
  email: 'Contact email address.', whatsapp: 'WhatsApp number with country code.',
  whatsappUrl: 'WhatsApp chat link, e.g. https://wa.me/...', callWaPhone: 'Phone for click-to-call / WhatsApp.',
  callWaUrl: 'tel: or wa.me link for calling.', facebook: 'Facebook profile or page URL.',
  youtube: 'YouTube channel URL.', instagram: 'Instagram profile URL.', tiktok: 'TikTok profile URL.',
  linkedin: 'LinkedIn company URL.', footerAbout: 'Short about text shown in the footer.',
  copyright: 'Copyright line shown in the footer.',
  seoTitle: 'Browser/Google title when a page sets none.', seoDescription: 'Google snippet text when a page sets none (150-160 characters).',
  shareImage: 'Image shown when links are shared on Facebook/WhatsApp.', favicon: 'Small browser-tab icon (square PNG/ICO).',
};
const MEDIA_KEYS = new Set(['logo', 'footerLogo', 'shareImage', 'favicon']);

const card = { background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', padding: 18, borderRadius: 12, marginBottom: 14 };
const inputStyle = { width: '100%', padding: '9px 11px', marginTop: 4, border: '1px solid var(--adm-input-border)', borderRadius: 8, fontSize: 13, boxSizing: 'border-box', background: 'var(--adm-surface)', color: 'var(--adm-text)', fontFamily: 'inherit', outline: 'none' };
const smallBtn = { padding: '6px 11px', background: 'var(--adm-surface)', border: '1px solid var(--adm-input-border)', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--adm-text)', fontFamily: 'inherit' };
const redBtn = { padding: '8px 16px', background: 'var(--adm-brand)', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13, fontFamily: 'inherit' };

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [original, setOriginal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [media, setMedia] = useState([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [pickerKey, setPickerKey] = useState(null);
  const [activeTab, setActiveTab] = useState('general');

  const [menus, setMenus] = useState(null);
  const [originalMenus, setOriginalMenus] = useState(null);
  const [menusSaving, setMenusSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const [s, m, mn] = await Promise.all([
          api.getSettings(),
          api.listMedia(),
          api.getMenus().catch(() => null),
        ]);
        setSettings(s);
        setOriginal(JSON.parse(JSON.stringify(s)));
        setMedia(Array.isArray(m) ? m : []);
        if (mn) { setMenus(mn); setOriginalMenus(JSON.parse(JSON.stringify(mn))); }
      } catch (e) {
        alert('Failed to load settings: ' + e.message);
      }
    })();
  }, []);

  const dirty = (() => {
    const settingsDirty = original && settings && Object.keys(original).some((k) => settings[k] !== original[k]);
    const menusDirty = originalMenus && menus && JSON.stringify(originalMenus) !== JSON.stringify(menus);
    return !!(settingsDirty || menusDirty);
  })();

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (dirty) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const setField = (key, value) => setSettings((prev) => ({ ...prev, [key]: value }));

  const selectMedia = (url) => { if (pickerKey) setField(pickerKey, url); setPickerKey(null); };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await api.saveSettings(settings);
      setOriginal(JSON.parse(JSON.stringify(settings)));
      showToast('Settings saved');
    } catch (e) { alert('Save failed: ' + e.message); }
    finally { setSaving(false); }
  };

  const fieldInput = (key) => {
    const value = settings ? settings[key] || '' : '';
    if (MEDIA_KEYS.has(key)) {
      return (
        <div style={{ position: 'relative', display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
          <input value={value} onChange={(e) => setField(key, e.target.value)} style={{ ...inputStyle, flex: 1 }} />
          <button type="button" onClick={() => setPickerKey(pickerKey === key ? null : key)} disabled={mediaLoading}
            style={{ padding: '8px 12px', border: 0, borderRadius: 8, background: mediaLoading ? 'var(--adm-faint)' : 'var(--adm-brand)', color: '#fff', fontSize: 12, fontWeight: 600, cursor: mediaLoading ? 'not-allowed' : 'pointer' }}>
            {pickerKey === key ? 'Close' : 'Media Library'}
          </button>
          {pickerKey === key && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: 'var(--adm-surface)', border: '1px solid #e6e8eb', borderRadius: 6, boxShadow: '0 6px 20px rgba(0,0,0,0.12)', zIndex: 50, maxHeight: 300, overflowY: 'auto' }}>
              {media.length === 0 ? (
                <div style={{ padding: 10, fontSize: 12, color: 'var(--adm-muted)', textAlign: 'center' }}>No media uploaded yet.</div>
              ) : (
                media.map((f) => (
                  <div key={f.id} onClick={() => selectMedia(f.url)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid var(--adm-border)' }}>
                    <img src={f.url} alt={f.name} style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 4, border: '1px solid #e6e8eb', background: '#f4f5f7' }} />
                    <span style={{ fontSize: 12, color: 'var(--adm-text)', minWidth: 0, flex: 1 }}>{f.name}</span>
                    <span style={{ fontSize: 11, color: 'var(--adm-muted)' }}>Select</span>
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

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 2200); };

  // ---------- Menus helpers ----------
  const nav = (menus && Array.isArray(menus.nav)) ? menus.nav : [];
  const footerColumns = (menus && Array.isArray(menus.footerColumns)) ? menus.footerColumns : [];

  const setNav = (updater) => setMenus((prev) => ({ ...prev, nav: updater(Array.isArray(prev?.nav) ? prev.nav : []) }));
  const setFooterCols = (updater) => setMenus((prev) => ({ ...prev, footerColumns: updater(Array.isArray(prev?.footerColumns) ? prev.footerColumns : []) }));

  const moveArr = (arr, i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= arr.length) return arr;
    const copy = arr.slice();
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  };

  const handleSaveMenus = async () => {
    if (!menus) return;
    setMenusSaving(true);
    try {
      const body = {
        nav: nav,
        footerColumns: footerColumns,
        navCustomized: true,
        footerCustomized: true,
      };
      const res = await api.saveMenus(body);
      setMenus(res);
      setOriginalMenus(JSON.parse(JSON.stringify(res)));
      showToast('Menus & Footer saved');
    } catch (e) { alert('Save failed: ' + e.message); }
    finally { setMenusSaving(false); }
  };

  if (!settings) return <div>Loading settings…</div>;

  const TABS = [...GROUPS.map((g) => ({ id: g.id, label: g.label })), { id: 'menus', label: 'Menus & Footer' }];

  return (
    <div>
      <div style={{ marginBottom: 6 }}>
        <h1 style={{ fontSize: 24, margin: 0, letterSpacing: '-0.02em' }}>Settings</h1>
        <p className="adm-muted" style={{ margin: '4px 0 0', fontSize: 13 }}>Site-wide things only — page content lives in Pages, leads will live in Operations.</p>
      </div>
      <div className="adm-tabs" style={{ margin: '16px 0 18px' }}>
        {TABS.map((tab) => (
          <button key={tab.id} type="button" className={`adm-tab${activeTab === tab.id ? ' on' : ''}`} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>
        ))}
      </div>

      {activeTab !== 'menus' ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 14, gap: 10 }}>
            {dirty && <span style={{ fontSize: 12, color: 'var(--adm-amber)', fontWeight: 700 }}>● Unsaved changes</span>}
            <button onClick={handleSave} disabled={saving} style={redBtn}>{saving ? 'Saving…' : 'Save Settings'}</button>
          </div>
          {GROUPS.filter((g) => g.id === activeTab).map((g) => (
            <div key={g.id} style={card}>
              <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: '1px solid var(--adm-border)' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--adm-text)' }}>{g.label}</span>
                <span style={{ fontSize: 12, color: 'var(--adm-muted)', marginLeft: 10 }}>{g.helper}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {g.keys.map((key) => (
                  <label key={key} style={{ display: 'block' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: 'var(--adm-text)', fontWeight: 600 }}>{LABELS[key]}</span>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--adm-muted)', marginBottom: 6, display: 'block' }}>{HELPERS[key]}</span>
                    {fieldInput(key)}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 14, gap: 10 }}>
            {dirty && <span style={{ fontSize: 12, color: 'var(--adm-amber)', fontWeight: 700 }}>● Unsaved changes</span>}
            <button onClick={handleSaveMenus} disabled={menusSaving || !menus} style={redBtn}>{menusSaving ? 'Saving…' : 'Save Menus & Footer'}</button>
          </div>

          {!menus ? <div>Loading menus…</div> : (
            <>
              <div style={card}>
                <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: '1px solid var(--adm-border)', fontSize: 14, fontWeight: 700, color: 'var(--adm-text)' }}>Header Navigation</div>
                {nav.map((item, i) => (
                  <div key={i} style={{ border: '1px solid var(--adm-border)', borderRadius: 6, padding: 10, marginBottom: 10 }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <input value={item.label || ''} onChange={(e) => setNav((n) => n.map((x, idx) => idx === i ? { ...x, label: e.target.value } : x))} placeholder="Label" style={{ ...inputStyle, flex: 1, minWidth: 120 }} />
                      <input value={item.href || ''} onChange={(e) => setNav((n) => n.map((x, idx) => idx === i ? { ...x, href: e.target.value } : x))} placeholder="href" style={{ ...inputStyle, flex: 1, minWidth: 120 }} />
                      <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <input type="checkbox" checked={item.visible !== false} onChange={(e) => setNav((n) => n.map((x, idx) => idx === i ? { ...x, visible: e.target.checked } : x))} /> Visible
                      </label>
                      <button type="button" onClick={() => setNav((n) => moveArr(n, i, -1))} style={smallBtn}>↑</button>
                      <button type="button" onClick={() => setNav((n) => moveArr(n, i, 1))} style={smallBtn}>↓</button>
                      <button type="button" onClick={() => setNav((n) => n.filter((_, idx) => idx !== i))} style={{ ...smallBtn, color: '#E82030', borderColor: '#E82030' }}>Remove</button>
                    </div>
                    <div style={{ marginTop: 8, paddingLeft: 12, borderLeft: '2px solid var(--adm-border)' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--adm-muted)', marginBottom: 6 }}>Children</div>
                      {(item.children || []).map((c, ci) => (
                        <div key={ci} style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                          <input value={c.label || ''} onChange={(e) => setNav((n) => n.map((x, idx) => idx === i ? { ...x, children: x.children.map((cc, cci) => cci === ci ? { ...cc, label: e.target.value } : cc) } : x))} placeholder="Label" style={{ ...inputStyle, flex: 1, minWidth: 100 }} />
                          <input value={c.href || ''} onChange={(e) => setNav((n) => n.map((x, idx) => idx === i ? { ...x, children: x.children.map((cc, cci) => cci === ci ? { ...cc, href: e.target.value } : cc) } : x))} placeholder="href" style={{ ...inputStyle, flex: 1, minWidth: 100 }} />
                          <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <input type="checkbox" checked={c.visible !== false} onChange={(e) => setNav((n) => n.map((x, idx) => idx === i ? { ...x, children: x.children.map((cc, cci) => cci === ci ? { ...cc, visible: e.target.checked } : cc) } : x))} /> Visible
                          </label>
                          <button type="button" onClick={() => setNav((n) => n.map((x, idx) => idx === i ? { ...x, children: moveArr(x.children || [], ci, -1) } : x))} style={smallBtn}>↑</button>
                          <button type="button" onClick={() => setNav((n) => n.map((x, idx) => idx === i ? { ...x, children: moveArr(x.children || [], ci, 1) } : x))} style={smallBtn}>↓</button>
                          <button type="button" onClick={() => setNav((n) => n.map((x, idx) => idx === i ? { ...x, children: (x.children || []).filter((_, cci) => cci !== ci) } : x))} style={{ ...smallBtn, color: '#E82030', borderColor: '#E82030' }}>Remove</button>
                        </div>
                      ))}
                      <button type="button" onClick={() => setNav((n) => n.map((x, idx) => idx === i ? { ...x, children: [...(x.children || []), { label: '', href: '', visible: true }] } : x))} style={smallBtn}>+ Add child</button>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={() => setNav((n) => [...n, { label: '', href: '', children: [] }])} style={redBtn}>+ Add nav item</button>
              </div>

              <div style={card}>
                <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: '1px solid var(--adm-border)', fontSize: 14, fontWeight: 700, color: 'var(--adm-text)' }}>Footer Columns</div>
                {footerColumns.map((col, ci) => (
                  <div key={ci} style={{ border: '1px solid var(--adm-border)', borderRadius: 6, padding: 10, marginBottom: 10 }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
                      <input value={col.title || ''} onChange={(e) => setFooterCols((c) => c.map((x, idx) => idx === ci ? { ...x, title: e.target.value } : x))} placeholder="Column title" style={{ ...inputStyle, flex: 1, minWidth: 120 }} />
                      <button type="button" onClick={() => setFooterCols((c) => moveArr(c, ci, -1))} style={smallBtn}>↑</button>
                      <button type="button" onClick={() => setFooterCols((c) => moveArr(c, ci, 1))} style={smallBtn}>↓</button>
                      <button type="button" onClick={() => setFooterCols((c) => c.filter((_, idx) => idx !== ci))} style={{ ...smallBtn, color: '#E82030', borderColor: '#E82030' }}>Remove</button>
                    </div>
                    <div style={{ paddingLeft: 12, borderLeft: '2px solid var(--adm-border)' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--adm-muted)', marginBottom: 6 }}>Links</div>
                      {(col.links || []).map((lk, li) => (
                        <div key={li} style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                          <input value={lk.label || ''} onChange={(e) => setFooterCols((c) => c.map((x, idx) => idx === ci ? { ...x, links: x.links.map((l, lli) => lli === li ? { ...l, label: e.target.value } : l) } : x))} placeholder="Label" style={{ ...inputStyle, flex: 1, minWidth: 100 }} />
                          <input value={lk.href || ''} onChange={(e) => setFooterCols((c) => c.map((x, idx) => idx === ci ? { ...x, links: x.links.map((l, lli) => lli === li ? { ...l, href: e.target.value } : l) } : x))} placeholder="href" style={{ ...inputStyle, flex: 1, minWidth: 100 }} />
                          <button type="button" onClick={() => setFooterCols((c) => c.map((x, idx) => idx === ci ? { ...x, links: moveArr(x.links || [], li, -1) } : x))} style={smallBtn}>↑</button>
                          <button type="button" onClick={() => setFooterCols((c) => c.map((x, idx) => idx === ci ? { ...x, links: moveArr(x.links || [], li, 1) } : x))} style={smallBtn}>↓</button>
                          <button type="button" onClick={() => setFooterCols((c) => c.map((x, idx) => idx === ci ? { ...x, links: (x.links || []).filter((_, lli) => lli !== li) } : x))} style={{ ...smallBtn, color: '#E82030', borderColor: '#E82030' }}>Remove</button>
                        </div>
                      ))}
                      <button type="button" onClick={() => setFooterCols((c) => c.map((x, idx) => idx === ci ? { ...x, links: [...(x.links || []), { label: '', href: '' }] } : x))} style={smallBtn}>+ Add link</button>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={() => setFooterCols((c) => [...c, { title: '', links: [] }])} style={redBtn}>+ Add footer column</button>
              </div>
            </>
          )}
        </div>
      )}

      {toast && <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13 }}>{toast}</div>}
    </div>
  );
}
