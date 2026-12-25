import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { defineConfig, loadEnv, type Plugin, type ViteDevServer, type PreviewServer } from 'vite'
import react from '@vitejs/plugin-react'
import { build as esbuild } from 'esbuild'
import type { IncomingMessage, ServerResponse } from 'node:http'

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url))

// Per-process allow-list for preview hostnames (for example the cloud preview
// URL). Vite 5.4 builds without built-in env support still need this bridge.
// Never allow every host: only comma-separated names from the environment.
const EXTRA_ALLOWED_HOSTS = (process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean)

const SERVER_ENV_KEYS = [
  'LLM_API_KEY',
  'LLM_API_URL',
  'LLM_MODEL',
  'OPENAI_API_KEY',
  'OPENAI_MODEL',
  'BASETEN_API_KEY',
  'BASETEN_MODEL_ID',
  'BASETEN_API_URL',
]

type ChatHandler = (request: Request) => Promise<Response>

const handlerCache = new WeakMap<object, Promise<ChatHandler>>()

/**
 * Dev uses Vite's SSR module loader. `vite preview` has no SSR loader, so the
 * serverless handler is bundled once with esbuild into node_modules/.atlas.
 */
async function resolveChatHandler(server: ViteDevServer | PreviewServer): Promise<ChatHandler> {
  const cached = handlerCache.get(server)
  if (cached) return cached
  const promise = (async () => {
    if ('ssrLoadModule' in server && typeof server.ssrLoadModule === 'function') {
      const mod = await server.ssrLoadModule('/api/chat.ts')
      return mod.default as ChatHandler
    }
    const outfile = path.join(ROOT_DIR, 'node_modules', '.atlas', 'chat.mjs')
    await esbuild({
      entryPoints: [path.join(ROOT_DIR, 'api', 'chat.ts')],
      bundle: true,
      platform: 'node',
      format: 'esm',
      target: 'node18',
      outfile,
      logLevel: 'silent',
    })
    const mod = await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`)
    return mod.default as ChatHandler
  })()
  handlerCache.set(server, promise)
  return promise
}

/**
 * Local adapter for the Vercel Edge function in /api/chat.ts.
 * The same handler runs in dev, preview and deployment, so server-only secrets
 * never reach the browser bundle.
 */
async function handleApiRequest(
  server: ViteDevServer | PreviewServer,
  req: IncomingMessage,
  res: ServerResponse,
) {
  try {
    const chunks: Buffer[] = []
    for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
    const body = chunks.length ? Buffer.concat(chunks) : undefined
    const headers = new Headers()
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === 'string') headers.set(key, value)
      else if (Array.isArray(value)) headers.set(key, value.join(', '))
    }
    const request = new Request(`http://localhost${req.url ?? '/api/chat'}`, {
      method: req.method ?? 'GET',
      headers,
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
    })
    const handler = await resolveChatHandler(server)
    const response = await handler(request)
    res.statusCode = response.status
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'transfer-encoding') return
      res.setHeader(key, value)
    })
    if (!response.body) {
      res.end()
      return
    }
    const reader = response.body.getReader()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      res.write(Buffer.from(value))
    }
    res.end()
  } catch (error) {
    console.error('[api/chat] local adapter error', error)
    if (!res.headersSent) res.statusCode = 500
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: 'The assistant service could not complete this request.', code: 'SERVER_ERROR' }))
  }
}

function chatApiPlugin(): Plugin {
  const attach = (
    middlewares: { use: (path: string, fn: (req: IncomingMessage, res: ServerResponse) => void) => void },
    getServer: () => ViteDevServer | PreviewServer,
  ) => {
    middlewares.use('/api/chat', (req, res) => {
      void handleApiRequest(getServer(), req, res)
    })
  }
  return {
    name: 'atlas-chat-api',
    configureServer(server) {
      attach(server.middlewares, () => server)
    },
    configurePreviewServer(server) {
      attach(server.middlewares, () => server)
    },
  }
}

export default defineConfig(({ mode }) => {
  // Load server-only secrets for the local API adapter. Only keys listed above
  // are copied, and none use the VITE_ prefix, so they never reach client code.
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of SERVER_ENV_KEYS) {
    if (env[key] && !process.env[key]) process.env[key] = env[key]
  }

  return {
    plugins: [react(), chatApiPlugin()],
    server: {
      host: '0.0.0.0',
      port: 3000,
      strictPort: true,
      allowedHosts: EXTRA_ALLOWED_HOSTS,
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
      strictPort: true,
      allowedHosts: EXTRA_ALLOWED_HOSTS,
    },
    build: {
      target: 'es2022',
      sourcemap: false,
      chunkSizeWarningLimit: 1800,
      rollupOptions: {
        output: {
          manualChunks: {
            three: ['three'],
            r3f: ['@react-three/fiber', '@react-three/drei'],
            post: ['@react-three/postprocessing', 'postprocessing'],
          },
        },
      },
    },
    optimizeDeps: {
      include: ['three', '@react-three/fiber', '@react-three/drei'],
    },
  }
})
