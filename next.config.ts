import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Next's own dev badge (dev only) — keep it clear of the Growth toolbar.
  devIndicators: { position: "bottom-right" },
  partialPrefetching: true,
  // Files read at runtime by /api/og.
  outputFileTracingIncludes: { "/api/og": ["./assets/**", "./public/og/**"] },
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
