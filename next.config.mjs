/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      // easy-to-make slips (capital letters are handled in middleware.js)
      { source: "/experience", destination: "/experiences", permanent: false },
      { source: "/appeal", destination: "/experiences/appeal", permanent: false },
    ];
  },
};

export default nextConfig;
