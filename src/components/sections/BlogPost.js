export default function BlogPost({ data = {} }) {
  const d = data || {};
  return (
    <article className="blog-post">
      <div className="container">
        {d.title ? <h1 className="font-head text-heading">{d.title}</h1> : null}
        {d.meta ? <p className="meta">{d.meta}</p> : null}
        {d.image ? <img src={d.image} alt={d.imageAlt || ""} loading="lazy" /> : null}
        {d.body ? <div className="body">{d.body}</div> : null}
        {d.backHref ? <a href={d.backHref}>{d.backLabel || "← Back to Blog"}</a> : null}
      </div>
    </article>
  );
}
