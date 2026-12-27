'use client';

export default function DashboardView({ d, dbMode, onRefresh, onGo, onEditPage }) {
  const leads = d.leads || [];
  const pages = d.pages || [];
  const newLeads = leads.filter((l) => l.status === 'New');
  const countryPages = pages.filter(
    (p) => p.slug.includes('ourcountries') || p.slug.includes('study-in')
  );
  const servicePages = pages.filter(
    (p) =>
      p.slug.includes('service') ||
      p.slug.includes('development') ||
      p.slug.includes('consultancy') ||
      p.slug.includes('wellbeing') ||
      p.slug.includes('management')
  );
  const draftsCount = pages.filter((p) => p.draft).length;
  const recentPages = pages
    .filter((p) => p.updatedAt || p.publishedAt)
    .sort((a, b) => (b.updatedAt || b.publishedAt || '').localeCompare(a.updatedAt || a.publishedAt || ''))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="m-0 text-[24px] font-bold text-gray-900">Dashboard</h1>
          <p className="m-0 mt-1 text-[13px] text-gray-500">
            Storage: <strong>{dbMode === 'mongodb-atlas' ? 'MongoDB Atlas' : 'Local JSON fallback (add MONGODB_URI in .env.local for Atlas)'}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <a
            href="/index.html"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-lg bg-white border border-solid border-gray-300 text-gray-800 text-[13px] font-medium no-underline hover:bg-gray-50"
          >
            View website
          </a>
          <button
            type="button"
            onClick={onRefresh}
            className="px-4 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer hover:bg-red-700"
          >
            Refresh
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-solid border-gray-200 p-5">
          <div className="text-[28px] font-bold text-gray-900">{newLeads.length}</div>
          <div className="text-[13px] text-gray-500 mt-1">New inquiries</div>
        </div>
        <div className="bg-white rounded-xl border border-solid border-gray-200 p-5">
          <div className="text-[28px] font-bold text-gray-900">{countryPages.length}</div>
          <div className="text-[13px] text-gray-500 mt-1">Study country pages</div>
        </div>
        <div className="bg-white rounded-xl border border-solid border-gray-200 p-5">
          <div className="text-[28px] font-bold text-gray-900">{servicePages.length}</div>
          <div className="text-[13px] text-gray-500 mt-1">Service pages</div>
        </div>
        <div className="bg-white rounded-xl border border-solid border-gray-200 p-5">
          <div className="text-[28px] font-bold text-gray-900">{draftsCount}</div>
          <div className="text-[13px] text-gray-500 mt-1">Draft changes</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-solid border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="m-0 text-[16px] font-semibold text-gray-900">Latest form submissions</h2>
            <button
              type="button"
              onClick={() => onGo('leads')}
              className="text-[12.5px] font-medium text-brand bg-transparent border-0 cursor-pointer"
            >
              View all →
            </button>
          </div>
          {leads.length === 0 ? (
            <p className="text-[13px] text-gray-500 m-0">No submissions yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {leads.slice(0, 6).map((l) => {
                const name = l.fields?.name || l.fields?.full_name || l.fields?.email || l.formType || 'Submission';
                return (
                  <div key={l._id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-gray-900 truncate">{name}</div>
                      <div className="text-[12px] text-gray-500 truncate">
                        {l.formType || 'Contact'} · {l.page || '/'}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold shrink-0 ${
                        l.status === 'New'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {l.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-solid border-gray-200 p-5">
          <h2 className="m-0 mb-3 text-[16px] font-semibold text-gray-900">Quick actions</h2>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onGo('blog')}
              className="w-full text-left px-3.5 py-2.5 rounded-lg bg-white border border-solid border-gray-200 text-gray-800 font-medium text-[13.5px] cursor-pointer hover:border-brand hover:text-brand"
            >
              + Write a blog post
            </button>
            <button
              type="button"
              onClick={() => onGo('team')}
              className="w-full text-left px-3.5 py-2.5 rounded-lg bg-white border border-solid border-gray-200 text-gray-800 font-medium text-[13.5px] cursor-pointer hover:border-brand hover:text-brand"
            >
              Manage teams &amp; members
            </button>
            <button
              type="button"
              onClick={() => onEditPage('index')}
              className="w-full text-left px-3.5 py-2.5 rounded-lg bg-white border border-solid border-gray-200 text-gray-800 font-medium text-[13.5px] cursor-pointer hover:border-brand hover:text-brand"
            >
              Edit home page
            </button>
            <button
              type="button"
              onClick={() => onGo('settings')}
              className="w-full text-left px-3.5 py-2.5 rounded-lg bg-white border border-solid border-gray-200 text-gray-800 font-medium text-[13.5px] cursor-pointer hover:border-brand hover:text-brand"
            >
              Change phone or address
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-solid border-gray-200 p-5">
        <h2 className="m-0 mb-3 text-[16px] font-semibold text-gray-900">Recently edited pages</h2>
        {recentPages.length === 0 ? (
          <p className="text-[13px] text-gray-500 m-0">No pages edited yet. Open Pages to edit any page.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentPages.map((p) => (
              <div key={p.slug} className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <span className="font-medium text-gray-900">{p.slug}.html</span>
                  {p.draft && (
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                      Unpublished draft
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onEditPage(p.slug)}
                  className="px-3 py-1 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12.5px] font-medium border-0 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
