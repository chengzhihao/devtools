/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // 完全禁用开发工具
  devIndicators: false,
  
  // 或者使用更详细的配置
  // devIndicators: {
  //   buildActivity: false,
  //   buildActivityPosition: 'bottom-right',
  // },
};

module.exports = nextConfig;