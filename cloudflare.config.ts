import type { CloudflareConfig } from "cf/config";

export default {
  worker: {
    name: "adventurers-guild",
    compatibilityDate: "2026-12-08",
    entrypoint: "./cloudflare/worker.mjs",
    observability: { enabled: true, redactQueryString: true },
    env: { ASSETS: { type: "assets" } },
    assets: { notFoundHandling: "none", htmlHandling: "none", runWorkerFirst: true }
  }
} satisfies CloudflareConfig;
