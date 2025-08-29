/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@zuora-checkout/shared-types']
}

module.exports = nextConfig