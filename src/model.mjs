import { demoPurchases } from "./demoPurchases.mjs";
import { brand } from "./brand.mjs";
import {
  createCommunications,
  isValidCommunications,
  profileFields,
  validDay,
  validPhone,
  shopDate,
} from "./communications.mjs";

/** @typedef {{id:string,name:string,email:string,stamps:number,target:number,reward:string,joined:string,phone:string,birthday:string,whatsappOptIn:boolean,whatsappOptInAt:string,lastVisit:string,collectionId:string,usualPurchases:string,preferences:string,notes:string}} Customer */
/** @typedef {{id:string,customer:string,type:string,label:string,at:string,reason:string}} Movement */
/** @typedef {{name:string,initials:string,accent:string,style:string,reward:string,target:number}} Settings */
/** @typedef {{id:string,customerId:string,occurredAt:string,items:{name:string,sku:string,productId:string,quantity:number,unitPriceCents:number|null}[],totalCents:number|null,stampsAwarded:number,collectionId:string,note:string,source:{system:string,externalId:string}}} Purchase */
/** @typedef {{version:1,purchases:Purchase[],demoContactsVersion?:number,demoPurchasesVersion?:number,settings:Settings,customers:Customer[],movements:Movement[],communications:import('./communications.mjs').Communications}} State */

export const STORAGE_KEY = "fidelity-demo-v2";
export const accents = ["#d3ed9c", "#aac9ff", "#e7b6f3", "#ffc49e"];
const uid = () => globalThis.crypto.randomUUID();
const now = () => new Date().toISOString();
/** @type {Record<string,string>} */
const demoPhoneNumbers = {
  sofia: "+390000000001",
  luca: "+390000000002",
  elena: "+390000000003",
  marco: "+390000000004",
  anna: "+390000000005",
  davide: "+390000000006",
};
function originalDemoPhone(customer) {
  return Object.hasOwn(demoPhoneNumbers, customer.id) &&
    customer.email === `${customer.id}@example.com`
    ? demoPhoneNumbers[customer.id]
    : "";
}

/** @returns {State} */
export function createDemo() {
  const settings = {
    name: brand.name,
    initials: brand.initials,
    accent: accents[0],
    style: "dark",
    reward: brand.reward,
    target: brand.target,
  };
  const rows = [
    ["sofia", "Sofia Bianchi", "sofia@example.com", 7],
    ["luca", "Luca Rossi", "luca@example.com", 4],
    ["elena", "Elena Costa", "elena@example.com", 9],
    ["marco", "Marco Ferrari", "marco@example.com", 2],
    ["anna", "Anna Moretti", "anna@example.com", 6],
    ["davide", "Davide Ricci", "davide@example.com", 0],
  ];
  const customers = rows.map(([id, name, email, stamps], i) => ({
    id: String(id),
    name: String(name),
    email: String(email),
    stamps: Number(stamps),
    target: settings.target,
    reward: settings.reward,
    joined:
      i === 1
        ? new Date(
            new Date().setFullYear(new Date().getFullYear() - 1),
          ).toISOString()
        : new Date(Date.now() - (90 + i * 7) * 86400000).toISOString(),
    phone: demoPhoneNumbers[String(id)],
    birthday:
      i === 0
        ? `1996-${shopDate().slice(5, 10)}`
        : ["", "1994-06-15", "1990-03-22", "1988-09-10", "1998-11-18", ""][i],
    whatsappOptIn: i < 4,
    whatsappOptInAt: i < 4 ? now() : "",
    lastVisit: new Date(
      Date.now() - (i === 3 ? 45 : i + 1) * 86400000,
    ).toISOString(),
    collectionId: `demo-cycle-${id}`,
    usualPurchases: "",
    preferences: "",
    notes: "",
  }));
  return {
    version: 1,
    demoContactsVersion: 1,
    demoPurchasesVersion: 1,
    settings,
    customers,
    purchases: demoPurchases(customers),
    communications: createCommunications(),
    movements: [
      {
        id: "seed-1",
        customer: "Elena Costa",
        type: "stamp",
        label: "Timbro aggiunto · premio disponibile",
        at: now(),
        reason: "",
      },
      {
        id: "seed-2",
        customer: "Sofia Bianchi",
        type: "stamp",
        label: "Timbro aggiunto",
        at: new Date(Date.now() - 1800000).toISOString(),
        reason: "",
      },
      {
        id: "seed-3",
        customer: "Davide Ricci",
        type: "customer",
        label: "Carta attivata",
        at: new Date(Date.now() - 3600000).toISOString(),
        reason: "",
      },
    ],
  };
}

/** @param {State} state @param {string} customer @param {string} type @param {string} label @param {string} [reason] */
function record(state, customer, type, label, reason = "") {
  state.movements.unshift({
    id: uid(),
    customer,
    type,
    label,
    at: now(),
    reason,
  });
  return state;
}

/** @param {State} state @param {string} id @param {number} delta @param {string} [reason] @returns {State} */
export function changeStamp(state, id, delta, reason = "") {
  if (delta !== 1 && delta !== -1) throw new Error("Operazione non valida.");
  const next = structuredClone(state);
  const customer = next.customers.find((c) => c.id === id);
  if (!customer) throw new Error("Carta non trovata.");
  if (delta < 0 && !reason.trim())
    throw new Error("Indica il motivo della correzione.");
  if (customer.stamps + delta < 0)
    throw new Error("Non ci sono timbri da rimuovere.");
  if (customer.stamps + delta > customer.target)
    throw new Error("Riscatta il premio prima di aggiungere altri timbri.");
  customer.stamps += delta;
  if (delta > 0) customer.lastVisit = now();
  return record(
    next,
    customer.name,
    delta > 0 ? "stamp" : "correction",
    delta > 0 ? "Timbro aggiunto" : "Timbro rimosso",
    reason.trim(),
  );
}

/** @param {State} state @param {string} id @returns {State} */
export function redeemReward(state, id) {
  const next = structuredClone(state);
  const customer = next.customers.find((c) => c.id === id);
  if (!customer || customer.stamps < customer.target)
    throw new Error("La raccolta non è ancora completa.");
  const reward = customer.reward;
  customer.stamps = 0;
  customer.collectionId = uid();
  customer.lastVisit = now();
  customer.target = next.settings.target;
  customer.reward = next.settings.reward;
  return record(next, customer.name, "reward", `Premio riscattato: ${reward}`);
}

/** @param {State} state @param {string} name @param {string} email @returns {State} */
export function addCustomer(state, name, email, fields = {}) {
  const cleanName = name.trim().replace(/\s+/g, " ");
  const cleanEmail = email.trim().toLowerCase();
  if (cleanName.length < 2 || cleanName.length > 70)
    throw new Error("Inserisci un nome tra 2 e 70 caratteri.");
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))
    throw new Error("Controlla l’indirizzo email.");
  if (
    cleanEmail &&
    state.customers.some((c) => c.email.toLowerCase() === cleanEmail)
  )
    throw new Error(
      "Questa email ha già una carta. Cerca il cliente nella lista.",
    );
  const next = structuredClone(state);
  next.customers.unshift({
    id: uid(),
    name: cleanName,
    email: cleanEmail,
    stamps: 0,
    target: state.settings.target,
    reward: state.settings.reward,
    joined: now(),
    ...profileFields(fields),
    lastVisit: "",
    collectionId: uid(),
  });
  return record(next, cleanName, "customer", "Carta attivata");
}

/** @param {State} state @param {string} customerId @returns {State} */
export function updateCustomerProfile(state, customerId, fields) {
  const next = structuredClone(state);
  const customer = next.customers.find((c) => c.id === customerId);
  if (!customer) throw new Error("Cliente non trovato.");
  Object.assign(customer, profileFields(fields, customer));
  return record(
    next,
    customer.name,
    "settings",
    "Dati e preferenze del cliente aggiornati",
  );
}

/** Preserve saved cards while upgrading older demo data. @param {State} state @returns {State} */
export function upgradeState(state) {
  const upgraded = {
    ...state,
    demoContactsVersion: 1,
    purchases: state.purchases ?? [],
    demoPurchasesVersion: 1,
    communications: state.communications || createCommunications(),
    customers: state.customers.map((c) => ({
      ...c,
      phone:
        c.phone ||
        (state.demoContactsVersion === 1 ? "" : originalDemoPhone(c)),
      birthday: c.birthday || "",
      usualPurchases: c.usualPurchases ?? "",
      preferences: c.preferences ?? "",
      notes: c.notes ?? "",
      whatsappOptIn: c.whatsappOptIn === true,
      whatsappOptInAt: c.whatsappOptInAt || "",
      lastVisit: c.lastVisit || "",
      collectionId: c.collectionId || `legacy-${c.id}-${c.joined}`,
    })),
  };
  if (state.demoPurchasesVersion !== 1) {
    const eligible = upgraded.customers.filter(
      (c) => !upgraded.purchases.some((p) => p.customerId === c.id),
    );
    upgraded.purchases = [...upgraded.purchases, ...demoPurchases(eligible)];
  }
  return upgraded;
}

/** @param {State} state @param {Settings} settings @returns {State} */
export function updateSettings(state, settings) {
  if (!settings.name.trim() || settings.name.trim().length > 32)
    throw new Error("Inserisci il nome dell’attività (massimo 32 caratteri).");
  if (!settings.reward.trim() || settings.reward.trim().length > 60)
    throw new Error("Descrivi il premio (massimo 60 caratteri).");
  if (
    !Number.isInteger(settings.target) ||
    settings.target < 3 ||
    settings.target > 12
  )
    throw new Error("Scegli da 3 a 12 timbri.");
  if (
    !accents.includes(settings.accent) ||
    !["dark", "light"].includes(settings.style)
  )
    throw new Error("Stile della carta non valido.");
  const next = structuredClone(state);
  const changedReward =
    state.settings.reward !== settings.reward.trim() ||
    state.settings.target !== settings.target;
  next.settings = {
    ...settings,
    name: settings.name.trim(),
    initials: settings.initials.trim().slice(0, 2).toUpperCase() || "A",
    reward: settings.reward.trim(),
  };
  // An active collection retains the terms under which it was started.
  if (changedReward)
    next.customers.forEach((c) => {
      if (c.stamps === 0) {
        c.reward = next.settings.reward;
        c.target = next.settings.target;
      }
    });
  return record(
    next,
    next.settings.name,
    "settings",
    changedReward
      ? "Premio aggiornato per le nuove raccolte"
      : "Aspetto della carta aggiornato",
  );
}

/** Validate untrusted local storage before using it. @param {unknown} value @returns {value is State} */
export function isValidState(value) {
  if (!value || typeof value !== "object") return false;
  const s = /** @type {State} */ (value);
  const text = (v) => typeof v === "string";
  const date = (v) => text(v) && Number.isFinite(Date.parse(v));
  const target = (v) => Number.isInteger(v) && v >= 3 && v <= 12;
  return (
    s.version === 1 &&
    !!s.settings &&
    text(s.settings.name) &&
    text(s.settings.initials) &&
    text(s.settings.reward) &&
    target(s.settings.target) &&
    accents.includes(s.settings.accent) &&
    ["dark", "light"].includes(s.settings.style) &&
    Array.isArray(s.customers) &&
    s.customers.length > 0 &&
    s.customers.every(
      (c) =>
        c &&
        text(c.id) &&
        text(c.name) &&
        text(c.email) &&
        text(c.reward) &&
        target(c.target) &&
        Number.isInteger(c.stamps) &&
        c.stamps >= 0 &&
        c.stamps <= c.target &&
        date(c.joined) &&
        (c.phone === undefined || c.phone === "" || validPhone(c.phone)) &&
        (c.birthday === undefined ||
          c.birthday === "" ||
          validDay(c.birthday)) &&
        (c.whatsappOptIn === undefined ||
          typeof c.whatsappOptIn === "boolean") &&
        (c.whatsappOptInAt === undefined ||
          c.whatsappOptInAt === "" ||
          date(c.whatsappOptInAt)) &&
        (c.lastVisit === undefined ||
          c.lastVisit === "" ||
          date(c.lastVisit)) &&
        (c.collectionId === undefined || text(c.collectionId)) &&
        [
          ["usualPurchases", 1000],
          ["preferences", 1000],
          ["notes", 2000],
        ].every(
          ([key, limit]) =>
            c[key] === undefined || (text(c[key]) && c[key].length <= limit),
        ),
    ) &&
    new Set(s.customers.map((c) => c.id)).size === s.customers.length &&
    (s.purchases === undefined || validPurchases(s.purchases, s.customers)) &&
    Array.isArray(s.movements) &&
    s.movements.every(
      (m) =>
        m &&
        text(m.id) &&
        text(m.customer) &&
        text(m.type) &&
        text(m.label) &&
        text(m.reason) &&
        date(m.at),
    ) &&
    (s.communications === undefined || isValidCommunications(s.communications))
  );
}

// Purchases have stable customer/product references and an external source key.
// A future connector can call the same atomic operation without duplicating a sale.
export function registerPurchase(state, customerId, draft) {
  const customer = state.customers.find((c) => c.id === customerId);
  if (!customer) throw new Error("Cliente non trovato.");
  const source = draft.source ?? { system: "manual", externalId: "" };
  if (
    typeof source.system !== "string" ||
    !source.system.trim() ||
    source.system.length > 100 ||
    typeof source.externalId !== "string" ||
    source.externalId.length > 200 ||
    (source.system !== "manual" && !source.externalId.trim())
  )
    throw new Error("Riferimento acquisto non valido.");
  if (
    source.externalId &&
    (state.purchases ?? []).some(
      (p) =>
        p.source.system === source.system &&
        p.source.externalId === source.externalId,
    )
  )
    throw new Error("Questo acquisto è già stato registrato.");
  const day = draft.day ?? shopDate().slice(0, 10);
  if (
    !validDay(day) ||
    day < shopDate(customer.joined).slice(0, 10) ||
    day > shopDate().slice(0, 10)
  )
    throw new Error("Scegli una data compresa tra iscrizione e oggi.");
  const stamps = draft.stamps;
  if (!Number.isInteger(stamps) || stamps < 0 || stamps > 12)
    throw new Error("Numero di timbri non valido.");
  if (customer.stamps + stamps > customer.target)
    throw new Error(
      "I timbri superano la raccolta: riscatta il premio oppure riduci i timbri.",
    );
  if (
    !Array.isArray(draft.items) ||
    !draft.items.length ||
    draft.items.length > 50
  )
    throw new Error("Inserisci da 1 a 50 prodotti o servizi.");
  const items = draft.items.map((item) => {
    if (
      typeof item.name !== "string" ||
      !item.name.trim() ||
      item.name.trim().length > 160 ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 999 ||
      (item.unitPriceCents !== null &&
        (!Number.isSafeInteger(item.unitPriceCents) ||
          item.unitPriceCents < 0 ||
          item.unitPriceCents > 100000000)) ||
      typeof (item.sku ?? "") !== "string" ||
      (item.sku ?? "").length > 100 ||
      typeof (item.productId ?? "") !== "string" ||
      (item.productId ?? "").length > 200
    )
      throw new Error("Controlla prodotto, quantità e prezzo delle righe.");
    return {
      name: item.name.trim(),
      sku: (item.sku ?? "").trim(),
      productId: (item.productId ?? "").trim(),
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
    };
  });
  if (
    typeof (draft.note ?? "") !== "string" ||
    (draft.note ?? "").length > 1000
  )
    throw new Error("La nota può contenere al massimo 1000 caratteri.");
  const next = structuredClone(state);
  const target = next.customers.find((c) => c.id === customerId);
  const occurredAt = `${day}T12:00:00.000Z`;
  const purchase = {
    id: uid(),
    customerId,
    occurredAt,
    items,
    totalCents: items.every((i) => i.unitPriceCents !== null)
      ? items.reduce((sum, i) => sum + i.quantity * i.unitPriceCents, 0)
      : null,
    stampsAwarded: stamps,
    collectionId: customer.collectionId,
    note: (draft.note ?? "").trim(),
    source: { ...source },
  };
  next.purchases = [purchase, ...(next.purchases ?? [])];
  target.stamps += stamps;
  if (!target.lastVisit || occurredAt > target.lastVisit)
    target.lastVisit = occurredAt;
  return record(
    next,
    target.name,
    "purchase",
    `Acquisto registrato · ${stamps} timbri`,
    items.map((i) => `${i.quantity} × ${i.name}`).join(", "),
  );
}

function validPurchases(purchases, customers) {
  if (!Array.isArray(purchases)) return false;
  const ids = new Set();
  const externalKeys = new Set();
  return purchases.every((p) => {
    if (
      !p ||
      typeof p.id !== "string" ||
      !p.id ||
      ids.has(p.id) ||
      !customers.some((c) => c.id === p.customerId) ||
      typeof p.occurredAt !== "string" ||
      !Number.isFinite(Date.parse(p.occurredAt)) ||
      typeof p.collectionId !== "string" ||
      typeof p.note !== "string" ||
      p.note.length > 1000 ||
      !Number.isInteger(p.stampsAwarded) ||
      p.stampsAwarded < 0 ||
      p.stampsAwarded > 12 ||
      !p.source ||
      typeof p.source.system !== "string" ||
      !p.source.system.trim() ||
      p.source.system.length > 100 ||
      typeof p.source.externalId !== "string" ||
      p.source.externalId.length > 200 ||
      (p.source.system !== "manual" && !p.source.externalId.trim()) ||
      !Array.isArray(p.items) ||
      !p.items.length ||
      p.items.length > 50 ||
      !p.items.every(
        (i) =>
          i &&
          typeof i.name === "string" &&
          i.name.trim() &&
          i.name.length <= 160 &&
          typeof i.sku === "string" &&
          i.sku.length <= 100 &&
          typeof i.productId === "string" &&
          i.productId.length <= 200 &&
          Number.isInteger(i.quantity) &&
          i.quantity >= 1 &&
          i.quantity <= 999 &&
          (i.unitPriceCents === null ||
            (Number.isSafeInteger(i.unitPriceCents) &&
              i.unitPriceCents >= 0 &&
              i.unitPriceCents <= 100000000)),
      )
    )
      return false;
    const total = p.items.every((i) => i.unitPriceCents !== null)
      ? p.items.reduce((sum, i) => sum + i.quantity * i.unitPriceCents, 0)
      : null;
    if (p.totalCents !== total) return false;
    const key = JSON.stringify([p.source.system, p.source.externalId]);
    if (p.source.externalId && externalKeys.has(key)) return false;
    ids.add(p.id);
    externalKeys.add(key);
    return true;
  });
}
