// Static export: the app is plain HTML/JS/CSS, so it can be hosted anywhere
// (GitHub Pages now, Vercel later when accounts and a database arrive).
const basePath = process.env.PAGES_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath,
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
