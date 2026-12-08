import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (name: string) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const readRepo = (name: string) => readFileSync(new URL(`../../../${name}`, import.meta.url), "utf8");
const manifest = JSON.parse(read("pi-image/package.json"));
const dockerArg = (name: string) => {
  const match = new RegExp(`^ARG ${name}=([^\\n]+)$`, "m").exec(read("Dockerfile.pi"));
  expect(match, `Dockerfile.pi ARG ${name}`).not.toBeNull();
  return match![1];
};
const workflowEnv = (name: string) => {
  const match = new RegExp(`^  ${name}: "([^"]+)"$`, "m").exec(readRepo(".github/workflows/publish-coding-session-image.yml"));
  expect(match, `publish-coding-session-image env ${name}`).not.toBeNull();
  return match![1];
};

describe("repository-owned harness image pins", () => {
  it("keeps the publish workflow, Dockerfile, and package manifest in version correspondence", () => {
    expect(manifest.packageManager).toBe(dockerArg("PNPM_PACKAGE_MANAGER"));
    expect(workflowEnv("PNPM_PACKAGE_MANAGER")).toBe(dockerArg("PNPM_PACKAGE_MANAGER"));
    expect(dockerArg("PI_VERSION")).toBe("0.85.1");
    expect(workflowEnv("PI_VERSION")).toBe(dockerArg("PI_VERSION"));
    for (const name of ["pi-agent-core", "pi-ai", "pi-client", "pi-coding-agent", "pi-protocol", "pi-telemetry", "pi-tui"]) {
      expect(manifest.dependencies[`@earendil-works/${name}`]).toBe(dockerArg("PI_VERSION"));
    }
    expect(dockerArg("OPENCODE_VERSION")).toBe("1.18.30");
    expect(workflowEnv("OPENCODE_VERSION")).toBe(dockerArg("OPENCODE_VERSION"));
    expect(manifest.dependencies["opencode-ai"]).toBe(dockerArg("OPENCODE_VERSION"));
  });
  it("selects the locked OpenCode overlay rather than the unchanged Sandbox base binary", () => {
    expect(manifest.dependencies["opencode-ai"]).toBe("1.18.30");
    expect(read("Dockerfile.pi")).toContain("ln -sf /opt/odie-pi/node_modules/opencode-linux-x64/bin/opencode /usr/local/bin/opencode");
    expect(read("pi-image/smoke-image.sh")).toContain("OpenCode overlay is not selected");
    expect(read("Dockerfile.pi")).toContain("FROM docker.io/cloudflare/sandbox@sha256:6c8e082085d0861ad3b359041abd4cdc750f5b0e29e7aa82bb87a9b557dbdc60");
  });
  it("pins official Prime 0.9.4 release provenance and its MCP2/Python kernel smoke", () => {
    expect(manifest.dependencies["prime-agent"]).toBe("https://pub-728493de92a943e2a9b2d17b4719f318.r2.dev/releases/v0.9.4/prime-agent-0.9.4.tgz");
    expect(dockerArg("PRIME_AGENT_VERSION")).toBe("0.9.4");
    expect(workflowEnv("PRIME_AGENT_VERSION")).toBe(dockerArg("PRIME_AGENT_VERSION"));
    expect(read("Dockerfile.pi")).not.toContain("node /opt/odie-pi/node_modules/zeromq/script/install.js");
    expect(read("Dockerfile.pi")).toContain("python /opt/odie-pi/prime-runtime-smoke.py");
    expect(read("pi-image/smoke-image.sh")).toContain("python /opt/odie-pi/prime-runtime-smoke.py");
  });
  it("keeps the adapter version in sync with the image build", () => {
    expect(manifest.dependencies["pi-mcp-adapter"]).toBe(dockerArg("PI_MCP_ADAPTER_VERSION"));
    expect(workflowEnv("PI_MCP_ADAPTER_VERSION")).toBe(dockerArg("PI_MCP_ADAPTER_VERSION"));
  });
});
