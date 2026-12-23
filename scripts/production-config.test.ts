import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { parse } from "jsonc-parser";
import { validateConfig } from "./production-config.mjs";

test("every production wrangler config passes the prebuilt deploy's config validation", () => {
  const configs = readdirSync("packages").flatMap(pkg =>
    readdirSync(join("packages", pkg))
      .filter(file => /^wrangler\.odie-os-(native-)?production\.jsonc$/.test(file))
      .map(file => join("packages", pkg, file)));

  assert.ok(configs.length > 0);
  for (const path of configs) {
    assert.doesNotThrow(() => validateConfig(parse(readFileSync(path, "utf8")), path), path);
  }
});
