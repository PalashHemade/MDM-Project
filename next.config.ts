import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // cacheComponents/partialPrefetching left off for now: almost every route
  // in this app is per-user/dynamic (auth-gated dashboard/profile), so static
  // prerendering buys little and would require annotating nearly every page.
  // Revisit once there's real static/public content (e.g. Phase 9 editorial pages).
  // PDF parsing (src/lib/cv/extractText.ts): pdf.js needs browser APIs
  // (DOMMatrix, ImageData, Path2D) that @napi-rs/canvas provides natively.
  // Loaded as plain Node packages (not bundled) so file tracing copies them —
  // including the platform's native .node binary — into the serverless
  // function. Without this, Vercel crashed with "DOMMatrix is not defined".
  serverExternalPackages: ["pdf-parse", "pdfjs-dist", "@napi-rs/canvas"],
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
