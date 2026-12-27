export default function Cards({ data = {} }) {
  const d = data || {};
  const items = Array.isArray(d.items) ? d.items : [];
  return (
    <section className="section">
      <div className="container">
        {d.heading ? <h2 className="font-head text-heading">{d.heading}</h2> : null}
        <div className="grid-3" style={{ marginTop: 32 }}>
          {items.map((it, i) => (
            <article key={i} className="card reveal">
              {it.icon ? <div className="ic">{it.icon}</div> : null}
              {it.title ? <h3>{it.title}</h3> : null}
              {it.text ? <p>{it.text}</p> : null}
              {it.href ? <a href={it.href}>{it.label || it.href}</a> : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
