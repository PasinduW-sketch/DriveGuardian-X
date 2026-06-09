/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { domains: ['localhost', 'driveguard-backend.onrender.com'] },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
};
module.exports = nextConfig;
