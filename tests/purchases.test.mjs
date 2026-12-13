import test from "node:test";
import assert from "node:assert/strict";
import {
  createDemo,
  registerPurchase,
  upgradeState,
  isValidState,
  redeemReward,
} from "../src/model.mjs";
const emptyDemo = () => ({ ...createDemo(), purchases: [] });
const draft = (extra = {}) => ({
  stamps: 1,
  items: [
    { name: "Prodotto A", sku: "A-01", quantity: 2, unitPriceCents: 1290 },
  ],
  ...extra,
});
test("purchase and stamps are atomic, immutable and totals use cents", () => {
  const state = emptyDemo();
  const next = registerPurchase(state, "sofia", draft());
  assert.equal(state.customers[0].stamps, 7);
  assert.equal(state.purchases.length, 0);
  assert.equal(next.customers[0].stamps, 8);
  assert.equal(next.purchases[0].totalCents, 2580);
  assert.equal(next.purchases[0].customerId, "sofia");
  assert.equal(next.purchases[0].items[0].sku, "A-01");
  assert.equal(isValidState(next), true);
  assert.throws(() => registerPurchase(state, "sofia", draft({ stamps: 3 })));
  assert.throws(() =>
    registerPurchase(
      state,
      "sofia",
      draft({ items: [{ name: "", quantity: 1, unitPriceCents: 0 }] }),
    ),
  );
  assert.throws(() =>
    registerPurchase(
      state,
      "sofia",
      draft({ items: [{ name: "A", quantity: 1.5, unitPriceCents: 0 }] }),
    ),
  );
  assert.throws(() =>
    registerPurchase(
      state,
      "sofia",
      draft({ items: [{ name: "A", quantity: 1, unitPriceCents: -1 }] }),
    ),
  );
});
test("full cards allow purchases without stamps and history survives redemption", () => {
  const state = emptyDemo();
  const next = registerPurchase(
    state,
    "elena",
    draft({
      stamps: 0,
      items: [{ name: "Servizio B", quantity: 1, unitPriceCents: null }],
    }),
  );
  assert.equal(next.purchases[0].totalCents, null);
  assert.equal(next.customers.find((c) => c.id === "elena").stamps, 9);
  const redeemed = redeemReward(next, "elena");
  assert.equal(redeemed.purchases.length, 1);
  assert.notEqual(
    redeemed.purchases[0].collectionId,
    redeemed.customers.find((c) => c.id === "elena").collectionId,
  );
});
test("external sale references reject duplicate imports and invalid dates", () => {
  const state = emptyDemo();
  const external = draft({
    source: { system: "test-pos", externalId: "sale-100" },
  });
  const next = registerPurchase(state, "sofia", external);
  assert.throws(() => registerPurchase(next, "sofia", external), /già/);
  assert.throws(() =>
    registerPurchase(
      state,
      "sofia",
      draft({ source: { system: "test-pos", externalId: "" } }),
    ),
  );
  assert.throws(() =>
    registerPurchase(state, "sofia", draft({ day: "2099-12-01" })),
  );
  assert.throws(() =>
    registerPurchase(state, "sofia", draft({ day: "2000-01-01" })),
  );
});
test("legacy migration keeps cards and notes; corrupted purchase data is rejected", () => {
  const legacy = createDemo();
  legacy.customers[0].notes = "Nota esistente";
  delete legacy.purchases;
  const upgraded = upgradeState(legacy);
  assert.deepEqual(upgraded.purchases, []);
  assert.equal(upgraded.customers[0].notes, "Nota esistente");
  const next = registerPurchase(upgraded, "sofia", draft());
  const saved = JSON.parse(JSON.stringify(next));
  assert.equal(isValidState(saved), true);
  assert.deepEqual(upgradeState(saved).purchases, next.purchases);
  saved.purchases[0].totalCents = 1;
  assert.equal(isValidState(saved), false);
});

test("demo sales fill existing sample clients once without changing balances, custom data or recorded sales", () => {
  const state = createDemo();
  assert.equal(state.purchases.length, 18);
  assert.equal(isValidState(state), true);
  state.customers.forEach((c) => {
    const sales = state.purchases.filter((p) => p.customerId === c.id);
    assert.equal(sales.length, 3);
    assert.equal(
      sales.reduce((sum, p) => sum + p.stampsAwarded, 0),
      c.stamps,
    );
    assert.ok(
      sales.every(
        (p) =>
          p.occurredAt >= c.joined && Date.parse(p.occurredAt) <= Date.now(),
      ),
    );
  });
  const saved = emptyDemo();
  delete saved.demoPurchasesVersion;
  saved.customers[0].notes = "Nota del negozio";
  saved.customers[0].stamps = 8;
  saved.customers.push({
    ...saved.customers[0],
    id: "custom",
    email: "custom@example.com",
  });
  const recorded = registerPurchase(saved, "luca", draft()).purchases[0];
  saved.purchases = [recorded];
  const migrated = upgradeState(saved);
  assert.deepEqual(migrated.customers, saved.customers);
  assert.deepEqual(migrated.purchases[0], recorded);
  assert.equal(
    migrated.purchases.filter((p) => p.customerId === "luca").length,
    1,
  );
  assert.equal(
    migrated.purchases.filter((p) => p.customerId === "custom").length,
    0,
  );
  assert.deepEqual(upgradeState(migrated), migrated);
  assert.equal(isValidState(migrated), true);
});
