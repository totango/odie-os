// Private egress for managed Codex (AI-6073): instead of the HMAC-signed public Team PI relay,
// Workers reach codex-lb through a Workers VPC binding (`CODEX_LB`) over a Cloudflare Tunnel.
// A VPC Service pins host and port, so the URL host below only fills the Host header; it never
// resolves through DNS. The in-cluster allowlist proxy admits exactly the one path below.

/** Worker var value that routes managed Codex/JARVIS traffic over Workers VPC bindings. */
export const PRIVATE_EGRESS_ON = "on";

/** True when a Worker's `ODIE_PRIVATE_EGRESS` var selects the private Workers VPC path. */
export function privateEgressEnabled(env: { ODIE_PRIVATE_EGRESS?: string }): boolean {
  return env.ODIE_PRIVATE_EGRESS === PRIVATE_EGRESS_ON;
}

/** Virtual host for managed Codex; sandboxes address it and their outbound handler intercepts it. */
export const PRIVATE_CODEX_HOST = "codex.odie.internal";

/** The only codex-lb path Odie calls; it is also the in-cluster proxy's allowlist entry. */
export const PRIVATE_CODEX_RESPONSES_PATH = "/backend-api/codex/responses";

/** Base URL handed to pi's `openai-codex-responses` adapter, which appends `/codex/responses`. */
export const PRIVATE_CODEX_BASE_URL = `http://${PRIVATE_CODEX_HOST}/backend-api`;

/**
 * Codex base URL configured inside sandboxes. Their outbound handler intercepts this HTTPS virtual
 * host and the Worker forwards the request over whichever egress `ODIE_PRIVATE_EGRESS` selects.
 */
export const PRIVATE_CODEX_SANDBOX_BASE_URL = `https://${PRIVATE_CODEX_HOST}/backend-api`;

/** Exact URL sent to `env.CODEX_LB.fetch`: plain HTTP to the tunnel's VPC Service. */
export const PRIVATE_CODEX_RESPONSES_URL = `${PRIVATE_CODEX_BASE_URL}/codex/responses`;

/**
 * The complete header set for a private codex-lb request, mirroring Jarvis's bridge: fixed protocol
 * headers plus the bearer key and nothing caller-controlled. In particular `session-id` is never
 * forwarded, so codex-lb cannot attach server-side continuation state to an Odie session.
 */
export function privateCodexHeaders(apiKey: string): Headers {
  return new Headers({
    "Content-Type": "application/json",
    "Accept": "text/event-stream",
    "OpenAI-Beta": "responses=experimental",
    "Originator": "pi",
    "Authorization": `Bearer ${apiKey}`,
  });
}
