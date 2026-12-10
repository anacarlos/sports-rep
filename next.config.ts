import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Next.js badge only shows while developing. Keep it out of the chat bubble's corner (bottom left).
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
