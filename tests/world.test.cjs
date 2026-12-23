const assert = require("node:assert/strict");
const { test } = require("node:test");
const { message, applyLocale } = require("../web/world.js");
test("missing and empty translations use English and Arabic sets document direction", () => {
  const root = {};
  assert.equal(message({}, "Home"), "Home");
  assert.equal(message({ Home: "" }, "Home"), "Home");
  applyLocale(root, "ar");
  assert.deepEqual(root, { dir: "rtl", lang: "ar" });
  applyLocale(root, "id");
  assert.equal(root.dir, "ltr");
});
