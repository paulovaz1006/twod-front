/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  swcMinify: true, // ✅ ATIVE NOVAMENTE o minificador moderno
  optimizeFonts: false,
};

module.exports = nextConfig;
