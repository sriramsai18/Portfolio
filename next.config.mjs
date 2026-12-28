import createMDX from "@next/mdx";

/** @type {import("next").NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx", "mdx"],
  turbopack: { root: import.meta.dirname },
  // The village had a case study here before it moved to the smaller projects.
  redirects: () => [{ source: "/work/neeladriraopeta", destination: "/projects", permanent: false }],
  images: { formats: ["image/avif", "image/webp"], qualities: [45, 75] },
};

export default createMDX({})(nextConfig);
