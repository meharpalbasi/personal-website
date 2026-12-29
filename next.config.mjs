const config = {
  // `next build` writes plain files to out/, which Cloudflare serves (wrangler.jsonc).
  // scripts/postbuild.mjs then adds the share images and shrinks the photos.
  output: process.env.NODE_ENV === 'production' ? 'export' : undefined,
  env: {
    NEXT_PUBLIC_URL: process.env.NEXT_PUBLIC_URL || 'https://www.meharpalbasi.com',
  },
  swcMinify: true,
  reactStrictMode: true,
  experimental: {
    scrollRestoration: true,
  },
  transpilePackages: ['geist'],
  // Next's image resizing needs a server.
  images: { unoptimized: true },
};

export default config;
