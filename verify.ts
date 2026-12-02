import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { entry } from "./line.ts";

const mainPath = fileURLToPath(new URL("./main.ts", import.meta.url));

function runMain(cwd?: string) {
  const result = spawnSync(process.execPath, [mainPath], { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, `node main.ts failed: ${result.stderr}`);
}

runMain();
const firstHash = createHash("sha256").update(readFileSync("/output/entry.txt")).digest("hex");
runMain();
const secondHash = createHash("sha256").update(readFileSync("/output/entry.txt")).digest("hex");
assert.equal(secondHash, firstHash, "running main.ts twice must produce identical output");

runMain("/");

const bytes = readFileSync("/output/entry.txt");
const content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
const characterCount = [...content].length;

assert.ok(characterCount >= 1 && characterCount <= 199, "entry must contain 1–199 Unicode code points");
assert.ok(!/[\r\n]/.test(content), "entry must be a single line");
assert.ok(content.trim().length > 0, "entry must not be only whitespace");
assert.ok(!content.endsWith("\n") && !content.endsWith("\r"), "entry must not have a trailing newline");
assert.equal(content, entry, "written entry must exactly match the entry constant");

console.log(`SHA-256: ${secondHash}`);
console.log(`PASS (${characterCount} characters)`);
