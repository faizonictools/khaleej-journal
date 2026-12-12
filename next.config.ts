import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required for Keystatic GitHub mode OAuth loopback (localhost -> 127.0.0.1) in Next.js 16 dev.
  allowedDevOrigins: ["127.0.0.1"],
  // Ensure Keystatic content files are bundled into serverless functions (e.g. Vercel).
  outputFileTracingIncludes: {
    "/**": ["./src/content/**/*"],
  },
};

export default nextConfig;
