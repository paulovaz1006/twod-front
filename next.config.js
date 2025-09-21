/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  swcMinify: false, // Desabilitar minificação SWC para reduzir uso de memória
  optimizeFonts: false, // Desabilitar otimização de fontes para evitar erros de build
};

module.exports = nextConfig;
