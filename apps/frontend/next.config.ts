import type { NextConfig } from "next";

function readBackendUrl(): string {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl || !URL.canParse(backendUrl)) {
    throw new Error(
      "BACKEND_URL debe contener la URL del backend (ver apps/frontend/.env.example).",
    );
  }

  return new URL(backendUrl).origin;
}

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
