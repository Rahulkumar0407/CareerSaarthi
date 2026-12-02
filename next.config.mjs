/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    remotePatterns: [],
  },
  serverExternalPackages: ["pdf-parse"],
};

export default nextConfig;
