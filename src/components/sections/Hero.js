export default function Hero({ data = {} }) {
  const d = data || {};
  return (
    <section className="inner-hero">
      <div className="container">
        <h1 className="font-head text-heading">{d.heading || ""}</h1>
        {d.subheading ? <p className="text-body-text">{d.subheading}</p> : null}
        {d.ctaLabel ? <a className="btn btn-primary" href={d.ctaHref || "#"}>{d.ctaLabel}</a> : null}
      </div>
      {d.backgroundImage ? <img src={d.backgroundImage} alt="" className="hero-bg" loading="lazy" /> : null}
    </section>
  );
}
