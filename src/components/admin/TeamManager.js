'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { ImageField } from '@/components/admin/MediaPicker';

const photoSrc = (p) => (p ? (p.startsWith('http') || p.startsWith('/') ? p : '/' + p.replace(/^\/+/, '')) : '');

export default function TeamManager({ embedded = false }) {
  const [employees, setEmployees] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('employees');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // employee form or null
  const [picking, setPicking] = useState(null); // team being member-picked
  const [picked, setPicked] = useState([]); // ordered member ids
  const [newTeamName, setNewTeamName] = useState('');
  const [busy, setBusy] = useState(false);
  const newTeamRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const d = await api.listTeams();
      setTeams(d.teams || []);
      setEmployees(d.employees || []);
    } catch (e) { alert('Load failed: ' + e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { void (async () => { await load(); })(); }, []);

  const teamName = useMemo(() => Object.fromEntries(teams.map((t) => [t._id, t.name])), [teams]);
  const byId = useMemo(() => Object.fromEntries(employees.map((e) => [e._id, e])), [employees]);
  const shownTeams = teams.filter((t) => t.showOnWebsite);
  const shownEmployees = employees.filter((e) =>
    !q || e.name.toLowerCase().includes(q.toLowerCase()) || (e.designation || '').toLowerCase().includes(q.toLowerCase()));

  const saveEmployee = async () => {
    if (!editing.name?.trim()) { alert('Employee name is required'); return; }
    setBusy(true);
    try {
      const body = {
        name: editing.name, designation: editing.designation || '', photo: editing.photo || '',
        email: editing.email || '', phone: editing.phone || '', bio: editing.bio || '',
        visible: editing.visible !== false,
      };
      let saved;
      if (editing._id) saved = await api.updateEmployee(editing._id, body);
      else saved = await api.createEmployee(body);
      if (picking && !editing._id) setPicked((p) => [...p, saved._id]);
      setEditing(null);
      await load();
    } catch (e) { alert('Save failed: ' + e.message); }
    finally { setBusy(false); }
  };

  const deleteEmployee = async (e) => {
    if (!confirm(`Delete employee ${e.name}? They will be removed from all teams.`)) return;
    try { await api.deleteEmployee(e._id); await load(); }
    catch (err) { alert('Delete failed: ' + err.message); }
  };

  const toggleEmployeeVisible = async (e) => {
    try { await api.updateEmployee(e._id, { visible: e.visible === false }); await load(); }
    catch (err) { alert(err.message); }
  };

  const createTeam = async () => {
    if (!newTeamName.trim()) {
      alert('Type a team name first, e.g. Dhaka Office');
      newTeamRef.current?.focus();
      return;
    }
    setBusy(true);
    try { await api.createTeam({ name: newTeamName.trim() }); setNewTeamName(''); await load(); }
    catch (e) { alert('Create failed: ' + e.message); }
    finally { setBusy(false); }
  };

  const renameTeam = async (t) => {
    const name = prompt('Team name', t.name);
    if (!name?.trim() || name.trim() === t.name) return;
    try { await api.updateTeam(t._id, { name: name.trim() }); await load(); }
    catch (e) { alert(e.message); }
  };

  const toggleShow = async (t) => {
    try { await api.updateTeam(t._id, { showOnWebsite: !t.showOnWebsite }); await load(); }
    catch (e) { alert(e.message); }
  };

  const deleteTeam = async (t) => {
    if (!confirm(`Delete team "${t.name}"? Employees stay in the directory.`)) return;
    try { await api.deleteTeam(t._id); await load(); }
    catch (e) { alert('Delete failed: ' + e.message); }
  };

  const openPicker = (t) => { setPicking(t); setPicked([...(t.members || [])]); };
  const savePicker = async () => {
    setBusy(true);
    try { await api.setTeamMembers(picking._id, picked); setPicking(null); await load(); }
    catch (e) { alert('Save failed: ' + e.message); }
    finally { setBusy(false); }
  };
  const movePicked = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= picked.length) return;
    const copy = [...picked];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    setPicked(copy);
  };

  const field = (label, key, placeholder) => (
    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 10 }}>
      {label}
      <input className="adm-input" style={{ marginTop: 4 }} value={editing[key] || ''}
        placeholder={placeholder || ''} onChange={(e) => setEditing({ ...editing, [key]: e.target.value })} />
    </label>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 10 }}>
        {embedded ? <h2 style={{ fontSize: 19, margin: 0 }}>👥 Team members shown on this page</h2> : <h1 style={{ fontSize: 24, margin: 0 }}>Team &amp; Employees</h1>}
        <button onClick={() => setEditing({ name: '', designation: '', photo: '', email: '', phone: '', bio: '', visible: true })}>
          + Add employee
        </button>
      </div>
      <p className="adm-muted" style={{ fontSize: 13, margin: '0 0 14px' }}>
        Employees are stored once, like pictures in Media. Build any number of teams by picking existing
        employees, then tick <strong>Show on website</strong> on the team(s) the public Team page should display.
        {shownTeams.length === 0
          ? ' Right now no team is ticked, so all visible employees show on the website.'
          : ` Currently showing: ${shownTeams.map((t) => t.name).join(', ')}.`}
      </p>

      <div className="adm-tabs" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
        <button type="button" className={`adm-tab${tab === 'employees' ? ' on' : ''}`} onClick={() => setTab('employees')}>
          Employees ({employees.length})
        </button>
        <button type="button" className={`adm-tab${tab === 'teams' ? ' on' : ''}`} onClick={() => setTab('teams')}>
          Teams ({teams.length})
        </button>
        {tab === 'employees' && (
          <input className="adm-input" placeholder="Search employees…" value={q}
            onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 240, marginLeft: 8 }} />
        )}
      </div>

      {loading ? <div>Loading…</div> : tab === 'employees' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
          {shownEmployees.map((e) => (
            <div key={e._id} className="adm-card" style={{ padding: 14, opacity: e.visible === false ? 0.55 : 1 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                {photoSrc(e.photo) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoSrc(e.photo)} alt={e.name} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: '50%' }} />
                ) : (
                  <span style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--adm-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                    {e.name.slice(0, 1)}
                  </span>
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{e.name}</div>
                  <div className="adm-muted" style={{ fontSize: 12 }}>{e.designation || '—'}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', margin: '10px 0' }}>
                {(e.teamIds || []).length === 0
                  ? <span className="adm-muted" style={{ fontSize: 11 }}>No team yet</span>
                  : e.teamIds.map((id) => (
                    <span key={id} style={{ fontSize: 11, border: '1px solid var(--adm-border)', borderRadius: 999, padding: '2px 8px' }}>
                      {teamName[id] || id}
                    </span>
                  ))}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" onClick={() => setEditing({ ...e })}>Edit</button>
                <button type="button" onClick={() => toggleEmployeeVisible(e)}>{e.visible === false ? 'Show' : 'Hide'}</button>
                <button type="button" onClick={() => deleteEmployee(e)} style={{ color: '#E82030', borderColor: '#E82030' }}>Delete</button>
              </div>
            </div>
          ))}
          {shownEmployees.length === 0 && <p className="adm-muted">No employees found. Add the first one above.</p>}
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
            <input ref={newTeamRef} className="adm-input" placeholder="Type new team name, e.g. Dhaka Office" value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)} style={{ maxWidth: 300 }}
              onKeyDown={(e) => { if (e.key === 'Enter') void createTeam(); }} />
            <button type="button" onClick={createTeam} disabled={busy} style={{ color: '#E82030', borderColor: '#E82030' }}>{busy ? 'Creating…' : '+ Create team'}</button>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {teams.map((t) => (
              <div key={t._id} className="adm-card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <strong style={{ fontSize: 16 }}>{t.name}</strong>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <label style={{ fontSize: 12.5, fontWeight: 600, display: 'flex', gap: 6, alignItems: 'center', marginRight: 4 }}>
                      <input type="checkbox" checked={Boolean(t.showOnWebsite)} onChange={() => toggleShow(t)} />
                      Show on website
                    </label>
                    <button type="button" onClick={() => openPicker(t)}>Pick members</button>
                    <button type="button" onClick={() => renameTeam(t)}>Rename</button>
                    <button type="button" onClick={() => deleteTeam(t)} style={{ color: '#E82030', borderColor: '#E82030' }}>Delete</button>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  {(t.members || []).length === 0
                    ? <span className="adm-muted" style={{ fontSize: 12.5 }}>No members yet — click Pick members.</span>
                    : t.members.map((id) => byId[id]).filter(Boolean).map((e) => (
                      <span key={e._id} style={{ display: 'flex', gap: 6, alignItems: 'center', border: '1px solid var(--adm-border)', borderRadius: 999, padding: '3px 10px 3px 3px', fontSize: 12.5 }}>
                        {photoSrc(e.photo) && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={photoSrc(e.photo)} alt="" style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }} />
                        )}
                        {e.name}
                      </span>
                    ))}
                </div>
              </div>
            ))}
            {teams.length === 0 && <p className="adm-muted">No teams yet. Create one above.</p>}
          </div>
        </div>
      )}

      {/* Employee add/edit modal */}
      {editing && (
        <div onClick={() => setEditing(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} className="adm-card"
            style={{ width: 520, maxWidth: '96vw', maxHeight: '92vh', overflowY: 'auto', padding: 20, background: 'var(--adm-surface)', color: 'var(--adm-text)' }}>
            <strong style={{ fontSize: 17 }}>{editing._id ? 'Edit employee' : 'Add employee'}</strong>
            <div style={{ marginTop: 14 }}>
              {field('Full name *', 'name', 'e.g. Rahim Uddin')}
              {field('Designation', 'designation', 'e.g. Senior Counselor')}
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 10 }}>
                Photo (click picture to choose from Media or upload)
                <div style={{ marginTop: 4 }}>
                  <ImageField value={editing.photo || ''} onChange={(url) => setEditing({ ...editing, photo: url })} />
                </div>
              </div>
              {field('Email', 'email')}
              {field('Phone', 'phone')}
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 10 }}>
                Bio
                <textarea className="adm-input" rows={3} style={{ marginTop: 4 }} value={editing.bio || ''}
                  onChange={(e) => setEditing({ ...editing, bio: e.target.value })} />
              </label>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 14 }}>
                <input type="checkbox" checked={editing.visible !== false}
                  onChange={(e) => setEditing({ ...editing, visible: e.target.checked })} />
                Visible on website
              </label>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" onClick={() => setEditing(null)}>Cancel</button>
              <button type="button" onClick={saveEmployee} disabled={busy} style={{ color: '#E82030', borderColor: '#E82030' }}>
                {busy ? 'Saving…' : 'Save employee'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Team member picker modal */}
      {picking && (
        <div onClick={() => setPicking(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} className="adm-card"
            style={{ width: 720, maxWidth: '96vw', maxHeight: '92vh', overflowY: 'auto', padding: 20, background: 'var(--adm-surface)', color: 'var(--adm-text)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <strong style={{ fontSize: 17 }}>Pick members — {picking.name}</strong>
              <button type="button" onClick={() => setEditing({ name: '', designation: '', photo: '', email: '', phone: '', bio: '', visible: true })}>
                + Add new employee
              </button>
            </div>
            <p className="adm-muted" style={{ fontSize: 12.5, margin: '6px 0 12px' }}>
              Tick existing employees to put them in this team. Order below is the order on the website.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
              {employees.map((e) => {
                const on = picked.includes(e._id);
                return (
                  <label key={e._id} style={{
                    display: 'flex', gap: 8, alignItems: 'center', padding: 8, cursor: 'pointer',
                    border: `1px solid ${on ? '#E82030' : 'var(--adm-border)'}`, borderRadius: 8, fontSize: 13,
                  }}>
                    <input type="checkbox" checked={on}
                      onChange={() => setPicked(on ? picked.filter((id) => id !== e._id) : [...picked, e._id])} />
                    {photoSrc(e.photo) && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photoSrc(e.photo)} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
                    )}
                    <span style={{ minWidth: 0 }}>
                      <strong style={{ display: 'block', fontSize: 13 }}>{e.name}</strong>
                      <span className="adm-muted" style={{ fontSize: 11.5 }}>{e.designation}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {picked.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <strong style={{ fontSize: 13 }}>Website order</strong>
                {picked.map((id, i) => byId[id] && (
                  <div key={id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--adm-border)', fontSize: 13 }}>
                    <span style={{ flex: 1 }}>{i + 1}. {byId[id].name}</span>
                    <button type="button" onClick={() => movePicked(i, -1)}>↑</button>
                    <button type="button" onClick={() => movePicked(i, 1)}>↓</button>
                    <button type="button" onClick={() => setPicked(picked.filter((x) => x !== id))}>Remove</button>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button type="button" onClick={() => setPicking(null)}>Cancel</button>
              <button type="button" onClick={savePicker} disabled={busy} style={{ color: '#E82030', borderColor: '#E82030' }}>
                {busy ? 'Saving…' : `Save team (${picked.length} member${picked.length === 1 ? '' : 's'})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
