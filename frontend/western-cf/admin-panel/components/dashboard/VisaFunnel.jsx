export default function VisaFunnel({ data }) {
  const max = data[0].value;
  return (
    <div className="admin-card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Visa Status Funnel</h3>
          <p className="card-subtitle">Application pipeline</p>
        </div>
      </div>
      {data.map((d, i) => (
        <div className="funnel-step" key={d.label}>
          <span className="funnel-label">{d.label}</span>
          <div className="funnel-track">
            <div
              className={`funnel-fill ${i === data.length - 1 ? "final" : ""}`}
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
          <span className="funnel-value">{d.value}</span>
        </div>
      ))}
    </div>
  );
}
