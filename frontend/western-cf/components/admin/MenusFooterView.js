'use client';
import { useEffect, useState } from 'react';

export default function MenusFooterView({ d, onRefresh }) {
  const [m, setM] = useState({ nav: [], footerColumns: [], navCustomized: false, footerCustomized: false });
  const [expandedNav, setExpandedNav] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (d.menus) {
      setM({
        nav: structuredClone(d.menus.nav || []),
        footerColumns: structuredClone(d.menus.footerColumns || []),
        navCustomized: Boolean(d.menus.navCustomized),
        footerCustomized: Boolean(d.menus.footerCustomized),
      });
    }
  }, [d.menus]);

  function resetChanges() {
    if (d.menus) {
      setM({
        nav: structuredClone(d.menus.nav || []),
        footerColumns: structuredClone(d.menus.footerColumns || []),
        navCustomized: Boolean(d.menus.navCustomized),
        footerCustomized: Boolean(d.menus.footerCustomized),
      });
      setMsg('Changes discarded');
      setTimeout(() => setMsg(''), 2000);
    }
  }

  async function save() {
    setSaving(true);
    try {
      const payload = {
        ...m,
        navCustomized: true,
        footerCustomized: true,
      };
      const r = await fetch('/api/menus', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (r.ok) {
        await onRefresh();
        setMsg('Menus & Footer saved');
        setTimeout(() => setMsg(''), 2500);
      }
    } finally {
      setSaving(false);
    }
  }

  function moveNav(i, dir) {
    const t = i + dir;
    if (t < 0 || t >= m.nav.length) return;
    const arr = m.nav.slice();
    [arr[i], arr[t]] = [arr[t], arr[i]];
    setM({ ...m, nav: arr });
  }

  function moveChild(navIdx, childIdx, dir) {
    const children = (m.nav[navIdx].children || []).slice();
    const t = childIdx + dir;
    if (t < 0 || t >= children.length) return;
    [children[childIdx], children[t]] = [children[t], children[childIdx]];
    setM({
      ...m,
      nav: m.nav.map((item, idx) => (idx === navIdx ? { ...item, children } : item)),
    });
  }

  function updateFooterLink(colIdx, linkIdx, patch) {
    setM({
      ...m,
      footerColumns: m.footerColumns.map((col, ci) =>
        ci === colIdx
          ? {
              ...col,
              links: (col.links || []).map((l, li) =>
                li === linkIdx ? { ...l, ...patch } : l
              ),
            }
          : col
      ),
    });
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="m-0 text-[24px] font-bold text-gray-900">Menus &amp; Footer</h1>
          {msg && (
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[12px] font-semibold">
              {msg}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetChanges}
            className="px-4 py-2 rounded-lg bg-white border border-solid border-gray-300 text-gray-700 text-[13px] font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={save}
            className="px-5 py-2 rounded-lg bg-brand text-white text-[13px] font-semibold border-0 cursor-pointer hover:bg-red-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Navbar menu */}
        <div className="bg-white rounded-xl border border-solid border-gray-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="m-0 text-[16px] font-semibold text-gray-900">Navbar Menu</h2>
              <p className="m-0 mt-0.5 text-[12px] text-gray-500">
                Reorder links, rename items, or manage dropdown sub-items.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setM({
                  ...m,
                  nav: [...(m.nav || []), { label: 'New Link', href: '#', children: [] }],
                })
              }
              className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-[12.5px] font-medium border-0 cursor-pointer"
            >
              + Add menu item
            </button>
          </div>

          <div className="space-y-2.5">
            {(m.nav || []).map((item, i) => {
              const isOpen = expandedNav === i;
              const children = item.children || [];
              return (
                <div key={i} className="rounded-xl border border-solid border-gray-200 p-3 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={item.label || ''}
                      onChange={(e) =>
                        setM({
                          ...m,
                          nav: m.nav.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)),
                        })
                      }
                      placeholder="Label"
                      className="flex-1 min-w-[120px] px-2.5 py-1.5 rounded-lg border border-solid border-gray-300 text-[13px] font-medium"
                    />
                    <input
                      value={item.href || ''}
                      onChange={(e) =>
                        setM({
                          ...m,
                          nav: m.nav.map((x, j) => (j === i ? { ...x, href: e.target.value } : x)),
                        })
                      }
                      placeholder="URL (e.g. index.html)"
                      className="flex-1 min-w-[120px] px-2.5 py-1.5 rounded-lg border border-solid border-gray-300 text-[13px]"
                    />
                    <button
                      type="button"
                      onClick={() => setExpandedNav(isOpen ? null : i)}
                      className="px-2.5 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-[12px] font-medium border-0 cursor-pointer"
                    >
                      {children.length} sub-items {isOpen ? '▲' : '▼'}
                    </button>
                    <button
                      type="button"
                      disabled={i === 0}
                      onClick={() => moveNav(i, -1)}
                      className="px-2 py-1 rounded bg-gray-100 border-0 cursor-pointer disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={i === m.nav.length - 1}
                      onClick={() => moveNav(i, 1)}
                      className="px-2 py-1 rounded bg-gray-100 border-0 cursor-pointer disabled:opacity-30"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setM({ ...m, nav: m.nav.filter((_, j) => j !== i) })
                      }
                      className="px-2 py-1 rounded bg-red-50 text-red-700 text-[12px] border-0 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  {isOpen && (
                    <div className="pl-3 pt-2 border-t border-gray-100 space-y-2">
                      <label className="flex items-center gap-2 text-[12px] text-gray-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(item.mega)}
                          onChange={(e) =>
                            setM({
                              ...m,
                              nav: m.nav.map((x, j) =>
                                j === i ? { ...x, mega: e.target.checked } : x
                              ),
                            })
                          }
                        />
                        Wide mega-dropdown layout
                      </label>
                      {children.map((ch, ci) => (
                        <div key={ci} className="flex items-center gap-1.5">
                          <input
                            value={ch.label || ''}
                            onChange={(e) =>
                              setM({
                                ...m,
                                nav: m.nav.map((x, j) =>
                                  j === i
                                    ? {
                                        ...x,
                                        children: children.map((c, k) =>
                                          k === ci ? { ...c, label: e.target.value } : c
                                        ),
                                      }
                                    : x
                                ),
                              })
                            }
                            placeholder="Sub-item label"
                            className="flex-1 px-2.5 py-1 rounded border border-solid border-gray-300 text-[12.5px]"
                          />
                          <input
                            value={ch.href || ''}
                            onChange={(e) =>
                              setM({
                                ...m,
                                nav: m.nav.map((x, j) =>
                                  j === i
                                    ? {
                                        ...x,
                                        children: children.map((c, k) =>
                                          k === ci ? { ...c, href: e.target.value } : c
                                        ),
                                      }
                                    : x
                                ),
                              })
                            }
                            placeholder="page.html"
                            className="flex-1 px-2.5 py-1 rounded border border-solid border-gray-300 text-[12.5px]"
                          />
                          <button
                            type="button"
                            disabled={ci === 0}
                            onClick={() => moveChild(i, ci, -1)}
                            className="px-1.5 py-1 rounded bg-gray-100 border-0 cursor-pointer disabled:opacity-30"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={ci === children.length - 1}
                            onClick={() => moveChild(i, ci, 1)}
                            className="px-1.5 py-1 rounded bg-gray-100 border-0 cursor-pointer disabled:opacity-30"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setM({
                                ...m,
                                nav: m.nav.map((x, j) =>
                                  j === i
                                    ? { ...x, children: children.filter((_, k) => k !== ci) }
                                    : x
                                ),
                              })
                            }
                            className="px-1.5 py-1 rounded bg-red-50 text-red-700 border-0 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setM({
                            ...m,
                            nav: m.nav.map((x, j) =>
                              j === i
                                ? {
                                    ...x,
                                    children: [...children, { label: 'New Sub-item', href: '#' }],
                                  }
                                : x
                            ),
                          })
                        }
                        className="px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12px] font-medium border-0 cursor-pointer"
                      >
                        + Add sub-item
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer columns */}
        <div className="bg-white rounded-xl border border-solid border-gray-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="m-0 text-[16px] font-semibold text-gray-900">Footer Columns</h2>
              <p className="m-0 mt-0.5 text-[12px] text-gray-500">
                Contact column is updated automatically from Company Settings.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setM({
                  ...m,
                  footerColumns: [
                    ...(m.footerColumns || []),
                    { title: 'New Column', links: [{ label: 'Home', href: 'index.html' }] },
                  ],
                })
              }
              className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-[12.5px] font-medium border-0 cursor-pointer"
            >
              + Add column
            </button>
          </div>

          <div className="space-y-4">
            {(m.footerColumns || []).map((col, ci) => (
              <div key={ci} className="rounded-xl border border-solid border-gray-200 p-3.5 space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    value={col.title || ''}
                    onChange={(e) =>
                      setM({
                        ...m,
                        footerColumns: m.footerColumns.map((c, j) =>
                          j === ci ? { ...c, title: e.target.value } : c
                        ),
                      })
                    }
                    placeholder="Column title"
                    className="flex-1 px-3 py-1.5 rounded-lg border border-solid border-gray-300 text-[13.5px] font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setM({
                        ...m,
                        footerColumns: m.footerColumns.filter((_, j) => j !== ci),
                      })
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 text-[12px] border-0 cursor-pointer"
                  >
                    Delete column
                  </button>
                </div>

                <div className="space-y-1.5">
                  {(col.links || []).map((link, li) => (
                    <div key={li} className="flex items-center gap-2">
                      <input
                        value={link.label || ''}
                        onChange={(e) => updateFooterLink(ci, li, { label: e.target.value })}
                        placeholder="Link label"
                        className="flex-1 px-2.5 py-1.5 rounded border border-solid border-gray-300 text-[12.5px]"
                      />
                      <input
                        value={link.href || ''}
                        onChange={(e) => updateFooterLink(ci, li, { href: e.target.value })}
                        placeholder="page.html"
                        className="flex-1 px-2.5 py-1.5 rounded border border-solid border-gray-300 text-[12.5px]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setM({
                            ...m,
                            footerColumns: m.footerColumns.map((c, j) =>
                              j === ci
                                ? { ...c, links: c.links.filter((_, k) => k !== li) }
                                : c
                            ),
                          })
                        }
                        className="px-2 py-1 rounded bg-red-50 text-red-700 text-[12px] border-0 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setM({
                        ...m,
                        footerColumns: m.footerColumns.map((c, j) =>
                          j === ci
                            ? {
                                ...c,
                                links: [...(c.links || []), { label: 'New Link', href: '#' }],
                              }
                            : c
                        ),
                      })
                    }
                    className="px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 text-[12px] font-medium border-0 cursor-pointer"
                  >
                    + Add link
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
