/**
 * Top-level wrangler config keys the prebuilt production deploy carries through unchanged.
 * Anything else would be silently dropped or mis-applied by `wrangler deploy --no-bundle`.
 */
export const ALLOWED_CONFIG_KEYS = new Set([
  "$schema", "ai", "assets", "browser", "build", "compatibility_date",
  "compatibility_flags", "containers", "durable_objects", "kv_namespaces", "main",
  "migrations", "name", "observability", "preview_urls", "r2_buckets", "rules", "services",
  "vars", "vpc_services", "worker_loaders", "workers_dev",
]);

/** Throws when a production wrangler config uses keys the prebuilt deploy does not carry, or enables preview URLs. */
export function validateConfig(config, configPath) {
  const unsupported = Object.keys(config).filter(key => !ALLOWED_CONFIG_KEYS.has(key));
  if (unsupported.length) {
    throw new Error(`${configPath} has unsupported keys: ${unsupported.join(", ")}`);
  }
  if (config.preview_urls !== false) {
    throw new Error(`${configPath} must disable preview_urls`);
  }
}
