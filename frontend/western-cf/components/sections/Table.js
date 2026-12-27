export default function Table({ data = {} }) {
  const d = data || {};
  const headers = Array.isArray(d.headers) ? d.headers : [];
  const rows = Array.isArray(d.rows) ? d.rows : [];
  return (
    <section className="section">
      <div className="container">
        {d.heading ? <h2 className="font-head text-heading">{d.heading}</h2> : null}
        <table>
          {headers.length ? (
            <thead>
              <tr>{headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
            </thead>
          ) : null}
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {(Array.isArray(r) ? r : []).map((c, j) => <td key={j}>{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
