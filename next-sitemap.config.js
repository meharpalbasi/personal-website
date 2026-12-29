module.exports = {
  siteUrl: process.env.SITE_URL || 'https://www.meharpalbasi.com',
  outDir: 'out',
  generateRobotsTxt: true,
  autoLastmod: false,
  generateIndexSitemap: false,
  changefreq: null,
  priority: null,
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
  },
};
