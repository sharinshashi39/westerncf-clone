export default function FAQ({ data = {} }) {
  const d = data || {};
  const items = Array.isArray(d.items) ? d.items : [];
  return (
    <section className="section">
      <div className="container">
        {d.heading ? <h2 className="font-head text-heading">{d.heading}</h2> : null}
        {items.map((it, i) => (
          <details key={i}>
            <summary>{it.question || it.q || ""}</summary>
            <div>{it.answer || it.a || ""}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
