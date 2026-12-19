import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Export statico: nessun server, deploy su Vercel (free) o qualunque hosting statico.
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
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
