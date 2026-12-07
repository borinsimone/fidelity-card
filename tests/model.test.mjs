import test from "node:test";
import assert from "node:assert/strict";
import {
  createDemo,
  changeStamp,
  redeemReward,
  addCustomer,
  updateSettings,
  isValidState,
} from "../src/model.mjs";

test("a prize can be redeemed only when complete and cannot be redeemed twice", () => {
  const initial = createDemo();
  assert.throws(() => redeemReward(initial, "sofia"));
  const redeemed = redeemReward(initial, "elena");
  assert.equal(redeemed.customers.find((c) => c.id === "elena").stamps, 0);
  assert.throws(() => redeemReward(redeemed, "elena"));
  assert.equal(initial.customers.find((c) => c.id === "elena").stamps, 9);
  assert.equal(redeemed.movements[0].type, "reward");
});

test("corrections require a reason and stamp bounds cannot be exceeded", () => {
  const s = createDemo();
  assert.throws(() => changeStamp(s, "sofia", -1));
  assert.throws(() => changeStamp(s, "elena", 1));
  assert.throws(() => changeStamp(s, "davide", -1, "Errore"));
  const next = changeStamp(s, "sofia", -1, "Timbro duplicato");
  assert.equal(next.customers.find((c) => c.id === "sofia").stamps, 6);
  assert.equal(next.movements[0].reason, "Timbro duplicato");
});

test("reward changes preserve active collections and apply after redemption", () => {
  const s = createDemo();
  const changed = updateSettings(s, {
    ...s.settings,
    reward: "Uno sconto speciale",
    target: 5,
  });
  assert.equal(changed.customers.find((c) => c.id === "sofia").target, 9);
  assert.equal(
    changed.customers.find((c) => c.id === "sofia").reward,
    s.settings.reward,
  );
  assert.equal(changed.customers.find((c) => c.id === "davide").target, 5);
  const redeemed = redeemReward(changed, "elena");
  assert.equal(redeemed.customers.find((c) => c.id === "elena").target, 5);
  assert.equal(
    redeemed.customers.find((c) => c.id === "elena").reward,
    "Uno sconto speciale",
  );
});

test("customer emails are normalized and duplicates are rejected", () => {
  const s = createDemo();
  assert.throws(() => addCustomer(s, "Sofia", " SOFIA@EXAMPLE.COM "));
  assert.throws(() => addCustomer(s, "Nome", "email-non-valida"));
  const next = addCustomer(s, "  Nuovo   Cliente  ", " NEW@EXAMPLE.COM ");
  assert.equal(next.customers[0].email, "new@example.com");
  assert.equal(next.customers[0].name, "Nuovo Cliente");
  assert.equal(next.customers[0].stamps, 0);
});

test("invalid saved data is rejected instead of crashing the app", () => {
  assert.equal(isValidState(createDemo()), true);
  assert.equal(isValidState({ version: 1 }), false);
  const s = createDemo();
  s.customers[0].stamps = -2;
  assert.equal(isValidState(s), false);
});
