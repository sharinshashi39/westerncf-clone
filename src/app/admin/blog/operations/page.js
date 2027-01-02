'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { ImageField } from '@/components/admin/MediaPicker';

const input = { width: '100%', padding: 8, border: '1px solid var(--adm-input-border)', borderRadius: 6, fontSize: 13, boxSizing: 'border-box', background: 'var(--adm-surface)', color: 'var(--adm-text)' };
const ghost = { padding: '7px 12px', background: 'var(--adm-surface)', border: '1px solid var(--adm-input-border)', borderRadius: 6, cursor: 'pointer', fontSize: 12, color: 'var(--adm-text)' };
const redBtn = { padding: '7px 12px', background: '#E82030', color: '#fff', border: 0, borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 700 };
const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--adm-text)' };
const PARTS = ['Posts & card images', 'Categories', 'Tags', 'Need guidance? box & sidebar labels'];

function uid(prefix) { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6); }
function slugify(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

function Part({ n, title, hint, open, onToggle, children }) {
  return (
    <div className="adm-card" style={{ marginBottom: 12, overflow: 'hidden' }}>
      <button type="button" onClick={onToggle}
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', background: 'none', border: 0, cursor: 'pointer', textAlign: 'left', color: 'var(--adm-text)' }}>
        <span style={{ width: 28, height: 28, borderRadius: 7, background: '#EFF6FF', color: '#1D4ED8', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 12, flexShrink: 0 }}>{String(n).padStart(2, '0')}</span>
        <span style={{ flex: 1 }}>
          <strong style={{ fontSize: 14, display: 'block' }}>{title}</strong>
          <span className="adm-muted" style={{ fontSize: 12 }}>{hint}</span>
        </span>
        <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>{open ? 'Close' : 'Open'}</span>
      </button>
      {open && <div style={{ padding: '4px 18px 18px', borderTop: '1px solid var(--adm-border)' }}>{children}</div>}
    </div>
  );
}

export default function BlogOperationsPage() {
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [openPart, setOpenPart] = useState(0);
  const [openPost, setOpenPost] = useState(null);
  const [newTag, setNewTag] = useState('');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    api.getBlogOps().then((r) => {
      if (!live) return;
      setState(r.state);
      setLoading(false);
    }).catch((e) => {
      if (!live) return;
      setError('Could not load blog settings: ' + e.message);
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  const change = (fn) => { setState((s) => { const next = { ...s }; fn(next); return next; }); setDirty(true); setError(''); };
  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 2500); };

  const save = async () => {
    if (!state) return;
    setSaving(true);
    setError('');
    try {
      const r = await api.saveBlogOps(state);
      setState(r.state || state);
      setDirty(false);
      showToast('Saved — live blog pages updated');
    } catch (e) { setError('Save failed: ' + e.message); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="adm-card" style={{ padding: 24 }}>Loading blog settings…</div>;
  if (!state) return <div className="adm-card" style={{ padding: 24, color: '#E82030' }}>{error || 'Blog settings unavailable.'}</div>;

  const catName = (id) => state.categories.find((c) => c.id === id)?.name || 'No category';
  const setPost = (id, key, val) => change((s) => {
    s.posts = s.posts.map((p) => p.id === id ? { ...p, [key]: val } : p);
  });
  const movePost = (idx, dir) => change((s) => {
    const j = idx + dir;
    if (j < 0 || j >= s.posts.length) return;
    [s.posts[idx], s.posts[j]] = [s.posts[j], s.posts[idx]];
  });
  const addPost = () => {
    const id = uid('post');
    change((s) => {
      s.posts.unshift({
        id, title: 'New blog post', excerpt: '', date: new Date().toISOString().slice(0, 10),
        author: 'Western Consulting Firm', comments: 'No Comments', link: '', readMore: 'Read More',
        categoryId: s.categories[0]?.id || '', tagIds: [], image: '', imageAlt: '',
      });
    });
    setOpenPart(0);
    setOpenPost(id);
  };
  const togglePostTag = (postId, tagId) => change((s) => {
    s.posts = s.posts.map((p) => {
      if (p.id !== postId) return p;
      const has = (p.tagIds || []).includes(tagId);
      return { ...p, tagIds: has ? p.tagIds.filter((x) => x !== tagId) : [...(p.tagIds || []), tagId] };
    });
  });
  const addTag = () => {
    const name = newTag.trim();
    if (!name) return;
    if (state.tags.some((t) => t.name.toLowerCase() === name.toLowerCase())) { setError('That tag already exists.'); return; }
    change((s) => { s.tags.push({ id: uid('tag'), name }); });
    setNewTag('');
  };
  const renameTag = (id, name) => change((s) => { s.tags = s.tags.map((t) => t.id === id ? { ...t, name } : t); });
  const deleteTag = (id) => {
    if (!confirm('Remove this tag from the tag list and from all posts?')) return;
    change((s) => {
      s.tags = s.tags.filter((t) => t.id !== id);
      s.posts = s.posts.map((p) => ({ ...p, tagIds: (p.tagIds || []).filter((x) => x !== id) }));
    });
  };
  const addCategory = () => {
    const id = uid('cat');
    change((s) => {
      s.categories.push({ id, name: 'New Category', slug: 'new-category-' + (s.categories.length + 1), subtitle: 'Blog category' });
    });
    setOpenPart(1);
  };
  const setCategory = (id, key, val) => change((s) => {
    s.categories = s.categories.map((c) => c.id === id ? { ...c, [key]: val, ...(key === 'name' ? { slug: slugify(val) || c.slug } : {}) } : c);
  });
  const deleteCategory = (id) => {
    const c = state.categories.find((x) => x.id === id);
    if (!confirm(`Delete category "${c?.name}" and its category page? Posts stay on /blog.html.`)) return;
    change((s) => {
      s.categories = s.categories.filter((x) => x.id !== id);
      s.posts = s.posts.map((p) => ({ ...p, categoryId: p.categoryId === id ? '' : p.categoryId }));
    });
  };

  const partProps = (n) => ({ open: openPart === n - 1, onToggle: () => setOpenPart(openPart === n - 1 ? -1 : n - 1) });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
        <div>
          <h1 style={{ fontSize: 22, margin: 0, color: 'var(--adm-text)' }}>Website Blog Pages</h1>
          <p className="adm-muted" style={{ fontSize: 12.5, margin: '4px 0 0' }}>
            Manage cards, card images, categories, tags and the “Need guidance?” box on the live blog pages. Bulk Post Upload stays unchanged.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Link href="/admin/blog" className="adm-btn ghost" style={{ textDecoration: 'none' }}>← Back to Blog</Link>
          <Link href="/admin/blog/bulk" className="adm-btn ghost" style={{ textDecoration: 'none' }}>Bulk Post Upload</Link>
          {dirty && <span className="adm-pill draft">Unsaved changes</span>}
          <button onClick={save} disabled={saving} className="adm-btn">{saving ? 'Saving…' : 'Save changes'}</button>
        </div>
      </div>

      {error && <div style={{ background: '#FDECEE', color: '#B91C1C', padding: '10px 14px', borderRadius: 8, marginBottom: 12, fontSize: 13 }}>{error}</div>}

      <div className="adm-card" style={{ padding: '10px 16px', marginBottom: 14, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', fontSize: 12.5 }}>
        <strong>Live pages:</strong>
        <a href="/blog.html" target="_blank" rel="noopener noreferrer">/blog.html</a>
        {state.categories.map((c) => <a key={c.id} href={`/blog-category-${c.slug}.html`} target="_blank" rel="noopener noreferrer">/blog-category-{c.slug}.html</a>)}
      </div>

      <Part {...partProps(1)} n={1} title="Posts & card images" hint="Add, edit, reorder or remove blog cards. Upload a picture from your PC or pick one from the Media Library.">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '8px 0 12px', flexWrap: 'wrap', gap: 8 }}>
          <span className="adm-muted" style={{ fontSize: 12 }}>{state.posts.length} posts on the blog pages. The first posts also feed “Recent News”.</span>
          <button onClick={addPost} style={redBtn}>+ Add post</button>
        </div>
        {state.posts.map((p, idx) => {
          const isOpen = openPost === p.id;
          const imgSrc = p.image ? (p.image.startsWith('http') || p.image.startsWith('/') ? p.image : '/' + p.image) : '';
          return (
            <div key={p.id} style={{ border: '1px solid var(--adm-border)', borderRadius: 8, marginBottom: 10 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 12px', flexWrap: 'wrap' }}>
                <span style={{ width: 56, height: 42, borderRadius: 5, background: 'var(--adm-surface-2)', display: 'grid', placeItems: 'center', overflow: 'hidden', flexShrink: 0 }}>
                  {imgSrc ? <img src={imgSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 18, color: 'var(--adm-faint)' }}>✎</span>}
                </span>
                <span style={{ flex: 1, minWidth: 180 }}>
                  <strong style={{ fontSize: 13 }}>{p.title || '(no title)'}</strong>
                  <span className="adm-muted" style={{ display: 'block', fontSize: 11.5 }}>{catName(p.categoryId)} · {(p.tagIds || []).length} tags · {p.date}</span>
                </span>
                <button onClick={() => movePost(idx, -1)} disabled={idx === 0} style={ghost} title="Move up">↑</button>
                <button onClick={() => movePost(idx, 1)} disabled={idx === state.posts.length - 1} style={ghost} title="Move down">↓</button>
                <button onClick={() => setOpenPost(isOpen ? null : p.id)} style={ghost}>{isOpen ? 'Close' : 'Edit →'}</button>
                <button onClick={() => { if (confirm(`Delete post "${p.title}" from the blog pages?`)) change((s) => { s.posts = s.posts.filter((x) => x.id !== p.id); }); }} style={{ ...ghost, color: '#E82030', borderColor: '#E82030' }}>Delete</button>
              </div>
              {isOpen && (
                <div style={{ padding: '4px 14px 16px', borderTop: '1px solid var(--adm-border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <label style={{ ...labelStyle, gridColumn: '1 / -1' }}>Post title
                    <input value={p.title || ''} onChange={(e) => setPost(p.id, 'title', e.target.value)} style={{ ...input, marginTop: 5 }} />
                  </label>
                  <label style={{ ...labelStyle, gridColumn: '1 / -1' }}>Short description shown on the card
                    <textarea value={p.excerpt || ''} onChange={(e) => setPost(p.id, 'excerpt', e.target.value)} rows={3} style={{ ...input, marginTop: 5 }} />
                  </label>
                  <div style={{ ...labelStyle, gridColumn: '1 / -1' }}>Card image (click the picture to upload from PC or choose from Media Library)
                    <div style={{ marginTop: 6 }}>
                      <ImageField value={p.image || ''} onChange={(url) => setPost(p.id, 'image', url)} placeholder="/uploads/... or click the picture" />
                    </div>
                  </div>
                  <label style={labelStyle}>Image Alt text (for accessibility)
                    <input value={p.imageAlt || ''} onChange={(e) => setPost(p.id, 'imageAlt', e.target.value)} style={{ ...input, marginTop: 5 }} />
                  </label>
                  <label style={labelStyle}>Category
                    <select value={p.categoryId || ''} onChange={(e) => setPost(p.id, 'categoryId', e.target.value)} style={{ ...input, marginTop: 5 }}>
                      <option value="">No category</option>
                      {state.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </label>
                  <label style={labelStyle}>Date shown on the card
                    <input value={p.date || ''} onChange={(e) => setPost(p.id, 'date', e.target.value)} style={{ ...input, marginTop: 5 }} />
                  </label>
                  <label style={labelStyle}>Author name
                    <input value={p.author || ''} onChange={(e) => setPost(p.id, 'author', e.target.value)} style={{ ...input, marginTop: 5 }} />
                  </label>
                  <label style={labelStyle}>Link to the full post
                    <input value={p.link || ''} onChange={(e) => setPost(p.id, 'link', e.target.value)} placeholder="blog-post-....html" style={{ ...input, marginTop: 5 }} />
                  </label>
                  <label style={labelStyle}>Read more button text
                    <input value={p.readMore || ''} onChange={(e) => setPost(p.id, 'readMore', e.target.value)} style={{ ...input, marginTop: 5 }} />
                  </label>
                  <div style={{ ...labelStyle, gridColumn: '1 / -1' }}>Tags for this post (visitors clicking a tag see only posts checked here)
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 7, maxHeight: 150, overflowY: 'auto', padding: 8, border: '1px solid var(--adm-border)', borderRadius: 6 }}>
                      {state.tags.map((t) => (
                        <label key={t.id} style={{ fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', border: '1px solid var(--adm-input-border)', borderRadius: 4, cursor: 'pointer' }}>
                          <input type="checkbox" checked={(p.tagIds || []).includes(t.id)} onChange={() => togglePostTag(p.id, t.id)} /> {t.name}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </Part>

      <Part {...partProps(2)} n={2} title="Categories" hint="Adding a category creates its own category page (for example /blog-category-ielts.html) and adds it to the blog sidebar.">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '8px 0 12px', flexWrap: 'wrap', gap: 8 }}>
          <span className="adm-muted" style={{ fontSize: 12 }}>{state.categories.length} categories. Posts are placed in a category in Part 1.</span>
          <button onClick={addCategory} style={redBtn}>+ Add category</button>
        </div>
        {state.categories.map((c) => (
          <div key={c.id} style={{ border: '1px solid var(--adm-border)', borderRadius: 8, padding: 12, marginBottom: 10, display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'end' }}>
            <label style={labelStyle}>Category name
              <input value={c.name} onChange={(e) => setCategory(c.id, 'name', e.target.value)} style={{ ...input, marginTop: 5 }} />
            </label>
            <label style={labelStyle}>Short subtitle on the category page
              <input value={c.subtitle || ''} onChange={(e) => setCategory(c.id, 'subtitle', e.target.value)} style={{ ...input, marginTop: 5 }} />
            </label>
            <button onClick={() => deleteCategory(c.id)} style={{ ...ghost, color: '#E82030', borderColor: '#E82030' }}>Delete</button>
            <div className="adm-muted" style={{ gridColumn: '1 / -1', fontSize: 11.5 }}>
              Page: <a href={`/blog-category-${c.slug}.html`} target="_blank" rel="noopener noreferrer">/blog-category-{c.slug}.html</a>
              {' · '}{state.posts.filter((p) => p.categoryId === c.id).length} posts
            </div>
          </div>
        ))}
      </Part>

      <Part {...partProps(3)} n={3} title="Tags" hint="Add, rename or remove tag chips on /blog.html. Assign tags to posts in Part 1 so tag filtering works properly.">
        <div style={{ display: 'flex', gap: 8, margin: '8px 0 14px', flexWrap: 'wrap' }}>
          <input value={newTag} onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
            placeholder="Type a new tag name, e.g. IELTS Writing" style={{ ...input, maxWidth: 320 }} />
          <button onClick={addTag} style={redBtn}>+ Add tag</button>
          <span className="adm-muted" style={{ fontSize: 12, alignSelf: 'center' }}>{state.tags.length} tags</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
          {state.tags.map((t) => (
            <div key={t.id} style={{ display: 'flex', gap: 6, alignItems: 'center', border: '1px solid var(--adm-border)', borderRadius: 6, padding: 6 }}>
              <input value={t.name} onChange={(e) => renameTag(t.id, e.target.value)} style={{ ...input, padding: '5px 7px', fontSize: 12 }} />
              <button onClick={() => deleteTag(t.id)} title="Remove tag" style={{ ...ghost, padding: '5px 8px', color: '#E82030', borderColor: '#E82030' }}>×</button>
            </div>
          ))}
        </div>
      </Part>

      <Part {...partProps(4)} n={4} title="“Need guidance?” box & sidebar labels" hint="Edit the counseling call-to-action and the sidebar headings on /blog.html.">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
          <label style={labelStyle}>Guidance box heading
            <input value={state.guidance?.title || ''} onChange={(e) => change((s) => { s.guidance.title = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>Guidance box text
            <input value={state.guidance?.text || ''} onChange={(e) => change((s) => { s.guidance.text = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>Button text
            <input value={state.guidance?.buttonText || ''} onChange={(e) => change((s) => { s.guidance.buttonText = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>Button link
            <input value={state.guidance?.buttonLink || ''} onChange={(e) => change((s) => { s.guidance.buttonLink = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>“Categories” sidebar heading
            <input value={state.categoriesTitle || ''} onChange={(e) => change((s) => { s.categoriesTitle = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>“Recent News” sidebar heading
            <input value={state.recentTitle || ''} onChange={(e) => change((s) => { s.recentTitle = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>“Tags” sidebar heading
            <input value={state.tagsTitle || ''} onChange={(e) => change((s) => { s.tagsTitle = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
          <label style={labelStyle}>Search box placeholder
            <input value={state.searchPlaceholder || ''} onChange={(e) => change((s) => { s.searchPlaceholder = e.target.value; })} style={{ ...input, marginTop: 5 }} />
          </label>
        </div>
      </Part>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, alignItems: 'center' }}>
        {dirty && <span className="adm-muted" style={{ fontSize: 12 }}>Remember to save your changes.</span>}
        <button onClick={save} disabled={saving} className="adm-btn">{saving ? 'Saving…' : 'Save changes'}</button>
      </div>
      {toast && <div style={{ position: 'fixed', bottom: 20, right: 20, background: '#1A8A2E', color: '#fff', padding: '10px 16px', borderRadius: 6, fontSize: 13 }}>{toast}</div>}
    </div>
  );
}
