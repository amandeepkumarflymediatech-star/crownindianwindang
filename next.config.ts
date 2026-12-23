import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    trailingSlash: true,
    serverExternalPackages: ["ssh2", "ssh2-sftp-client"],
    images: {
      unoptimized: true,
    },
    async redirects() {
      return [
        {
          source: "/order-online/",
          destination: "https://crown-indian-windang.square.site/s/order",
          permanent: false,
        },
        {
          source: "/order-online",
          destination: "https://crown-indian-windang.square.site/s/order",
          permanent: false,
        },
      ];
    },
  };
}
