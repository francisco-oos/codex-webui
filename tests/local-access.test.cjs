const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const test = require("node:test");
const ts = require("typescript");

const filename = path.resolve(__dirname, "../lib/server/local-access.ts");
const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const loaded = new Module(filename, module);
loaded.filename = filename;
loaded._compile(output, filename);
const { validateLocalAccess, validatePilotPolicy } = loaded.exports;

const secret = "a".repeat(64);
const auth = "Basic " + Buffer.from("aleyon:" + secret).toString("base64");
const local = "http://127.0.0.1:3000/api/sessions";
const host = "127.0.0.1:3000";

test("correct local credentials", () => {
  assert.deepEqual(validateLocalAccess(local, host, auth, secret), { ok: true });
});
test("missing secret fails closed", () => {
  for (const value of [undefined, "", "weak", "z".repeat(64)]) {
    assert.equal(validateLocalAccess(local, host, auth, value).status, 503);
  }
});
test("missing or incorrect authentication is denied", () => {
  for (const header of [null, "Bearer token", auth.slice(0, -1), "Basic " + Buffer.from("aleyon:" + "b".repeat(64)).toString("base64")]) {
    assert.equal(validateLocalAccess(local, host, header, secret).status, 401);
  }
});
test("non-loopback URLs and crafted host headers are denied", () => {
  assert.equal(validateLocalAccess("http://example.com/api/sessions", host, auth, secret).status, 403);
  for (const h of [null, "example.com", "localhost@127.0.0.1", "127.0.0.1/evil", "127.0.0.1.evil.com"]) {
    assert.equal(validateLocalAccess(local, h, auth, secret).status, 403);
  }
});
test("pilot permits only restricted sandbox modes without escalation", () => {
  assert.equal(validatePilotPolicy("read-only", "never"), null);
  assert.equal(validatePilotPolicy("workspace-write", "never"), null);
  for (const approval of ["on-request", "on-failure", "untrusted", undefined]) {
    assert.notEqual(validatePilotPolicy("workspace-write", approval), null);
  }
  assert.notEqual(validatePilotPolicy("danger-full-access", "never"), null);
});
