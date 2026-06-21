// @ts-check
const {themes} = require('prism-react-renderer');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'FrameLift',
  tagline: 'An extensible video player where every feature is a runtime-loaded plugin',
  url: 'https://framelift.santoda.dev',
  baseUrl: '/', // Served at the root of the custom domain (see static/CNAME).
  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',
  favicon: 'img/favicon.ico',
  organizationName: 'framelift', // GitHub organization name.
  projectName: 'framelift-docs', // GitHub repo name.

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      '@docusaurus/preset-classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/', // Serve the docs at the site root.
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl:
            'https://github.com/framelift/framelift-docs/edit/main/',
        },
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: 'FrameLift',
        logo: {
          alt: 'FrameLift logo',
          src: 'img/logo.png',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'docs',
            position: 'left',
            label: 'Documentation',
          },
          {
            href: 'https://github.com/framelift/framelift',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Docs',
            items: [
              {label: 'Documentation', to: '/intro'},
              {label: 'User Guide', to: '/user-guide/installation'},
              {label: 'Building from Source', to: '/building/prerequisites'},
              {label: 'Plugin SDK', to: '/sdk/intro'},
            ],
          },
          {
            title: 'Project',
            items: [
              {label: 'FrameLift repository', href: 'https://github.com/framelift/framelift'},
              {label: 'Docs repository', href: 'https://github.com/framelift/framelift-docs'},
              {label: 'Examples repository', href: 'https://github.com/framelift/framelift-examples'},
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} santoda.`,
      },
      prism: {
        theme: themes.github,
        darkTheme: themes.dracula,
        additionalLanguages: ['cpp', 'cmake', 'ini', 'bash', 'json'],
      },
    }),
};

module.exports = config;
