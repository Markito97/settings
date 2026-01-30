/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  transpilePackages: ['@settings-platform/types'],
}

module.exports = nextConfig
