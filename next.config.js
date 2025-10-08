/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ['via.placeholder.com', 'example.com'],
  },
  // Add any other configurations you need here
}

module.exports = nextConfig
