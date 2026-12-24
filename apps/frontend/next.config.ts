import type { NextConfig } from "next";
import { readBackendUrl } from "./src/lib/backend-url";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // El navegador usa el mismo origen; Next.js reenvía la API al backend.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${readBackendUrl()}/api/:path*` },
    ];
  },
  images: {
    remotePatterns: [new URL("https://res.cloudinary.com/**")],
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
