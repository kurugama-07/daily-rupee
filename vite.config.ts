// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

// When building on Netlify, skip the Nitro/Cloudflare server output and let the
// official Netlify plugin produce the SSR function instead. Lovable builds are unchanged.
const isNetlify = !!process.env["NETLIFY"];
// Load the Netlify plugin only on Netlify: importing it eagerly breaks the Lovable dev server.
const netlifyPlugins = isNetlify ? [(await import("@netlify/vite-plugin-tanstack-start")).default()] : [];

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  ...(isNetlify ? { nitro: false } : {}),
  vite: {
    plugins: [
      VitePWA({
        strategies: "generateSW",
        registerType: "autoUpdate",
        injectRegister: null,
        devOptions: { enabled: false },
        outDir: "dist/client",
        filename: "sw.js",
        manifest: false,
        includeAssets: [
          "manifest.webmanifest",
          "favicon.png",
          "apple-touch-icon.png",
          "pwa-192x192.png",
          "pwa-512x512.png",
          "pwa-maskable-512x512.png",
          "robots.txt",
        ],
        workbox: {
          navigateFallback: null,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          runtimeCaching: [
            {
              urlPattern: ({ request, sameOrigin, url }) =>
                request.mode === "navigate" && sameOrigin && !url.pathname.startsWith("/~oauth"),
              handler: "NetworkFirst",
              method: "GET",
              options: { networkTimeoutSeconds: 3 },
            },
            {
              urlPattern: ({ sameOrigin, url }) =>
                sameOrigin && /\/assets\/.+-[a-z0-9_-]{8,}\.[^/]+$/i.test(url.pathname),
              handler: "CacheFirst",
              method: "GET",
              options: {
                cacheName: "rupeeflow-hashed-assets",
                expiration: { maxEntries: 64, maxAgeSeconds: 30 * 24 * 60 * 60 },
              },
            },
          ],
        },
      }),
      ...netlifyPlugins,
    ],
  },
});
