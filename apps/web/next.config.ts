import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { globalNotFound: true },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  async redirects() {
    return [
      {
        source: "/install",
        destination:
          "https://chromewebstore.google.com/detail/jpffcdeaoopjijpmopimmdapbebjdpii",
        permanent: false,
      },
      {
        source: "/chrome",
        destination:
          "https://chromewebstore.google.com/detail/jpffcdeaoopjijpmopimmdapbebjdpii",
        permanent: false,
      },
    ];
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
