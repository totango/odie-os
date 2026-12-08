import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..");

describe("pinned pi-mcp-adapter iframe fail-closed canary", () => {
  it("runs against the installed adapter during image build", () => {
    const canary = readFileSync(
      join(root, "pi-image/verify-mcp-app-fail-closed.mjs"), "utf8");
    expect(canary).toContain('isUiToolCallableByApp(["model"])');

    const dockerfile = readFileSync(join(root, "Dockerfile.pi"), "utf8");
    expect(dockerfile).toContain("pi-image/verify-mcp-app-fail-closed.mjs");
    expect(dockerfile).toContain("/opt/odie-pi/verify-mcp-app-fail-closed.mjs");
  });
});
