import { registerSW } from "virtual:pwa-register";

export function registerServiceWorker() {
  registerSW({ immediate: true });
}

export function clearUserCache() {
  if ("caches" in window) caches.delete("api-user");
}
