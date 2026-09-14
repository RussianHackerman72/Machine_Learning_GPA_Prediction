import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static output: every page is prerendered to HTML at build time and the
  // model/EDA JSON ship as plain assets. Nothing executes on a server at request
  // time, which is what keeps this free and always-warm on Vercel.
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
