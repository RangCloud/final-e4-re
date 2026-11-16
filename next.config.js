/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  // mongoose는 번들링하지 않고 Node.js 런타임에서 그대로 사용 (Next 15+ 에서 experimental 밖으로 이동)
  serverExternalPackages: ["mongoose"],
};

module.exports = nextConfig;
