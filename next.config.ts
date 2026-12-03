import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/emerald", destination: "/", permanent: false },
      { source: "/emerald/bag", destination: "/cart", permanent: false },
      { source: "/emerald/products/:slug", destination: "/products/:slug", permanent: false },
    ];
  },
};

export default nextConfig;
