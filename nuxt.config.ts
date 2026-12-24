export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@pinia/nuxt'
  ],

  ssr: false,

  devtools: {
    enabled: true
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      // inline so the first paint is dark even before any stylesheet arrives
      bodyAttrs: { style: 'background-color: #0a0a0a' },
      title: 'Slots Simulator',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [
        { name: 'description', content: 'Educational slot machine simulator — play seventeen authentic archetypes, run bankroll-risk simulations in the Sim Lab, and explore the math the floor never shows in the /learn section.' },
        { property: 'og:title', content: 'Slots Simulator' },
        { property: 'og:description', content: 'Seventeen machines, a Monte-Carlo Sim Lab (risk of ruin, survival curve, drawdown histograms), and /learn explainers on house edge, virtual reels, and hold-and-spin math.' },
        { property: 'og:image', content: 'https://slots.metaincognita.com/og-image.png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Slots Simulator: a neon casino floor with five of its machines. All the math the casino hides.' },
        { property: 'og:type', content: 'website' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'Slots Simulator' },
        { name: 'twitter:description', content: 'Seventeen machines, a Monte-Carlo Sim Lab (risk of ruin, survival curve, drawdown histograms), and /learn explainers on house edge, virtual reels, and hold-and-spin math.' },
        { name: 'twitter:image', content: 'https://slots.metaincognita.com/og-image.png' },
        { name: 'twitter:image:alt', content: 'Slots Simulator: a neon casino floor with five of its machines. All the math the casino hides.' }
      ]
    }
  },

  css: ['~/assets/css/main.css'],

  colorMode: {
    preference: 'dark',
    fallback: 'dark'
  },

  spaLoadingTemplate: true,

  compatibilityDate: '2025-01-15',

  nitro: {
    preset: 'netlify_static',
    // Belt-and-suspenders: these routes are also linked from the nav/index so
    // the crawler finds them, but list them explicitly so each prerenders to
    // its own HTML (and the CSP-hash script covers them).
    prerender: {
      routes: [
        '/sim-lab',
        '/learn',
        '/learn/house-edge',
        '/learn/telnaes-reels',
        '/learn/hold-and-spin',
        '/learn/gargoyles-eye',
        '/learn/cascade-tumble',
        '/learn/pachislo',
        '/learn/ldw-near-miss',
        '/learn/myths',
        '/learn/volatility',
        '/learn/psychology',
        '/learn/big-jackpot',
        '/learn/dice',
        '/learn/up-to',
        '/history',
        '/trophies',
        '/learn/glossary'
      ]
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  icon: {
    clientBundle: {
      // `scan` only reads OUR source. Nuxt UI's Modal renders its close button from
      // appConfig.ui.icons.close (i-lucide-x), which is named nowhere in our templates —
      // so the scan cannot see it, and under `connect-src 'self'` the runtime fetch from
      // api.iconify.design is blocked and the × silently fails to render. It happens to
      // ship today only because index.vue incidentally names i-lucide-x; delete that one
      // line and the PAR sheet loses its close button in production. Pin it.
      // (This exact bug WAS live in flameout — same stack, no such lucky line.)
      icons: ['lucide:x'],
      scan: true
    }
  }
})
