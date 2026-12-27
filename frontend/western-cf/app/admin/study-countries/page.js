'use client';
export default function ComingSoonPage() {
  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <h1 style={{ fontSize: 24, color: '#111', marginBottom: 8 }}>Coming Soon</h1>
      <p style={{ color: '#6b7280', fontSize: 13 }}>
        This screen is scheduled for Step C of the build (remaining admin screens & final QA). It will be implemented next.
      </p>
      <div style={{ marginTop: 16, padding: 12, background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 6, fontSize: 12, color: '#9A3412' }}>
        <strong>Known content note:</strong> Casino/betting blog posts are excluded from import. See admin-panel-spec.md § &quot;Known content problems&quot;.
      </div>
    </div>
  );
}
