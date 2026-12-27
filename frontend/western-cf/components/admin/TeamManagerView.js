'use client';
import { useEffect, useState } from 'react';
import MediaPickerModal from './MediaPickerModal';

const EMPTY_MEMBER = {
  _id: '',
  name: '',
  designation: '',
  photo: '',
  bio: '',
  email: '',
  phone: '',
  teamIds: [],
  teamOrders: {},
  order: 1,
  visible: true,
};

export default function TeamManagerView({ d, onRefresh }) {
  const [subTab, setSubTab] = useState('teams');
  const [teams, setTeams] = useState([]);
  const [members, setMembers] = useState([]);
  const [newTeamName, setNewTeamName] = useState('');
  const [editingMember, setEditingMember] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setTeams((d.teams || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0)));
    setMembers((d.members || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0)));
  }, [d.teams, d.members]);

  function flash(text) {
    setMsg(text);
    setTimeout(() => setMsg(''), 2500);
  }

  async function addTeam(e) {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    const r = await fetch('/api/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newTeamName.trim(),
        order: teams.length + 1,
        visible: true,
      }),
    });
    if (r.ok) {
      setNewTeamName('');
      await onRefresh();
      flash('Team added');
    }
  }

  async function saveTeam(team) {
    const r = await fetch('/api/teams', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        _id: team._id,
        name: team.name,
        order: Number(team.order || 0),
        visible: team.visible !== false,
      }),
    });
    if (r.ok) {
      await onRefresh();
      flash('Team saved');
    }
  }

  async function deleteTeam(team) {
    if (!confirm(`Delete team "${team.name}"?`)) return;
    const r = await fetch('/api/teams?id=' + encodeURIComponent(team._id), {
      method: 'DELETE',
    });
    if (r.ok) {
      await onRefresh();
      flash('Team deleted');
    }
  }

  async function saveMember(e) {
    e.preventDefault();
    if (!editingMember?.name?.trim()) return;
    const isNew = !editingMember._id;
    const r = await fetch('/api/team-members', {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...editingMember,
        order: Number(editingMember.order || 0),
      }),
    });
    if (r.ok) {
      setEditingMember(null);
      await onRefresh();
      flash(isNew ? 'Member added' : 'Member updated');
    }
  }

  async function toggleMemberVisible(m) {
    const r = await fetch('/api/team-members', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id: m._id, visible: !(m.visible !== false) }),
    });
    if (r.ok) await onRefresh();
  }

  async function deleteMember(m) {
    if (!confirm(`Delete member "${m.name}"?`)) return;
    const r = await fetch('/api/team-members?id=' + encodeURIComponent(m._id), {
      method: 'DELETE',
    });
    if (r.ok) {
      await onRefresh();
      flash('Member deleted');
    }
  }

  function toggleMemberTeam(teamId) {
    setEditingMember((prev) => {
      const current = prev.teamIds || [];
      const has = current.includes(teamId);
      const nextIds = has ? current.filter((id) => id !== teamId) : [...current, teamId];
      const nextOrders = { ...(prev.teamOrders || {}) };
      if (!has && nextOrders[teamId] === undefined) nextOrders[teamId] = prev.order || 1;
      return { ...prev, teamIds: nextIds, teamOrders: nextOrders };
    });
  }

  function visibleMemberCount(teamId) {
    return members.filter((m) => m.visible !== false && (m.teamIds || []).includes(teamId)).length;
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="m-0 text-[24px] font-bold text-gray-900">Team Management</h1>
          {msg && (
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[12px] font-semibold">
              {msg}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('teams')}
            className={`px-4 py-2 rounded-lg text-[13px] font-semibold border border-solid cursor-pointer ${
              subTab === 'teams'
                ? 'bg-brand border-brand text-white'
                : 'bg-white border-gray-300 text-gray-700'
            }`}
          >
            Teams ({teams.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('members')}
            className={`px-4 py-2 rounded-lg text-[13px] font-semibold border border-solid cursor-pointer ${
              subTab === 'members'
                ? 'bg-brand border-brand text-white'
                : 'bg-white border-gray-300 text-gray-700'
            }`}
          >
            Members ({members.length})
          </button>
        </div>
      </header>

      {subTab === 'teams' ? (
        <div className="bg-white rounded-xl border border-solid border-gray-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="m-0 text-[16px] font-semibold text-gray-900">Team Groups</h2>
              <p className="m-0 mt-0.5 text-[12.5px] text-gray-500">
                Visitors click a team tab on team.html to view its members. Counts update automatically.
              </p>
            </div>
            <form onSubmit={addTeam} className="flex items-center gap-2">
              <input
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="New team name…"
                className="px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer"
              >
                + Add team
              </button>
            </form>
          </div>

          <div className="divide-y divide-gray-100">
            {teams.map((t) => (
              <div key={t._id} className="py-3 flex flex-wrap items-center gap-3">
                <input
                  value={t.name}
                  onChange={(e) =>
                    setTeams((prev) =>
                      prev.map((x) => (x._id === t._id ? { ...x, name: e.target.value } : x))
                    )
                  }
                  className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13.5px] font-medium"
                />
                <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-[12px] font-medium">
                  {visibleMemberCount(t._id)} visible members
                </span>
                <label className="flex items-center gap-1.5 text-[12.5px] text-gray-600">
                  Order
                  <input
                    type="number"
                    value={t.order ?? 0}
                    onChange={(e) =>
                      setTeams((prev) =>
                        prev.map((x) => (x._id === t._id ? { ...x, order: Number(e.target.value) } : x))
                      )
                    }
                    className="w-16 px-2 py-1.5 rounded-lg border border-solid border-gray-300 text-[13px]"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    saveTeam({ ...t, visible: !(t.visible !== false) })
                  }
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border-0 cursor-pointer ${
                    t.visible !== false
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {t.visible !== false ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => saveTeam(t)}
                  className="px-3.5 py-1.5 rounded-lg bg-gray-900 text-white text-[12.5px] font-medium border-0 cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => deleteTeam(t)}
                  className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-[12.5px] font-medium border-0 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-solid border-gray-200 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="m-0 text-[16px] font-semibold text-gray-900">Team Members</h2>
                <p className="m-0 mt-0.5 text-[12.5px] text-gray-500">
                  Assign a member to one or more teams and set their ascending display order per team.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingMember({
                    ...EMPTY_MEMBER,
                    order: members.length + 1,
                    teamIds: teams[0] ? [teams[0]._id] : [],
                    teamOrders: teams[0] ? { [teams[0]._id]: members.length + 1 } : {},
                  })
                }
                className="px-4 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer"
              >
                + Add member
              </button>
            </div>

            <div className="divide-y divide-gray-100">
              {members.map((m) => {
                const imgSrc = m.photo
                  ? m.photo.startsWith('/')
                    ? m.photo
                    : '/' + m.photo
                  : '';
                const teamNames = (m.teamIds || [])
                  .map((tid) => teams.find((t) => t._id === tid)?.name)
                  .filter(Boolean);
                return (
                  <div key={m._id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-[220px]">
                      <div className="w-11 h-11 rounded-full bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center text-gray-400 text-[12px]">
                        {imgSrc ? (
                          <img src={imgSrc} alt={m.name} className="w-full h-full object-cover" />
                        ) : (
                          'No img'
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{m.name}</div>
                        <div className="text-[12px] text-gray-500">{m.designation || '—'}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {teamNames.length ? (
                        teamNames.map((tn) => (
                          <span
                            key={tn}
                            className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[11.5px] font-medium"
                          >
                            {tn}
                          </span>
                        ))
                      ) : (
                        <span className="text-[12px] text-gray-400">Unassigned</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleMemberVisible(m)}
                        className={`px-2.5 py-1 rounded-lg text-[12px] font-semibold border-0 cursor-pointer ${
                          m.visible !== false
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {m.visible !== false ? 'Visible' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMember({ ...EMPTY_MEMBER, ...m })}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12.5px] font-medium border-0 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMember(m)}
                        className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-[12.5px] font-medium border-0 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {editingMember && (
            <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
              <form
                onSubmit={saveMember}
                className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <h3 className="m-0 text-[17px] font-bold text-gray-900">
                    {editingMember._id ? `Edit: ${editingMember.name}` : 'Add Team Member'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingMember(null)}
                    className="px-3 py-1 rounded-lg bg-gray-100 text-gray-700 border-0 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                      Full Name *
                    </span>
                    <input
                      required
                      value={editingMember.name}
                      onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                      Designation
                    </span>
                    <input
                      value={editingMember.designation || ''}
                      onChange={(e) =>
                        setEditingMember({ ...editingMember, designation: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                      Email
                    </span>
                    <input
                      value={editingMember.email || ''}
                      onChange={(e) => setEditingMember({ ...editingMember, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                      Phone
                    </span>
                    <input
                      value={editingMember.phone || ''}
                      onChange={(e) => setEditingMember({ ...editingMember, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
                    />
                  </label>
                </div>

                <div>
                  <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                    Photo
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      value={editingMember.photo || ''}
                      onChange={(e) => setEditingMember({ ...editingMember, photo: e.target.value })}
                      placeholder="assets/img/... or /uploads/..."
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
                    Bio / Details
                  </span>
                  <textarea
                    rows={3}
                    value={editingMember.bio || ''}
                    onChange={(e) => setEditingMember({ ...editingMember, bio: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
                  />
                </label>

                <div>
                  <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-2">
                    Teams &amp; Order Inside Each Team
                  </span>
                  <div className="space-y-2 border border-solid border-gray-200 rounded-xl p-3">
                    {teams.map((t) => {
                      const checked = (editingMember.teamIds || []).includes(t._id);
                      const tOrder =
                        editingMember.teamOrders?.[t._id] ?? editingMember.order ?? 1;
                      return (
                        <div key={t._id} className="flex items-center justify-between gap-2">
                          <label className="flex items-center gap-2 text-[13px] font-medium text-gray-800 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleMemberTeam(t._id)}
                            />
                            {t.name}
                          </label>
                          {checked && (
                            <label className="flex items-center gap-1.5 text-[12px] text-gray-500">
                              Order #
                              <input
                                type="number"
                                value={tOrder}
                                onChange={(e) =>
                                  setEditingMember({
                                    ...editingMember,
                                    teamOrders: {
                                      ...(editingMember.teamOrders || {}),
                                      [t._id]: Number(e.target.value),
                                    },
                                  })
                                }
                                className="w-16 px-2 py-1 rounded border border-solid border-gray-300 text-[12.5px]"
                              />
                            </label>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center gap-2 text-[13px] font-medium text-gray-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingMember.visible !== false}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, visible: e.target.checked })
                    }
                  />
                  Show on website (Visible)
                </label>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingMember(null)}
                    className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-[13px] font-medium border-0 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer"
                  >
                    Save member
                  </button>
                </div>
              </form>
            </div>
          )}

          <MediaPickerModal
            open={pickerOpen}
            onClose={() => setPickerOpen(false)}
            onSelect={(url) =>
              setEditingMember((prev) => (prev ? { ...prev, photo: url } : prev))
            }
          />
        </div>
      )}
    </div>
  );
}
