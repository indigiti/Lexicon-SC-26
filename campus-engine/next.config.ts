import type {NextConfig} from 'next';
const basePath=process.env.NEXT_PUBLIC_BASE_PATH||'';
if(basePath&&!/^\/lexiconschoolgroup\/web(?:wag|kln)$/.test(basePath))throw Error('Invalid campus staging path');
const config:NextConfig={basePath,output:'export',trailingSlash:true,images:{unoptimized:true},reactStrictMode:true,poweredByHeader:false};
export default config;
