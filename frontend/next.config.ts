import type { NextConfig } from "next";

const backend = process.env.BACKEND_URL?.trim().replace(/\/+$/, "");
// A live site without its backend would lose every reply, so keep the previous version up instead.
if (!backend && process.env.VERCEL_ENV === "production") {
  throw new Error("BACKEND_URL is missing. Add it in Vercel under Settings > Environment Variables.");
}

const nextConfig: NextConfig = {
  // The browser only ever talks to this site, so the admin login cookie also works in Safari.
  rewrites: async () => [
    { source: "/api/:path*", destination: `${backend || "http://localhost:4000"}/api/:path*` },
  ],
  cacheComponents: true,
  partialPrefetching: true,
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
