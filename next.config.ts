import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Sanity's CDN does the resizing and format conversion, so Next/Vercel
    // don't re-optimise. See src/sanity/imageLoader.ts.
    loader: "custom",
    loaderFile: "./src/sanity/imageLoader.ts",
  },
  // The page used to be /bulletin.
  async redirects() {
    return [{ source: "/bulletin", destination: "/bulletins", permanent: true }];
  },
};

export default nextConfig;
