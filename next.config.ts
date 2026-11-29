import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // cacheComponents/partialPrefetching left off for now: almost every route
  // in this app is per-user/dynamic (auth-gated dashboard/profile), so static
  // prerendering buys little and would require annotating nearly every page.
  // Revisit once there's real static/public content (e.g. Phase 9 editorial pages).
  // src/lib/cv/extractText.ts points pdf.js at its worker file on disk at
  // runtime (a path string, not an import), so the bundler's file tracing
  // can't see it. Without this the worker is missing from the serverless
  // bundle on Vercel and every PDF upload fails.
  outputFileTracingIncludes: {
    "/api/cv/parse": ["./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs"],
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
