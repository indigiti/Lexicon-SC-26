import type { NextConfig } from 'next';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
if (basePath && basePath !== '/lexiconschoolgroup/webhdp') throw new Error('Unsupported Hadapsar base path');
const config: NextConfig = { basePath, output:'export', trailingSlash:true, images:{unoptimized:true}, reactStrictMode:true, poweredByHeader:false };
export default config;
