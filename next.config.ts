import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // BioStuff is local-first and self-hosted: no telemetry, no external services.
  reactStrictMode: true,
};

export default nextConfig;
