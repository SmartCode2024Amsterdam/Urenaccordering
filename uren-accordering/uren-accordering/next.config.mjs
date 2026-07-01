/** @type {import('next').NextConfig} */
const nextConfig = {
  // Zorgt dat een deploy niet faalt op lint-details; kun je later strenger zetten.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
