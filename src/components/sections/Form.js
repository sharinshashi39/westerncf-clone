export default function Form({ data = {} }) {
  const d = data || {};
  const fields = Array.isArray(d.fields) ? d.fields : [];
  return (
    <section className="section">
      <div className="container">
        {d.heading ? <h2 className="font-head text-heading">{d.heading}</h2> : null}
        <form>
          {fields.map((f, i) => (
            <div key={i} className="form-field">
              <label>{f.label || f.name || ""}</label>
              <input type={f.type || "text"} name={f.name || ""} placeholder={f.placeholder || ""} />
            </div>
          ))}
          {d.submitLabel ? <button type="submit">{d.submitLabel}</button> : null}
        </form>
      </div>
    </section>
  );
}
