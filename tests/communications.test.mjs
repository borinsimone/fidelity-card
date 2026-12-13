import test from "node:test";
import assert from "node:assert/strict";
import {
  createDemo,
  changeStamp,
  redeemReward,
  isValidState,
  upgradeState,
  updateCustomerProfile,
} from "../src/model.mjs";
import {
  recipientSummary,
  saveCampaign,
  saveTemplate,
  deleteTemplate,
  saveAutomation,
  simulateDay,
  profileFields,
  renderMessage,
  shopDate,
  validPhone,
} from "../src/communications.mjs";

const message = {
  title: "Novità",
  body: "Ciao {nome}, hai {timbri} timbri da {attivita}.",
  audience: "all",
  customerIds: [],
  scheduledAt: "",
};
function anniversaryFixture() {
  const state = createDemo();
  state.customers.forEach((c) => {
    c.whatsappOptIn = false;
  });
  const customer = state.customers[0];
  Object.assign(customer, {
    birthday: "1990-06-15",
    joined: "2020-06-15T12:00:00Z",
    whatsappOptIn: true,
    whatsappOptInAt: "2020-06-15T12:00:00Z",
    lastVisit: "2026-05-01T12:00:00Z",
  });
  return state;
}

test("audiences exclude invalid numbers and missing opt-in, including a manual subset", () => {
  const state = createDemo();
  assert.equal(recipientSummary(state.customers, "all").eligible.length, 4);
  const subset = recipientSummary(state.customers, "selected", [
    "sofia",
    "sofia",
    "anna",
    "davide",
  ]);
  assert.equal(subset.eligible.length, 1);
  assert.equal(subset.excluded.length, 2);
  assert.equal(
    recipientSummary(state.customers, "near").matches[0].id,
    "sofia",
  );
  assert.equal(
    recipientSummary(state.customers, "ready").eligible[0].id,
    "elena",
  );
  assert.throws(() =>
    saveCampaign(
      state,
      { ...message, audience: "selected", customerIds: ["anna"] },
      "simulated",
    ),
  );
});

test("manual simulations store personalized snapshots and do not claim delivery", () => {
  const state = createDemo();
  const next = saveCampaign(state, message, "simulated");
  assert.equal(next.communications.history.length, 4);
  assert.equal(state.communications.history.length, 0);
  const row = next.communications.history.find((h) => h.customerId === "sofia");
  assert.equal(row.status, "simulated");
  assert.equal(row.body, "Ciao Sofia, hai 7 timbri da La tua attività.");
  assert.equal(row.phone, state.customers[0].phone);
  next.customers[0].name = "Nome cambiato";
  next.settings.name = "Altro negozio";
  assert.equal(row.customerName, "Sofia Bianchi");
  assert.match(row.body, /Sofia/);
  assert.throws(() =>
    saveCampaign(state, { ...message, body: "Ciao {sconosciuta}" }, "draft"),
  );
  assert.equal(
    renderMessage("{mancanti}", state.customers[0], state.settings),
    "2",
  );
  assert.equal(isValidState(next), true);
});

test("template edits preserve identity and linked templates cannot be removed", () => {
  const state = createDemo();
  const next = saveTemplate(state, {
    id: "tpl-birthday",
    name: "Auguri aggiornati",
    body: "Auguri {nome}!",
  });
  assert.equal(
    next.communications.templates.length,
    state.communications.templates.length,
  );
  assert.equal(
    next.communications.templates.find((t) => t.id === "tpl-birthday").body,
    "Auguri {nome}!",
  );
  assert.throws(() => deleteTemplate(next, "tpl-birthday"));
  assert.throws(() =>
    saveAutomation(next, {
      name: "Evento",
      trigger: "birthday",
      templateId: "missing",
      enabled: true,
      time: "09:00",
      inactiveDays: 30,
    }),
  );
});

test("birthday and membership anniversary fire once per year, never on initial registration", () => {
  const state = anniversaryFixture();
  const first = simulateDay(state, "2026-06-15");
  assert.equal(first.communications.history.length, 2);
  assert.equal(
    simulateDay(first, "2026-06-15").communications.history.length,
    2,
  );
  assert.equal(
    simulateDay(first, "2027-06-15").communications.history.length,
    4,
  );
  const initial = anniversaryFixture();
  initial.customers[0].joined = "2026-06-15T12:00:00Z";
  assert.equal(
    simulateDay(initial, "2026-06-15").communications.history.length,
    1,
  );
});

test("February 29 birthdays and anniversaries fall on February 28 in non-leap years", () => {
  const state = anniversaryFixture();
  state.customers[0].birthday = "1996-02-29";
  state.customers[0].joined = "2020-02-29T12:00:00Z";
  assert.equal(
    simulateDay(state, "2027-02-28").communications.history.length,
    2,
  );
  assert.equal(
    simulateDay(state, "2028-02-28").communications.history.length,
    0,
  );
  assert.equal(
    simulateDay(state, "2028-02-29").communications.history.length,
    2,
  );
});

test("scheduled campaigns recheck current opt-in and execute only once", () => {
  const state = anniversaryFixture();
  state.communications.automations = [];
  const scheduled = saveCampaign(
    state,
    { ...message, scheduledAt: "2026-06-16T10:00" },
    "scheduled",
    "2026-06-15T12:00:00Z",
  );
  assert.equal(
    simulateDay(scheduled, "2026-06-15").communications.history.length,
    0,
  );
  scheduled.customers[0].whatsappOptIn = false;
  const stopped = simulateDay(scheduled, "2026-06-16");
  assert.equal(stopped.communications.history.length, 0);
  assert.equal(stopped.communications.campaigns[0].status, "simulated");
  scheduled.customers[0].whatsappOptIn = true;
  const done = simulateDay(scheduled, "2026-06-16");
  assert.equal(done.communications.history.length, 1);
  assert.equal(
    simulateDay(done, "2026-06-17").communications.history.length,
    1,
  );
  assert.throws(() =>
    saveCampaign(done, { ...done.communications.campaigns[0] }, "simulated"),
  );
  assert.throws(() =>
    saveCampaign(
      state,
      { ...message, scheduledAt: "2026-02-30T10:00" },
      "scheduled",
      "2026-01-01T12:00:00Z",
    ),
  );
});

test("near-reward events are deduplicated per collection and restart after redemption", () => {
  let state = anniversaryFixture();
  state.communications.automations = [];
  state = saveAutomation(state, {
    name: "Quasi al premio",
    trigger: "near",
    templateId: "tpl-near",
    enabled: true,
    time: "09:00",
    inactiveDays: 30,
  });
  state = simulateDay(state, "2026-06-15");
  assert.equal(state.communications.history.length, 1);
  assert.equal(
    simulateDay(state, "2026-06-16").communications.history.length,
    1,
  );
  state = changeStamp(changeStamp(state, "sofia", 1), "sofia", 1);
  state = redeemReward(state, "sofia");
  for (let i = 0; i < 7; i++) state = changeStamp(state, "sofia", 1);
  assert.equal(
    simulateDay(state, "2026-06-17").communications.history.length,
    2,
  );
});

test("inactivity is sent once until a new visit creates a new episode", () => {
  let state = anniversaryFixture();
  state.communications.automations = [];
  state = saveAutomation(state, {
    name: "Torna a trovarci",
    trigger: "inactive",
    templateId: "tpl-inactive",
    enabled: true,
    time: "10:00",
    inactiveDays: 30,
  });
  const first = simulateDay(state, "2026-06-15");
  assert.equal(first.communications.history.length, 1);
  assert.equal(
    simulateDay(first, "2026-07-15").communications.history.length,
    1,
  );
  first.customers[0].lastVisit = "2026-07-16T12:00:00Z";
  assert.equal(
    simulateDay(first, "2026-08-20").communications.history.length,
    2,
  );
});

test("profile validation rejects future or invalid birthdays and opt-in without a number", () => {
  assert.throws(() => profileFields({ phone: "", whatsappOptIn: true }));
  assert.throws(() => profileFields({ birthday: "2000-02-30" }));
  assert.throws(() => profileFields({ birthday: "2999-01-01" }));
  assert.throws(() => profileFields({ phone: "abc123" }));
  const state = createDemo();
  const next = updateCustomerProfile(state, "sofia", {
    phone: "+39 000 000 0001",
    birthday: "1990-03-10",
    joinedDay: "2020-01-01",
    whatsappOptIn: false,
  });
  assert.equal(next.customers[0].phone, "+390000000001");
  assert.equal(next.customers[0].whatsappOptIn, false);
  assert.equal(next.customers[0].whatsappOptInAt, "");
  assert.equal(shopDate(next.customers[0].joined).slice(0, 10), "2020-01-01");
});

test("legacy saves are upgraded without erasing cards or assuming messaging consent", () => {
  const legacy = createDemo();
  delete legacy.demoContactsVersion;
  delete legacy.communications;
  for (const c of legacy.customers)
    for (const field of [
      "phone",
      "birthday",
      "whatsappOptIn",
      "whatsappOptInAt",
      "lastVisit",
      "collectionId",
    ])
      delete c[field];
  assert.equal(isValidState(legacy), true);
  const upgraded = upgradeState(legacy);
  assert.equal(upgraded.customers[0].stamps, 7);
  assert.ok(upgraded.customers.every((c) => validPhone(c.phone)));
  assert.equal(upgraded.communications.templates.length, 7);
  assert.equal(recipientSummary(upgraded.customers, "all").eligible.length, 0);
  assert.equal(isValidState(upgraded), true);
  upgraded.communications.history = [{ id: "bad" }];
  assert.equal(isValidState(upgraded), false);
});

test("phone backfill preserves existing numbers and never invents numbers for custom clients", () => {
  const saved = createDemo();
  delete saved.demoContactsVersion;
  saved.customers[0].phone = "+390000001234";
  saved.customers[1].phone = "";
  const custom = {
    ...saved.customers[2],
    id: "custom-client",
    email: "custom@example.com",
    phone: "",
    whatsappOptIn: false,
  };
  saved.customers.push(custom);
  const updated = upgradeState(saved);
  assert.equal(updated.customers[0].phone, "+390000001234");
  assert.equal(updated.customers[1].phone, "+390000000002");
  assert.equal(
    updated.customers.find((c) => c.id === "custom-client").phone,
    "",
  );
  assert.equal(
    updated.customers[0].whatsappOptIn,
    saved.customers[0].whatsappOptIn,
  );
  const cleared = updateCustomerProfile(updated, "luca", {
    phone: "",
    whatsappOptIn: false,
  });
  assert.equal(upgradeState(cleared).customers[1].phone, "");
});

test("customer profile migration preserves habits and rejects corrupt or oversized notes", () => {
  const state = createDemo();
  delete state.customers[0].usualPurchases;
  delete state.customers[0].preferences;
  delete state.customers[0].notes;
  const upgraded = upgradeState(state);
  assert.equal(upgraded.customers[0].notes, "");
  assert.equal(upgraded.customers[0].stamps, state.customers[0].stamps);
  const updated = updateCustomerProfile(upgraded, "sofia", {
    usualPurchases: " Prodotto A ",
    notes: "Contattare per disponibilità",
  });
  assert.equal(updated.customers[0].usualPurchases, "Prodotto A");
  assert.equal(
    upgradeState(updated).customers[0].notes,
    "Contattare per disponibilità",
  );
  assert.throws(() =>
    updateCustomerProfile(updated, "sofia", { notes: "a".repeat(2001) }),
  );
  const corrupt = structuredClone(updated);
  corrupt.customers[0].preferences = {};
  assert.equal(isValidState(corrupt), false);
});
