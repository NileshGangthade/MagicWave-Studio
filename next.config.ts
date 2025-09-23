import type { NextConfig } from "next";

const ONE_YEAR = 31536000;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  headers: async () => {
    return [
      {
        source: "/(.*?)",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
      {
        source: "/_next/static/(.*)",
        headers: [
          { key: "Cache-Control", value: `public, max-age=${ONE_YEAR}, immutable` },
        ],
      },
      {
        source: "/public/(.*)",
        headers: [
          { key: "Cache-Control", value: `public, max-age=${ONE_YEAR}` },
        ],
      },
    ];
  },
};

export default nextConfig;
