'use client';
import { useState } from 'react';

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('admin@westerncf.com');
  const [password, setPassword] = useState('Admin@12345');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await r.json().catch(() => ({}));
      if (r.ok) onLogin(json.session);
      else setErr(json.error || 'Invalid credentials');
    } catch {
      setErr('Unable to reach backend server');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-adminbg p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-[380px] bg-white rounded-2xl border border-solid border-gray-200 shadow-lg p-8 space-y-5"
      >
        <div>
          <div className="text-[22px] font-extrabold tracking-wide">
            <span className="text-brand">WESTERN</span>{' '}
            <span className="text-gray-900">Admin</span>
          </div>
          <p className="text-[13px] text-gray-500 mt-1 mb-0">
            Sign in to manage website pages, team, menus, and leads.
          </p>
        </div>

        <div className="space-y-3">
          <label className="block">
            <span className="block text-[12px] font-semibold text-gray-600 uppercase mb-1">
              Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@westerncf.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-solid border-gray-300 text-[14px] outline-none focus:border-brand"
            />
          </label>
          <label className="block">
            <span className="block text-[12px] font-semibold text-gray-600 uppercase mb-1">
              Password
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-solid border-gray-300 text-[14px] outline-none focus:border-brand"
            />
          </label>
        </div>

        {err && (
          <div className="px-3 py-2 rounded-lg bg-red-50 border border-solid border-red-200 text-red-700 text-[13px]">
            {err}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full py-2.5 px-4 rounded-lg bg-brand hover:bg-red-700 text-white font-semibold text-[14px] border-0 cursor-pointer disabled:opacity-60"
        >
          {busy ? 'Signing in…' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
