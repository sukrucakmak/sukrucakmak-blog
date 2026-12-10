// https://nuxt.com/docs/api/configuration/nuxt-config
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { scheduledPosts } from './scheduled-posts'

// The link crawler only follows what pages link to — paginated blog posts
// beyond page 1 get no index.html and 404 on refresh. Enumerate every
// content file so all routes are prerendered.
function contentRoutes(): string[] {
  const scheduled = new Set(scheduledPosts())
  return (['tr', 'en'] as const).flatMap((loc) => {
    const prefix = loc === 'en' ? '/en' : ''
    const dir = fileURLToPath(new URL(`./content/${loc}`, import.meta.url))
    const pages = markdownStems(dir).map(stem => `${prefix}/${stem}`)
    const posts = markdownStems(`${dir}/blog`, file => !scheduled.has(`${loc}/blog/${file}`))
      .map(stem => `${prefix}/blog/${stem}`)
    return [...pages, ...posts]
  })
}

// Names (without .md) of the markdown files directly inside `dir` that pass
// `keep`; empty when the directory is missing — the crawler does its best.
function markdownStems(dir: string, keep: (file: string) => boolean = () => true): string[] {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter(entry => entry.isFile() && entry.name.endsWith('.md') && keep(entry.name))
      .map(entry => entry.name.slice(0, -3))
  }
  catch {
    return []
  }
}

export default defineNuxtConfig({
  modules: [
    '@nuxt/ui',
    '@nuxt/content',
    '@nuxtjs/i18n',
  ],
  css: ['~/assets/css/main.css'],
  devtools: { enabled: true },
  fonts: {
    families: [
      { name: 'Public Sans', provider: 'google' },
      { name: 'JetBrains Mono', provider: 'google' },
      { name: 'Caveat', provider: 'google' },
    ],
  },
  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'tr',
    locales: [
      { code: 'tr', language: 'tr-TR', name: 'Türkçe', file: 'tr.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    detectBrowserLanguage: false,
  },
  content: {
    build: {
      markdown: {
        highlight: {
          langs: ['bash', 'shell', 'html', 'java', 'sql', 'xml', 'json', 'yaml', 'typescript', 'javascript', 'vue', 'diff', 'properties', 'ini', 'nginx', 'dockerfile'],
        },
      },
    },
  },
  experimental: {
    // SSR-render .output/public/404.html (nginx error_page) instead of an
    // empty SPA shell, so the custom error page is in the HTML itself.
    prerenderErrorPages: [404],
  },
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: contentRoutes(),
    },
  },
  compatibilityDate: '2024-04-03',
})
