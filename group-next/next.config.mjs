import path from 'node:path';
export default {
 output: 'export',
 trailingSlash: false,
 images: { unoptimized: true },
 outputFileTracingRoot: path.resolve(process.cwd(), '..'),
 experimental: { cpus: 2 },
 poweredByHeader: false,
};
