import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // ship the published dataset (.data/admin, copied in by scripts/vercel-prepare.mjs on Vercel) with the server functions
  outputFileTracingIncludes: { "/**": [".data/admin/**"] },
  partialPrefetching: true,
  experimental: {
    // workbook uploads go through a Server Action: 4 MB files (TECH_SPEC §5) plus form overhead
    serverActions: { bodySizeLimit: "5mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
