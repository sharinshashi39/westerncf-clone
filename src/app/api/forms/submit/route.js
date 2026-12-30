// Forwards public form submissions from Next.js/Vercel to the Express backend
// while preserving the Vercel-verified visitor IP for rate limiting.
const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:4000').replace(/\/+$/, '');

function extractVercelClientIp(headers) {
  const realIp = (headers.get('x-real-ip') || '').trim();
  if (realIp) return realIp;
  const vercelFwd = (headers.get('x-vercel-forwarded-for') || '').trim();
  if (vercelFwd) return vercelFwd.split(',')[0].trim();
  const xff = (headers.get('x-forwarded-for') || '').trim();
  if (xff) return xff.split(',')[0].trim();
  return '';
}

export async function POST(request) {
  try {
    const body = await request.text();
    const forwardHeaders = {
      'Content-Type': 'application/json',
      'User-Agent': request.headers.get('user-agent') || '',
    };
    const clientIp = extractVercelClientIp(request.headers);
    if (clientIp) forwardHeaders['x-forwarded-client-ip'] = clientIp;
    const proxySecret = process.env.PROXY_SHARED_SECRET;
    if (proxySecret) forwardHeaders['x-proxy-secret'] = proxySecret;

    const res = await fetch(`${BACKEND_URL}/api/forms/submit`, {
      method: 'POST',
      headers: forwardHeaders,
      body,
      cache: 'no-store',
    });
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('content-type') || 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return Response.json(
      { error: 'Form service is temporarily unavailable. Please try again shortly.' },
      { status: 503 }
    );
  }
}
