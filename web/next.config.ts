import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  transpilePackages: [],
  // Configure Turbopack (Next.js 16 default)
  turbopack: {
    // Turbopack configuration if needed
  },
  // Enable server-side transpilation of external TypeScript files
  experimental: {
    serverComponentsExternalPackages: [],
  },
};

export default nextConfig;
