const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const test = require("node:test");
const ts = require("typescript");

const filename = path.resolve(__dirname, "../lib/i18n/messages.ts");
const compiled = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const loaded = new Module(filename, module);
loaded.filename = filename;
loaded._compile(compiled, filename);
const { messages } = loaded.exports;

test("Spanish and Chinese catalogs have the same complete keys as English", () => {
  const expected = Object.keys(messages.en).sort();
  for (const locale of ["es", "zh-CN"]) {
    assert.deepEqual(Object.keys(messages[locale]).sort(), expected);
    for (const key of expected) {
      assert.ok(typeof messages[locale][key] === "string" && messages[locale][key].trim());
    }
  }
});
test("conversation roles use distinct human-readable Spanish labels", () => {
  const roles = ["user", "agent", "progress", "response", "output"];
  const labels = roles.map(role => messages.es["conversation." + role]);
  assert.equal(new Set(labels).size, roles.length);
  assert.equal(labels[0], "Tú · Instrucción");
});
