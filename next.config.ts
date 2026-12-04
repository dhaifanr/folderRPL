import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    cpus: 4,
    optimizePackageImports: ["@supabase/supabase-js", "leaflet"],
  },
};

export default nextConfig;
