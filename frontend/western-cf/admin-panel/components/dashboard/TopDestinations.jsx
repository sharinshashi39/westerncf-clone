export default function TopDestinations({ data }) {
  return (
    <div className="admin-card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Top Study Destinations</h3>
          <p className="card-subtitle">By application volume</p>
        </div>
      </div>
      {data.map((d) => (
        <div className="h-bar-row" key={d.country}>
          <span className="h-bar-label">{d.country}</span>
          <div className="h-bar-track">
            <div className="h-bar-fill" style={{ width: `${d.percent}%` }} />
          </div>
          <span className="h-bar-value">{d.percent}%</span>
        </div>
      ))}
    </div>
  );
}
