/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.marquesvendaspmg.shop',
        pathname: '/images/**',
      },
    ],
  },
};

export default nextConfig;
