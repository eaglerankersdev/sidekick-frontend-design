import type { NextConfig } from "next";

/** Marketing media is served by SideKick CMS (access-checked); Next optimises and caches it. */
const cms = process.env.CMS_URL ? new URL(process.env.CMS_URL) : null;

const production = process.env.VERCEL_ENV === "production";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Preview and local deployments are never indexed, whatever their content says.
  async headers() {
    return production ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  // One address for search engines and visitors: www.sidekickgrp.com/<anything> → sidekickgrp.com/<anything>.
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.sidekickgrp.com" }], destination: "https://sidekickgrp.com/:path*", permanent: true }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Local development only: the CMS runs on localhost. Production's CMS is public, so the SSRF guard stays on.
    dangerouslyAllowLocalIP: cms?.hostname === "localhost",
    remotePatterns: cms ? [{ protocol: cms.protocol.replace(":", "") as "http" | "https", hostname: cms.hostname, port: cms.port, pathname: "/api/media/file/**" }] : [],
  },
};

export default nextConfig;
