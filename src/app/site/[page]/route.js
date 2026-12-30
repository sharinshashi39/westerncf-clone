const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

export async function GET(request, { params }) {
  const { page } = await params;
  try {
    const tag = new URL(request.url).searchParams.get('tag');
    const qs = tag ? `?tag=${encodeURIComponent(tag)}` : '';
    const res = await fetch(`${BACKEND_URL}/api/site/render/${encodeURIComponent(page)}${qs}`, {
      cache: 'no-store',
    });
    const html = await res.text();
    return new Response(html, {
      status: res.status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return new Response(
      `<!doctype html><html><body style="font-family:system-ui;padding:40px;max-width:600px;margin:auto">
        <h2>Backend server is not running</h2>
        <p>Could not connect to <code>${BACKEND_URL}</code>.</p>
        <p>Start the backend server in another terminal:</p>
        <pre style="background:#f4f5f7;padding:12px;border-radius:6px">npm --prefix backend run dev</pre>
      </body></html>`,
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}
