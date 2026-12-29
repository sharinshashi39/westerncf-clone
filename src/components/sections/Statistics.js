export default function Statistics({ data = {} }) {
  const d = data || {};
  const items = Array.isArray(d.items) ? d.items : [];
  return (
    <section className="section bg-mist">
      <div className="container">
        <div className="stats">
          {items.map((it, i) => (
            <div key={i} className="stat">
              <strong>{it.value || ""}</strong>
              <span>{it.label || ""}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
