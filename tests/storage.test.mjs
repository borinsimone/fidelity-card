import test from "node:test";
import assert from "node:assert/strict";
import { loadDemo } from "../src/demoStorage.mjs";
import { createDemo, STORAGE_KEY } from "../src/model.mjs";

for (const raw of [
  "{broken",
  '{"version":2}',
  '{"version":1,"customers":[]}',
]) {
  test(`invalid save is preserved for recovery: ${raw}`, () => {
    const result = loadDemo({
      getItem: (key) => {
        assert.equal(key, STORAGE_KEY);
        return raw;
      },
    });
    assert.equal(result.damaged, true);
    assert.equal(result.raw, raw);
    assert.equal(result.state.customers.length, 6);
  });
}
test("valid saved work is retained", () => {
  const state = createDemo();
  state.customers[0].name = "Cliente modificato";
  const loaded = loadDemo({ getItem: () => JSON.stringify(state) });
  assert.equal(loaded.damaged, false);
  assert.deepEqual(loaded.state, state);
});
test("unavailable or empty storage still permits a presentation", () => {
  for (const storage of [
    { getItem: () => null },
    {
      getItem: () => {
        throw new Error("denied");
      },
    },
  ]) {
    const result = loadDemo(storage);
    assert.equal(result.damaged, false);
    assert.equal(result.state.customers.length, 6);
  }
});
