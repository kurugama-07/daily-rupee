import { shouldRegisterAppServiceWorker } from "@/lib/pwa";

async function unregisterAppServiceWorkers() {
  if (!("serviceWorker" in navigator)) return;

  const registrations = await navigator.serviceWorker.getRegistrations();
  const appRegistrations = registrations.filter((registration) => {
    const worker = registration.active ?? registration.waiting ?? registration.installing;
    if (!worker) return false;
    const url = new URL(worker.scriptURL);
    return url.origin === window.location.origin && url.pathname === "/sw.js";
  });

  await Promise.allSettled(appRegistrations.map((registration) => registration.unregister()));
}

async function cacheCurrentPage(registration: ServiceWorkerRegistration) {
  if (!("caches" in window)) return;

  try {
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    if (!(await cache.match(window.location.pathname))) {
      await cache.add(window.location.pathname);
    }
  } catch {
    // A page can still be cached by the navigation route on its next visit.
  }
}

export async function setupAppServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  const allowed = shouldRegisterAppServiceWorker({
    isProduction: import.meta.env.PROD,
    hostname: window.location.hostname,
    isFramed: window.self !== window.top,
    search: window.location.search,
  });

  if (!allowed) {
    await unregisterAppServiceWorkers().catch(() => undefined);
    return;
  }

  const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  await cacheCurrentPage(registration);
}
