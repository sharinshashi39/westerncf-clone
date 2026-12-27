const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` },
      { source: '/uploads/:path*', destination: `${BACKEND_URL}/uploads/:path*` },
      { source: '/:page.html', destination: '/site/:page' },
      { source: '/:path((?!admin|site|api|uploads|_next|index\\.html).*)', destination: '/site/:path' },
    ];
  },
  async redirects() {
    return [
      { source: "/", destination: "/index.html", permanent: true },
    ];
  },
  images: { unoptimized: true },
};

export default nextConfig;
