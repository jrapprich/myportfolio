/// <reference types="node" />

import { defineConfig } from 'vitepress'

const repoName = 'myportfolio'

export default defineConfig({
  lang: 'en-US',
  title: 'Joshua Rapprich',
  description: 'Experimental media, sound, and systems',

  // GitHub Pages base
  base: `/${repoName}/`,

  themeConfig: {
    nav: [
      {
        text: 'Works',
        link: '/works/'
      },
      {
        text: 'About',
        link: '/about/'
      },
      {
        text: 'Email',
        link: 'mailto:jrapprich@hfk-bremen.de'
      }
    ]
  },

  head: [
    [
      'link',
      {
        rel: 'stylesheet',
        href:
          'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600&family=IBM+Plex+Serif:wght@400;500&display=swap'
      }
    ]
  ]
})
