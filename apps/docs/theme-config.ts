import type * as Preset from '@docusaurus/preset-classic';
import {themes as prismThemes} from 'prism-react-renderer';

const themeConfig = {
  image: 'img/panteon-logo.png',
  colorMode: {
    defaultMode: 'light',
    disableSwitch: true,
    respectPrefersColorScheme: false,
  },
  navbar: {
    title: 'Panteon',
    logo: {
      alt: 'Panteon logo',
      src: 'img/panteon-logo.png',
    },
    items: [
      {
        type: 'docSidebar',
        sidebarId: 'panteonSidebar',
        position: 'left',
        label: 'Docs',
      },
      {
        type: 'custom-github',
        href: 'https://github.com/mwognicki/panteon',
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
          {
            label: 'Introduction',
            to: '/docs/intro',
          },
          {
            label: 'Deployment',
            to: '/docs/deployment/',
          },
        ],
      },
      {
        title: 'Project',
        items: [
          {
            label: 'GitHub',
            href: 'https://github.com/mwognicki/panteon',
          },
        ],
      },
    ],
    copyright: `Copyright © ${new Date().getFullYear()} Panteon.`,
  },
  prism: {
    theme: prismThemes.github,
    darkTheme: prismThemes.dracula,
  },
} satisfies Preset.ThemeConfig;

export default themeConfig;
