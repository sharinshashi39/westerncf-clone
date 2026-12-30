'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '@/lib/api';

const STATUSES = ['new', 'contacted', 'counseling', 'applied', 'enrolled', 'lost', 'spam', 'accepted', 'rejected'];
const STATUS_LABELS = {
  new: 'New',
  contacted: 'Contacted',
  counseling: 'Counseling',
  applied: 'Applied',
  enrolled: 'Enrolled',
  lost: 'Lost',
  spam: 'Spam',
  accepted: 'Accepted',
  rejected: 'Rejected',
};
const TABS = [
  { key: 'all', label: 'All' },
  { key: 'student-inquiry', label: 'Student Inquiry' },
  { key: 'apply-now', label: 'Apply Now' },
  { key: 'country-inquiry', label: 'Country Inquiry' },
  { key: 'contact', label: 'Contact' },
  { key: 'b2b-partnership', label: 'Partnership' },
];
const KNOWN_FORM_TYPES = TABS.filter((t) => t.key !== 'all').map((t) => t.key);
const FORM_LABELS = {
  'student-inquiry': 'Student Inquiry',
  'apply-now': 'Apply Now',
  'country-inquiry': 'Country Inquiry',
  contact: 'Contact',
  'b2b-partnership': 'Partnership',
  newsletter: 'Newsletter',
  booking: 'Booking',
  general: 'General',
  other: 'Other',
};
const SOURCE_FRIENDLY = {
  '/study-in-canada.html': 'Study in Canada',
  '/study-in-uk.html': 'Study in UK',
  '/student-inquiries.html': 'Student inquiries',
  '/apply-now.html': 'Apply page',
  '/contact.html': 'Contact page',
  '/b2b-partnership.html': 'Partnership page',
};
const TEMPLATE_FIELDS = [
  { key: 'received', label: 'Received' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'documentsNeeded', label: 'Documents needed' },
];

function friendlyForm(formType) {
  return FORM_LABELS[formType] || 'Other';
}

function friendlySource(sourcePage) {
  if (!sourcePage) return '—';
  if (SOURCE_FRIENDLY[sourcePage]) return SOURCE_FRIENDLY[sourcePage];
  const match = String(sourcePage).match(/(?:https?:\/\/[^/]+)?(\/[^?#]*)/);
  let path = match ? match[1] : String(sourcePage);
  path = path.replace(/\.html$/, '').replace(/^\//, '').replace(/-/g, ' ');
  if (!path) return '—';
  return path.charAt(0).toUpperCase() + path.slice(1);
}

function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString();
}

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString();
}

function toWaNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  let n = digits;
  if (/^01\d{9}$/.test(n)) n = '880' + n;
  if (!/^\d{10,15}$/.test(n) || /^0/.test(n)) return '';
  return n;
}

function buildWaUrl(sub, templateKey, templates) {
  const number = toWaNumber(sub.phone);
  if (!number) return '';
  let text = templates[templateKey] || '';
  text = text.replace(/\{name\}/g, sub.name || 'there');
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

function csvCell(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function buildCsv(list) {
  const header = ['id', 'createdAt', 'formType', 'sourcePage', 'status', 'followUpDate', 'assignedTo', 'name', 'email', 'phone', 'fields'];
  const rows = [header.join(',')];
  for (const s of [...list].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))) {
    rows.push([
      s._id,
      s.createdAt,
      s.formType,
      s.sourcePage,
      s.status,
      s.followUpDate || '',
      s.assignedTo || '',
      s.name,
      s.email,
      s.phone,
      JSON.stringify(s.fields || {}),
    ].map(csvCell).join(','));
  }
  return rows.join('\n');
}

function downloadText(text, filename) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function historyEntries(sub) {
  const list = Array.isArray(sub.history) ? [...sub.history] : [];
  const hasSubmitted = list.some((h) => String(h.action || '').toLowerCase() === 'form submitted');
  if (!hasSubmitted) {
    list.unshift({
      action: 'Form submitted',
      adminName: 'System',
      adminEmail: '',
      at: sub.createdAt || new Date().toISOString(),
    });
  }
  return list.sort((a, b) => new Date(a.at || 0) - new Date(b.at || 0));
}

export default function SubmissionsPage() {
  const [items, setItems] = useState([]);
  const [all, setAll] = useState([]);
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState('all');
  const [status, setStatus] = useState('');
  const [sourcePage, setSourcePage] = useState('');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [checked, setChecked] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [waKey, setWaKey] = useState('received');
  const [templates, setTemplates] = useState({ received: '', accepted: '', rejected: '', documentsNeeded: '' });
  const [templatesReady, setTemplatesReady] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const toastTimer = useRef(null);
  const initialLoad = useRef(true);

  const showToast = useCallback((msg, isError) => {
    setToast({ msg, isError: !!isError });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const load = useCallback(async (withAll = false) => {
    setLoading(true);
    try {
      const bf = new URLSearchParams();
      if (tab !== 'all' && tab !== 'other') bf.set('formType', tab);
      if (status) bf.set('status', status);
      if (sourcePage) bf.set('sourcePage', sourcePage);
      if (q) bf.set('q', q);
      const lp = new URLSearchParams(bf);
      lp.set('limit', '200');
      const reqs = [
        api.request('/api/submissions?' + lp.toString()),
        api.request('/api/submissions/stats' + (bf.toString() ? '?' + bf.toString() : '')),
      ];
      if (withAll) reqs.push(api.request('/api/submissions?limit=200'));
      const res = await Promise.all(reqs);
      setItems(res[0].items || []);
      setStats(res[1]);
      if (withAll) setAll(res[2].items || []);
    } catch (e) {
      showToast('Load failed: ' + e.message, true);
    } finally {
      setLoading(false);
    }
  }, [tab, status, sourcePage, q, showToast]);

  useEffect(() => {
    if (initialLoad.current) {
      initialLoad.current = false;
      void load(true);
      return;
    }
    const t = setTimeout(() => void load(false), 250);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    let alive = true;
    api.request('/api/whatsapp-templates').then((d) => {
      if (!alive) return;
      const t = (d && d.templates) || d || {};
      setTemplates({
        received: t.received || '',
        accepted: t.accepted || '',
        rejected: t.rejected || '',
        documentsNeeded: t.documentsNeeded || '',
      });
      setTemplatesReady(true);
    }).catch((e) => {
      if (alive) showToast('Could not load WhatsApp templates: ' + e.message, true);
    });
    return () => { alive = false; };
  }, [showToast]);

  const applyUpdate = useCallback((updated) => {
    setSelected(updated);
    setItems((xs) => (xs.some((x) => x._id === updated._id)
      ? xs.map((x) => (x._id === updated._id ? updated : x))
      : [...xs, updated]));
    setAll((xs) => (xs.some((x) => x._id === updated._id)
      ? xs.map((x) => (x._id === updated._id ? updated : x))
      : [...xs, updated]));
  }, []);

  const afterPatch = useCallback(async (body, successMsg) => {
    if (!selected) return null;
    try {
      const updated = await api.updateSubmission(selected._id, body);
      applyUpdate(updated);
      void load(false);
      showToast(successMsg || 'Saved');
      return updated;
    } catch (e) {
      showToast('Save failed: ' + e.message, true);
      return null;
    }
  }, [selected, applyUpdate, load, showToast]);

  const sourceOptions = useMemo(() => Array.from(new Set(all.map((s) => s.sourcePage).filter(Boolean))).sort(), [all]);

  const tabDefs = useMemo(() => {
    const defs = TABS.map((t) => ({ key: t.key, label: t.label }));
    if (all.some((s) => !KNOWN_FORM_TYPES.includes(s.formType))) defs.push({ key: 'other', label: 'Other' });
    return defs;
  }, [all]);

  const tabCounts = (key) => {
    if (key === 'all') {
      return { total: all.length, new: all.filter((s) => s.status === 'new').length };
    }
    if (key === 'other') {
      const xs = all.filter((s) => !KNOWN_FORM_TYPES.includes(s.formType));
      return { total: xs.length, new: xs.filter((s) => s.status === 'new').length };
    }
    const xs = all.filter((s) => s.formType === key);
    return { total: xs.length, new: xs.filter((s) => s.status === 'new').length };
  };

  const viewItems = useMemo(() => {
    if (tab !== 'other') return items;
    return items.filter((s) => !KNOWN_FORM_TYPES.includes(s.formType));
  }, [items, tab]);

  const waUrl = useMemo(
    () => (selected ? buildWaUrl(selected, waKey, templates) : ''),
    [selected, waKey, templates],
  );

  const askConfirm = (title, body, onConfirm, danger = false) => setConfirm({ title, body, onConfirm, danger });

  const openLead = (s) => {
    setSelected(s);
    setWaKey(s.status === 'accepted' ? 'accepted' : s.status === 'rejected' ? 'rejected' : 'received');
  };

  const exportCurrent = () => {
    if (tab === 'other') {
      downloadText(buildCsv(viewItems), 'submissions.csv');
      return;
    }
    const bf = new URLSearchParams();
    if (tab !== 'all') bf.set('formType', tab);
    if (status) bf.set('status', status);
    if (sourcePage) bf.set('sourcePage', sourcePage);
    if (q) bf.set('q', q);
    const href = '/api/submissions/export.csv' + (bf.toString() ? '?' + bf.toString() : '');
    const a = document.createElement('a');
    a.href = href;
    a.download = 'submissions.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const clearFilters = () => {
    setStatus('');
    setSourcePage('');
    setQ('');
    setTab('all');
  };

  const runBulk = async (action, extra = {}) => {
    const ids = [...checked];
    if (!ids.length) return;
    if (action === 'delete') {
      const ok = window.confirm(`Delete ${ids.length} submission${ids.length === 1 ? '' : 's'}? This cannot be undone.`);
      if (!ok) return;
    }
    try {
      await api.bulkSubmissions({ ids, action, ...extra });
      const removed = new Set(ids);
      setItems((xs) => xs.filter((x) => !removed.has(x._id)));
      setAll((xs) => xs.filter((x) => !removed.has(x._id)));
      setChecked(new Set());
      if (selected && removed.has(selected._id)) setSelected(null);
      showToast(`${ids.length} submission${ids.length === 1 ? '' : 's'} updated`);
      void load(true);
    } catch (e) {
      showToast('Bulk action failed: ' + e.message, true);
    }
  };

  const requestStatus = (next) => {
    if (!selected) return;
    const label = STATUS_LABELS[next] || next;
    askConfirm(
      next === 'accepted' ? 'Accept this lead?' : next === 'rejected' ? 'Reject this lead?' : `Mark as ${label}?`,
      `Change ${selected.name || 'this lead'} to ${label}? The change is recorded in the lead's history.`,
      async () => { await afterPatch({ status: next }, `Lead marked ${label}`); },
      next === 'rejected',
    );
  };

  const saveNote = async () => {
    if (!note.trim()) {
      showToast('Write a note first', true);
      return;
    }
    const updated = await afterPatch({ note: note.trim() }, 'Note saved');
    if (updated) setNote('');
  };

  const openWhatsApp = async () => {
    if (!selected) return;
    const url = buildWaUrl(selected, waKey, templates);
    if (!url) {
      showToast('This lead does not have a valid phone number for WhatsApp', true);
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
    try {
      const updated = await api.request(`/api/submissions/${encodeURIComponent(selected._id)}/whatsapp-open`, { method: 'POST', body: '{}' });
      applyUpdate(updated);
      showToast('WhatsApp opened and logged in history');
    } catch (e) {
      showToast('Could not log the WhatsApp open: ' + e.message, true);
    }
  };

  const saveTemplates = async () => {
    if (!templatesReady) return;
    for (const f of TEMPLATE_FIELDS) {
      if (!templates[f.key].trim()) {
        showToast(`The "${f.label}" template cannot be empty`, true);
        return;
      }
    }
    try {
      const d = await api.request('/api/whatsapp-templates', { method: 'PUT', body: JSON.stringify({ templates }) });
      const merged = (d && d.templates) || templates;
      setTemplates({
        received: merged.received || '',
        accepted: merged.accepted || '',
        rejected: merged.rejected || '',
        documentsNeeded: merged.documentsNeeded || '',
      });
      showToast('WhatsApp templates saved');
    } catch (e) {
      showToast('Save failed: ' + e.message, true);
    }
  };

  return (
    <div>
      <div className="sub-head">
        <div>
          <h1>Submissions</h1>
          <p>Showing {viewItems.length} of {stats ? stats.total : all.length} leads · {all.filter((s) => s.status === 'new').length} new. Every website form lands here.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {checked.size > 0 && <span className="adm-muted" style={{ fontSize: 12.5 }}>{checked.size} selected</span>}
          <button type="button" className="adm-btn ghost" onClick={exportCurrent}>Export CSV</button>
        </div>
      </div>

      <div className="sub-tabs" role="tablist" aria-label="Lead groups">
        {tabDefs.map((t) => {
          const c = tabCounts(t.key);
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={'sub-tab' + (tab === t.key ? ' on' : '')}
              onClick={() => setTab(t.key)}
            >
              {t.label}
              <span className="cnt">{c.total} · {c.new} new</span>
            </button>
          );
        })}
      </div>

      <div className="sub-filters">
        <select className="adm-input sub-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <select className="adm-input sub-select" value={sourcePage} onChange={(e) => setSourcePage(e.target.value)} aria-label="Filter by source page">
          <option value="">All sources</option>
          {sourceOptions.map((sp) => <option key={sp} value={sp}>{friendlySource(sp)}</option>)}
        </select>
        <input
          className="adm-input sub-search"
          placeholder="Search name, phone, email, fields…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search submissions"
        />
        {(status || sourcePage || q || (tab !== 'all' && tab !== 'other')) && (
          <button type="button" className="adm-btn ghost" onClick={clearFilters}>Clear filters</button>
        )}
      </div>

      {checked.size > 0 && (
        <div className="sub-bulk">
          <span className="lbl">{checked.size} selected</span>
          <button type="button" className="adm-btn ghost" onClick={() => runBulk('status', { status: 'contacted' })}>Mark contacted</button>
          <button type="button" className="adm-btn ghost" onClick={() => runBulk('status', { status: 'accepted' })}>Accept</button>
          <button type="button" className="adm-btn ghost" onClick={() => runBulk('status', { status: 'rejected' })}>Reject</button>
          <button type="button" className="adm-btn ghost" onClick={() => runBulk('status', { status: 'spam' })}>Mark spam</button>
          <button type="button" className="adm-btn ghost sub-danger" onClick={() => runBulk('delete')}>Delete</button>
        </div>
      )}

      <div className="sub-layout">
        <section className="sub-list">
          <div className="sub-list-head">
            <span>Leads</span>
            <span>{loading ? 'Loading…' : viewItems.length + ' shown'}</span>
          </div>
          <div className="sub-cards">
            {viewItems.map((s) => {
              const isSel = selected?._id === s._id;
              return (
                <div
                  key={s._id}
                  className={'sub-card' + (isSel ? ' sel' : '')}
                  onClick={() => openLead(s)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLead(s); } }}
                >
                  <input
                    type="checkbox"
                    className="sub-check"
                    checked={checked.has(s._id)}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const next = new Set(checked);
                      if (e.target.checked) next.add(s._id); else next.delete(s._id);
                      setChecked(next);
                    }}
                    aria-label={`Select ${s.name || 'lead'}`}
                  />
                  <div className="card-body">
                    <div className="name">
                      {s.status === 'new' && <span className="sub-dot" title="New" />}
                      {s.name || '(no name)'}
                    </div>
                    <div className="sub-meta">{friendlyForm(s.formType)} · {friendlySource(s.sourcePage)}</div>
                    <div className="sub-foot">
                      <span className={'adm-pill' + (s.status === 'new' ? ' red' : s.status === 'rejected' || s.status === 'spam' ? ' draft' : '')}>
                        {STATUS_LABELS[s.status] || s.status}
                      </span>
                      <span className="adm-faint" style={{ fontSize: 11.5 }}>{formatDateTime(s.createdAt)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
            {viewItems.length === 0 && (
              <div className="sub-empty">No submissions match these filters.</div>
            )}
          </div>
        </section>

        {selected ? (
          <section className="sub-detail">
            <div className="sub-detail-inner">
              <div className="sub-detail-head">
                <div>
                  <h2>{selected.name || '(no name)'}</h2>
                  <p className="sub-sub">{friendlyForm(selected.formType)} · {friendlySource(selected.sourcePage)} · Received {formatDateTime(selected.createdAt)}</p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button type="button" className="sub-back" onClick={() => setSelected(null)}>← Back</button>
                  <button type="button" className="adm-btn ghost" onClick={() => setSelected(null)}>Close</button>
                </div>
              </div>

              <div className="sub-actions">
                <button type="button" className="adm-btn" disabled={!waUrl} onClick={openWhatsApp}>WhatsApp</button>
                {selected.phone
                  ? <a className="adm-btn ghost" href={`tel:${selected.phone}`}>Call</a>
                  : <button type="button" className="adm-btn ghost" disabled>Call</button>}
                {selected.email
                  ? <a className="adm-btn ghost" href={`mailto:${selected.email}`}>Email</a>
                  : <button type="button" className="adm-btn ghost" disabled>Email</button>}
                <button type="button" className="adm-btn ghost" onClick={() => requestStatus('accepted')}>Accept</button>
                <button type="button" className="adm-btn ghost sub-danger" onClick={() => requestStatus('rejected')}>Reject</button>
                <button
                  type="button"
                  className="adm-btn ghost sub-danger"
                  onClick={() => askConfirm(
                    'Delete lead?',
                    `Delete "${selected.name || 'this lead'}"? This cannot be undone.`,
                    async () => {
                      try {
                        await api.deleteSubmission(selected._id);
                        setItems((xs) => xs.filter((x) => x._id !== selected._id));
                        setAll((xs) => xs.filter((x) => x._id !== selected._id));
                        setSelected(null);
                        showToast('Lead deleted');
                      } catch (e) {
                        showToast('Delete failed: ' + e.message, true);
                      }
                    },
                    true,
                  )}
                >
                  Delete lead
                </button>
              </div>

              <label className="sub-field" style={{ marginTop: 12 }}>
                <span className="k">Status</span>
                <select className="adm-input" value={selected.status} onChange={(e) => { void afterPatch({ status: e.target.value }, 'Status updated'); }}>
                  {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
              </label>

              <label className="sub-field">
                <span className="k">Follow-up date</span>
                <input
                  type="date"
                  className="adm-input"
                  value={selected.followUpDate ? selected.followUpDate.slice(0, 10) : ''}
                  onChange={(e) => { void afterPatch({ followUpDate: e.target.value || '' }, e.target.value ? 'Follow-up date updated' : 'Follow-up date cleared'); }}
                />
              </label>

              <label className="sub-field" style={{ marginTop: 12 }}>
                <span className="k">WhatsApp template</span>
                <select className="adm-input" value={waKey} onChange={(e) => setWaKey(e.target.value)}>
                  {TEMPLATE_FIELDS.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
                </select>
              </label>

              <div className="sub-grid2">
                <div className="sub-field"><div className="k">Form type</div><div className="v">{friendlyForm(selected.formType)}</div></div>
                <div className="sub-field">
                  <div className="k">Source page</div>
                  <div className="v">
                    {friendlySource(selected.sourcePage)}
                    {selected.sourcePage && selected.sourcePage !== friendlySource(selected.sourcePage) ? ` (${selected.sourcePage})` : ''}
                  </div>
                </div>
                <div className="sub-field"><div className="k">Received</div><div className="v">{formatDateTime(selected.createdAt)}</div></div>
                {selected.followUpDate && (
                  <div className="sub-field"><div className="k">Follow-up</div><div className="v">{formatDate(selected.followUpDate)}</div></div>
                )}
                {Object.entries(selected.fields || {}).map(([k, v]) => (
                  <div className="sub-field" key={k}>
                    <div className="k">{k}</div>
                    <div className="v">{Array.isArray(v) ? v.join(', ') : String(v)}</div>
                  </div>
                ))}
              </div>

              <div className="sub-section">
                <h3>Assign counselor</h3>
                <input
                  key={selected._id + ':' + (selected.assignedTo || '')}
                  className="adm-input"
                  defaultValue={selected.assignedTo || ''}
                  placeholder="Counselor email / name"
                  onBlur={(e) => {
                    if ((e.target.value || '') !== (selected.assignedTo || '')) void afterPatch({ assignedTo: e.target.value }, 'Assignee updated');
                  }}
                />
              </div>

              <div className="sub-section">
                <h3>Notes ({selected.notes?.length || 0})</h3>
                {(selected.notes || []).length === 0 && <p className="adm-muted" style={{ fontSize: 12.5 }}>No notes yet.</p>}
                {(selected.notes || []).map((n, i) => (
                  <div className="sub-note" key={i}>
                    <div>{n.text}</div>
                    <div className="who">{n.by || 'Admin'} · {formatDateTime(n.at)}</div>
                  </div>
                ))}
                <textarea
                  className="adm-input"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add an internal note…"
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button type="button" className="adm-btn" onClick={saveNote} disabled={!note.trim()}>Save note</button>
                </div>
              </div>

              <div className="sub-section">
                <h3>History</h3>
                <ul className="sub-timeline">
                  {historyEntries(selected).map((h, i) => (
                    <li key={i}>
                      <div className="act">{h.action}</div>
                      <div className="who">{h.adminName || 'System'}{h.adminEmail ? ` · ${h.adminEmail}` : ''} · {formatDateTime(h.at)}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ) : (
          <div className="sub-empty adm-card">Select a lead to view details, status, notes and history.</div>
        )}
      </div>

      <section className="adm-card sub-templates">
        <div className="sub-list-head">
          <span>WhatsApp templates</span>
          <span>Used in the WhatsApp message · {"{name}"} inserts the lead&apos;s name</span>
        </div>
        <div className="sub-detail-inner">
          <div className="sub-grid2">
            {TEMPLATE_FIELDS.map((f) => (
              <label className="sub-field" key={f.key}>
                <span className="k">{f.label}</span>
                <textarea
                  className="adm-input"
                  rows={3}
                  value={templates[f.key]}
                  onChange={(e) => setTemplates((xs) => ({ ...xs, [f.key]: e.target.value }))}
                  disabled={!templatesReady}
                />
              </label>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button type="button" className="adm-btn" onClick={saveTemplates} disabled={!templatesReady}>Save templates</button>
          </div>
        </div>
      </section>

      {confirm && (
        <div className="confirm-backdrop" onClick={() => setConfirm(null)}>
          <div className="confirm-box" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{confirm.title}</h3>
            <p className="adm-muted" style={{ margin: '0 0 16px', fontSize: 13 }}>{confirm.body}</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="adm-btn ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button
                type="button"
                className={'adm-btn' + (confirm.danger ? ' sub-danger' : '')}
                onClick={() => { const fn = confirm.onConfirm; setConfirm(null); fn(); }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={'toast' + (toast.isError ? ' error' : '')} role="status">{toast.msg}</div>
      )}
    </div>
  );
}