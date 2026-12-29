export default function RichTextLegal({ data = {} }) {
  const d = data || {};
  const blocks = Array.isArray(d.blocks) ? d.blocks : [];
  return (
    <section className="legal-section">
      <div className="container legal-body">
        {d.heading ? <h1 className="font-head text-heading">{d.heading}</h1> : null}
        {d.effectiveDate ? <p><strong>Effective Date: {d.effectiveDate}</strong></p> : null}
        {blocks.map((b, i) => {
          if (b.type === "h2") return <h2 key={i}>{b.text}</h2>;
          if (b.type === "p") return <p key={i}>{b.text}</p>;
          if (b.type === "li") return <li key={i}>{b.text}</li>;
          if (b.type === "strong") return <strong key={i}>{b.text}</strong>;
          return <span key={i}>{b.text} </span>;
        })}
      </div>
    </section>
  );
}
