import type { NextConfig } from "next";

// Web estática para GitHub Pages: se sirve en https://<usuario>.github.io/kaiten-sushi-demo/
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.PAGES_BASE_PATH ?? "",
  trailingSlash: true,
};

export default nextConfig;
