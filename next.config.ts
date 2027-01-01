import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets parallel local sessions build side by side (e.g. NEXT_DIST_DIR=.next-perf)
  // without overwriting the .next a running `next start` serves from.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The packaged Chrome is read from disk at runtime, where file tracing cannot see it.
  outputFileTracingIncludes: {
    "/api/resume/pdf": ["./node_modules/@sparticuz/chromium/bin/**/*"],
  },
  images: {
    remotePatterns: [
      {
        // Dashboard uploads live in Vercel Blob. The store id is part of the
        // hostname and changes per store, so the subdomain is a wildcard —
        // pinning it would break the first time the store is recreated.
        // `next/image` refuses to optimise a remote host that is not listed
        // here, so without this every uploaded image 400s instead of rendering.
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        port: "",
        pathname: "/uploads/**",
        search: "",
      },
    ],
  },
  // The project list lives at /work.
  async redirects() {
    return [{ source: "/projects", destination: "/work", permanent: true }];
  },
  // Kept out of search indexes: API JSON, the dashboard.
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex" }];
    return ["/api/:path*", "/dashboard", "/dashboard/:path*"].map((source) => ({
      source,
      headers: noindex,
    }));
  },
};

export default nextConfig;
