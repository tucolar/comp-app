import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // experimental: {
  //   agentFeedback: true,
  // },
  // cacheComponents: true,
  // partialPrefetching: true,
  // turbopack: {
  //   rules: {
  //     "*.css": {
  //       loaders: ["@tailwindcss/turbopack"],
  //       as: "*.css",
  //     },
  //   },
  // },
  output: 'export',
  basePath: '/comp-app', // Replace with your GitHub repository name
  assetPrefix: '/comp-app/',
  images: {
    unoptimized: true, // Required for next/image in static export
  },
};

export default nextConfig;
