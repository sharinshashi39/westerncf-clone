const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:4000').replace(/\/+$/, '');

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const { page } = await params;
  try {
    const { searchParams } = new URL(request.url);
    const tag = searchParams.get('tag');
    const category = searchParams.get('category');
    const qs = new URLSearchParams();
    if (tag) qs.set('tag', tag);
    if (category) qs.set('category', category);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    const res = await fetch(`${BACKEND_URL}/api/site/render/${encodeURIComponent(page)}${query}`, {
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
        <h2>Service temporarily unavailable</h2>
        <p>Please refresh in a few moments.</p>
      </body></html>`,
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}
