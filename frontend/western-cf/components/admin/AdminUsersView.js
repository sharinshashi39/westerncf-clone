'use client';
import { useState } from 'react';

export default function AdminUsersView({ d, session, onRefresh }) {
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');
  const users = d.users || [];

  async function addAdmin(e) {
    e.preventDefault();
    setErr('');
    const fd = new FormData(e.target);
    const r = await fetch('/api/admin-users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: fd.get('name'),
        email: fd.get('email'),
        password: fd.get('password'),
        role: fd.get('role') || 'admin',
      }),
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) setErr(json.error || 'Failed to add admin');
    else {
      e.target.reset();
      onRefresh();
    }
  }

  async function saveEdit(e) {
    e.preventDefault();
    setErr('');
    const r = await fetch('/api/admin-users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) setErr(json.error || 'Failed to update admin');
    else {
      setEditing(null);
      onRefresh();
    }
  }

  async function remove(id) {
    setErr('');
    if (!confirm('Delete this admin user?')) return;
    const r = await fetch('/api/admin-users?id=' + encodeURIComponent(id), {
      method: 'DELETE',
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) setErr(json.error || 'Delete failed');
    else onRefresh();
  }

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <h1 className="m-0 text-[24px] font-bold text-gray-900">Admin Users</h1>
      </header>

      {err && (
        <div className="px-4 py-2.5 rounded-xl bg-red-50 border border-solid border-red-200 text-red-700 text-[13px]">
          {err}
        </div>
      )}

      <div className="bg-white rounded-xl border border-solid border-gray-200 p-5 space-y-4">
        <h2 className="m-0 text-[16px] font-semibold text-gray-900">Admins</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 text-[12px] uppercase">
                <th className="py-2 px-2">Name</th>
                <th className="py-2 px-2">Email</th>
                <th className="py-2 px-2">Role</th>
                <th className="py-2 px-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-2.5 px-2 font-medium text-gray-900">{u.name}</td>
                  <td className="py-2.5 px-2 text-gray-600">{u.email}</td>
                  <td className="py-2.5 px-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[11.5px] font-medium">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 space-x-2">
                    <button
                      type="button"
                      onClick={() => setEditing({ _id: u._id, name: u.name, email: u.email, role: u.role, password: '' })}
                      className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12px] font-medium border-0 cursor-pointer"
                    >
                      Edit / Password
                    </button>
                    {u._id !== session?._id && (
                      <button
                        type="button"
                        onClick={() => remove(u._id)}
                        className="px-3 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 text-[12px] font-medium border-0 cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={addAdmin} className="pt-3 border-t border-gray-100 flex flex-wrap gap-2">
          <input
            name="name"
            placeholder="Name"
            required
            className="flex-1 min-w-[140px] px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            required
            className="flex-1 min-w-[140px] px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
          />
          <select
            name="role"
            defaultValue="admin"
            className="px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px] bg-white"
          >
            <option value="admin">admin</option>
            <option value="super-admin">super-admin</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer"
          >
            Add admin
          </button>
        </form>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={saveEdit} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <h3 className="m-0 text-[17px] font-bold text-gray-900">Edit Admin User</h3>
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Name
              </span>
              <input
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                Email
              </span>
              <input
                type="email"
                required
                value={editing.email}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="block text-[11.5px] font-semibold text-gray-500 uppercase mb-1">
                New Password (leave blank to keep current)
              </span>
              <input
                type="password"
                value={editing.password}
                onChange={(e) => setEditing({ ...editing, password: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-solid border-gray-300 text-[13px]"
              />
            </label>
            <div className="flex justify-end gap-2">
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
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
