export default function CTA({ data = {} }) {
  const d = data || {};
  return (
    <section className="section cta">
      <div className="container">
        {d.heading ? <h2 className="font-head text-heading">{d.heading}</h2> : null}
        {d.text ? <p>{d.text}</p> : null}
        {d.ctaLabel ? <a className="btn btn-primary" href={d.ctaHref || "#"}>{d.ctaLabel}</a> : null}
      </div>
    </section>
  );
}
