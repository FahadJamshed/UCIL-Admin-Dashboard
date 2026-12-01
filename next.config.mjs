/** @type {import('next').NextConfig} */
const legacy = [
  ['/qr-scans', '/coil-verification'],
  ['/coil-verification/batches', '/coil-verification'],
  ['/ranking', '/rewards'],
  ['/stores', '/dealers'],
  ['/ai-ustaad', '/dashboard'],
  ['/cable-measure', '/dashboard'],
];

export default {
  async redirects() {
    return legacy.flatMap(([from, to]) => [
      { source: from, destination: to, permanent: false },
      { source: `${from}/:path*`, destination: to, permanent: false },
    ]);
  },
};
