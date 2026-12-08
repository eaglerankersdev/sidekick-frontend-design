import type { NextConfig } from "next";

/** Marketing media is served by SideKick CMS (access-checked); Next optimises and caches it. */
const cms = process.env.CMS_URL ? new URL(process.env.CMS_URL) : null;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Local development only: the CMS runs on localhost. Production's CMS is public, so the SSRF guard stays on.
    dangerouslyAllowLocalIP: cms?.hostname === "localhost",
    remotePatterns: cms ? [{ protocol: cms.protocol.replace(":", "") as "http" | "https", hostname: cms.hostname, port: cms.port, pathname: "/api/media/file/**" }] : [],
  },
};

export default nextConfig;
