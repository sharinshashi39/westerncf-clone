const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:4000').replace(/\/+$/, '');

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
  async redirects() {
    return [
      { source: '/training-professional-development.html', destination: '/training-professional-development', permanent: false },
      { source: '/institutional-capacity-development.html', destination: '/institutional-capacity-development', permanent: false },
      { source: '/health-awareness-community-wellbeing.html', destination: '/health-awareness-community-wellbeing', permanent: false },
      { source: '/women-empowerment-gender-development.html', destination: '/women-empowerment-gender-development', permanent: false },
      { source: '/research-consultancy-project-management.html', destination: '/research-consultancy-project-management', permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` },
      { source: '/uploads/:path*', destination: `${BACKEND_URL}/uploads/:path*` },
      { source: '/:page.html', destination: '/site/:page' },
      { source: '/:path((?!admin|site|api|uploads|_next|index\\.html).*)', destination: '/site/:path' },
    ];
  },
};

export default nextConfig;
