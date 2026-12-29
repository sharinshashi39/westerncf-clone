export default function TextImage({ data = {} }) {
  const d = data || {};
  const img = d.image ? <img src={d.image} alt={d.imageAlt || ""} loading="lazy" className="ph" /> : null;
  return (
    <section className="section">
      <div className="container">
        {d.heading ? <h2 className="font-head text-heading">{d.heading}</h2> : null}
        {d.text ? <p className="text-body-text">{d.text}</p> : null}
        {img}
      </div>
    </section>
  );
}
