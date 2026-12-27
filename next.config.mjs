import createMDX from "@next/mdx";

/** @type {import("next").NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx", "mdx"],
  turbopack: { root: import.meta.dirname },
  images: { formats: ["image/avif", "image/webp"], qualities: [45, 75] },
};

export default createMDX({})(nextConfig);
