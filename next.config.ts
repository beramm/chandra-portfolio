import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a verification build write somewhere other than .next, so running
  // `next build` never clobbers the chunks a concurrent `next dev` is serving.
  // Unset in normal use, so local dev and Vercel both keep the default.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
};

export default nextConfig;
