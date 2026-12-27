'use client';
import { useState } from 'react';

export default function LeadsView({ d, onRefresh }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedLead, setSelectedLead] = useState(null);

  const leads = (d.leads || []).filter(
    (l) => statusFilter === 'All' || l.status === statusFilter
  );

  async function setStatus(id, status) {
    await fetch('/api/leads', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id: id, status }),
    });
    if (selectedLead?._id === id) setSelectedLead({ ...selectedLead, status });
    onRefresh();
  }

  async function remove(id) {
    if (!confirm('Delete this submission?')) return;
    await fetch('/api/leads?id=' + encodeURIComponent(id), { method: 'DELETE' });
    if (selectedLead?._id === id) setSelectedLead(null);
    onRefresh();
  }

  function exportCsv() {
    const rows = ['id,status,formType,page,createdAt,fields'].concat(
      leads.map((l) =>
        [l._id, l.status, l.formType, l.page, l.createdAt, JSON.stringify(l.fields || {})]
          .map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"')
          .join(',')
      )
    );
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'leads.csv';
    a.click();
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-0 text-[24px] font-bold text-gray-900">Form Submissions</h1>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white border border-solid border-gray-300 text-[13px]"
          >
            <option>All</option>
            <option>New</option>
            <option>Replied</option>
          </select>
          <button
            type="button"
            onClick={exportCsv}
            className="px-4 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer"
          >
            Export CSV
          </button>
        </div>
      </header>

      <div className="bg-white rounded-xl border border-solid border-gray-200 p-5 overflow-x-auto">
        <h2 className="m-0 mb-3 text-[16px] font-semibold text-gray-900">
          Submissions ({leads.length})
        </h2>
        {leads.length === 0 ? (
          <p className="text-gray-500 m-0">No form submissions matching this filter.</p>
        ) : (
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 text-[12px] uppercase">
                <th className="py-2.5 px-2">Date</th>
                <th className="py-2.5 px-2">Summary</th>
                <th className="py-2.5 px-2">Page</th>
                <th className="py-2.5 px-2">Type</th>
                <th className="py-2.5 px-2">Status</th>
                <th className="py-2.5 px-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leads.map((l) => {
                const f = l.fields || {};
                const summary = f.name || f.full_name || f.email || f.phone || Object.values(f)[0] || '—';
                return (
                  <tr key={l._id}>
                    <td className="py-2.5 px-2 whitespace-nowrap text-gray-600">
                      {new Date(l.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-2 font-medium text-gray-900">{String(summary)}</td>
                    <td className="py-2.5 px-2 text-gray-600">{l.page || '/'}</td>
                    <td className="py-2.5 px-2 text-gray-600">{l.formType || 'Contact'}</td>
                    <td className="py-2.5 px-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${
                          l.status === 'New'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedLead(l)}
                        className="px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12px] font-medium border-0 cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setStatus(l._id, l.status === 'New' ? 'Replied' : 'New')
                        }
                        className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[12px] font-medium border-0 cursor-pointer"
                      >
                        {l.status === 'New' ? 'Mark Replied' : 'Mark New'}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(l._id)}
                        className="px-2.5 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 text-[12px] font-medium border-0 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="m-0 text-[17px] font-bold text-gray-900">
                Submission Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="px-3 py-1 rounded-lg bg-gray-100 text-gray-700 border-0 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="text-[12.5px] text-gray-500">
              Submitted {new Date(selectedLead.createdAt).toLocaleString()} on{' '}
              <strong>{selectedLead.page || '/'}</strong> ({selectedLead.formType})
            </div>
            <div className="border border-solid border-gray-200 rounded-xl divide-y divide-gray-100">
              {Object.entries(selectedLead.fields || {}).length === 0 ? (
                <div className="p-4 text-gray-500 text-[13px]">No fields recorded.</div>
              ) : (
                Object.entries(selectedLead.fields || {}).map(([k, v]) => (
                  <div key={k} className="p-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <span className="text-[12px] font-semibold text-gray-500 uppercase">{k}</span>
                    <span className="text-[13.5px] text-gray-900 break-words">{String(v)}</span>
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  setStatus(
                    selectedLead._id,
                    selectedLead.status === 'New' ? 'Replied' : 'New'
                  )
                }
                className="px-4 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer"
              >
                {selectedLead.status === 'New' ? 'Mark as Replied' : 'Mark as New'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
