import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Writes `sw.js` into the build output from `pwa/service-worker.js`, injecting
 * the build version and the exact list of emitted files. Keeping the precache
 * list generated means hashed assets can never be stale or missing offline.
 */
function connectServiceWorker(): Plugin {
  let base = '/'
  let outDir = 'dist'

  return {
    name: 'connect-service-worker',
    apply: 'build',
    configResolved(config) {
      base = config.base && config.base !== '' ? config.base : '/'
      outDir = config.build.outDir
    },
    closeBundle() {
      const root = process.cwd()
      const output = resolve(root, outDir)
      const files: string[] = []

      const walk = (directory: string, prefix: string) => {
        for (const entry of readdirSync(directory)) {
          const full = join(directory, entry)
          const relative = prefix ? `${prefix}/${entry}` : entry
          if (statSync(full).isDirectory()) {
            walk(full, relative)
          } else if (!entry.endsWith('.map') && entry !== 'sw.js' && !entry.startsWith('.') && !entry.startsWith('_')) {
            files.push(relative)
          }
        }
      }

      walk(output, '')
      files.sort()

      const hash = createHash('sha256')
      for (const file of files) {
        hash.update(file)
        hash.update(String(statSync(join(output, file)).size))
      }
      const version = hash.digest('hex').slice(0, 10)

      const precache = files.map((file) => `${base}${file}`)
      const template = readFileSync(resolve(root, 'pwa/service-worker.js'), 'utf8')
      const worker = template
        .replace('__CONNECT_SW_VERSION__', version)
        .replace('__CONNECT_PRECACHE__', JSON.stringify(precache, null, 2))

      writeFileSync(join(output, 'sw.js'), worker)
      console.log(`[connect-pwa] wrote sw.js — ${precache.length} files precached (${version})`)
    },
  }
}

export default defineConfig({
  // Served from https://<user>.github.io/CONNECT/ on GitHub Pages. Vite rewrites
  // asset URLs and import.meta.env.BASE_URL from this, so the manifest, icons
  // and service worker all resolve under the same sub-path.
  base: '/CONNECT/',
  plugins: [react(), connectServiceWorker()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    // The API runs on 8787 (see server/index.ts). Proxying keeps the browser on
    // one origin, which is what the HttpOnly session cookie expects.
    proxy: {
      '/api': { target: 'http://127.0.0.1:8787', changeOrigin: false },
    },
  },
})
