/** @typedef {import('./model.mjs').State} State */
/** @typedef {import('./model.mjs').Customer} Customer */
/** @typedef {{id:string,name:string,body:string}} MessageTemplate */
/** @typedef {{id:string,name:string,trigger:string,templateId:string,enabled:boolean,time:string,inactiveDays:number}} Automation */
/** @typedef {{id:string,title:string,body:string,audience:string,customerIds:string[],status:string,scheduledAt:string,createdAt:string}} Campaign */
/** @typedef {{id:string,key:string,source:string,sourceId:string,title:string,customerId:string,customerName:string,phone:string,body:string,consentAt:string,at:string,status:'simulated'}} Delivery */
/** @typedef {{templates:MessageTemplate[],automations:Automation[],campaigns:Campaign[],history:Delivery[]}} Communications */

/** @type {Record<string,string>} */
export const triggers = {
  birthday: "Compleanno",
  anniversary: "Anniversario iscrizione",
  welcome: "Iscrizione",
  reward: "Premio disponibile",
  near: "Vicino al premio",
  inactive: "Cliente inattivo",
};
/** @type {Record<string,string>} */
export const audiences = {
  all: "Tutti i clienti",
  ready: "Premio disponibile",
  near: "Mancano 1–2 timbri",
  inactive: "Inattivi da almeno 30 giorni",
  birthday: "Compleanno questo mese",
  selected: "Selezione manuale",
};
export const variables = ["nome", "attivita", "premio", "timbri", "mancanti"];

/** Calendar values use the shop's time zone, independent of the device. */
export function shopDate(value = new Date().toISOString()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Rome",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(value));
  const get = (key) => parts.find((p) => p.type === key)?.value;
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}
export const today = () => shopDate().slice(0, 10);
export function validDay(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(`${value}T12:00:00Z`)) &&
    new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value
  );
}
const validTime = (value) =>
  typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const id = () => globalThis.crypto.randomUUID();
const dateOnly = (value) => shopDate(value).slice(0, 10);
const dayDistance = (a, b) =>
  Math.floor(
    (Date.parse(`${a}T12:00:00Z`) - Date.parse(`${b}T12:00:00Z`)) / 86400000,
  );
const normalizePhone = (value) =>
  String(value || "")
    .trim()
    .replace(/[\s().-]/g, "");
export const validPhone = (value) =>
  typeof value === "string" && /^\+[1-9]\d{7,14}$/.test(value);

/** Validate editable contact fields. No opt-in is inferred from card activation. */
export function profileFields(
  fields = {},
  existing = {},
  now = new Date().toISOString(),
) {
  const phone = normalizePhone(fields.phone ?? existing.phone);
  const birthday = String(fields.birthday ?? existing.birthday ?? "");
  const joinedDay = String(
    fields.joinedDay ??
      (existing.joined ? dateOnly(existing.joined) : dateOnly(now)),
  );
  const whatsappOptIn = fields.whatsappOptIn ?? existing.whatsappOptIn ?? false;
  if (phone && !validPhone(phone))
    throw new Error(
      "Inserisci il numero con prefisso internazionale, ad esempio +39 seguito dal numero.",
    );
  if (typeof whatsappOptIn !== "boolean")
    throw new Error("Preferenza WhatsApp non valida.");
  if (whatsappOptIn && !phone)
    throw new Error(
      "Inserisci il numero prima di abilitare le comunicazioni WhatsApp.",
    );
  if (
    birthday &&
    (!validDay(birthday) || birthday > dateOnly(now) || birthday < "1900-01-01")
  )
    throw new Error("Data di nascita non valida.");
  if (
    !validDay(joinedDay) ||
    joinedDay > dateOnly(now) ||
    joinedDay < "1900-01-01"
  )
    throw new Error("Data di iscrizione non valida.");
  const details = {};
  for (const [key, limit] of [
    ["usualPurchases", 1000],
    ["preferences", 1000],
    ["notes", 2000],
  ]) {
    const value = fields[key] ?? existing[key] ?? "";
    if (typeof value !== "string" || value.trim().length > limit)
      throw new Error(
        `Testo della scheda cliente non valido (massimo ${limit} caratteri).`,
      );
    details[key] = value.trim();
  }
  return {
    ...details,
    phone,
    birthday,
    whatsappOptIn,
    whatsappOptInAt: whatsappOptIn
      ? existing.phone === phone && existing.whatsappOptInAt
        ? existing.whatsappOptInAt
        : now
      : "",
    joined:
      existing.joined && joinedDay === dateOnly(existing.joined)
        ? existing.joined
        : `${joinedDay}T12:00:00.000Z`,
  };
}

/** @returns {Communications} */
export function createCommunications() {
  return {
    templates: [
      {
        id: "tpl-birthday",
        name: "Auguri di compleanno",
        body: "Ciao {nome}, tanti auguri da {attivita}! Ti aspettiamo per festeggiare con un vantaggio dedicato.",
      },
      {
        id: "tpl-anniversary",
        name: "Anniversario iscrizione",
        body: "Ciao {nome}, oggi è il tuo anniversario con {attivita}. Grazie per averci scelto!",
      },
      {
        id: "tpl-welcome",
        name: "Benvenuto",
        body: "Ciao {nome}, la tua carta di {attivita} è attiva. Raccogli i timbri e raggiungi il tuo premio: {premio}.",
      },
      {
        id: "tpl-reward",
        name: "Premio disponibile",
        body: "Ciao {nome}, hai raggiunto il tuo premio: {premio}. Passa da {attivita} per ritirarlo.",
      },
      {
        id: "tpl-near",
        name: "Vicino al premio",
        body: "Ciao {nome}, ti mancano {mancanti} timbri per ricevere {premio}. Ti aspettiamo da {attivita}.",
      },
      {
        id: "tpl-inactive",
        name: "Invito a tornare",
        body: "Ciao {nome}, è un po’ che non ci vediamo da {attivita}. La tua raccolta ti aspetta: hai già {timbri} timbri.",
      },
      {
        id: "tpl-news",
        name: "Novità e promozioni",
        body: "Ciao {nome}, ci sono novità da {attivita}. Passa a scoprirle!",
      },
    ],
    automations: [
      {
        id: "auto-birthday",
        name: "Auguri di compleanno",
        trigger: "birthday",
        templateId: "tpl-birthday",
        enabled: true,
        time: "09:00",
        inactiveDays: 30,
      },
      {
        id: "auto-anniversary",
        name: "Anniversario iscrizione",
        trigger: "anniversary",
        templateId: "tpl-anniversary",
        enabled: true,
        time: "09:00",
        inactiveDays: 30,
      },
    ],
    campaigns: [],
    history: [],
  };
}

export function validateBody(body) {
  if (typeof body !== "string" || !body.trim() || body.trim().length > 1000)
    throw new Error("Scrivi un messaggio da 1 a 1.000 caratteri.");
  const tokens = [...body.matchAll(/\{([^{}]+)\}/g)].map((m) => m[1]);
  const unknown = tokens.find((token) => !variables.includes(token));
  if (unknown) throw new Error(`Variabile non supportata: {${unknown}}.`);
  return body.trim();
}
export function renderMessage(body, customer, settings) {
  const values = {
    nome: customer.name.split(" ")[0],
    attivita: settings.name,
    premio: customer.reward,
    timbri: String(customer.stamps),
    mancanti: String(Math.max(0, customer.target - customer.stamps)),
  };
  return body.replace(/\{([^{}]+)\}/g, (match, key) => values[key] ?? match);
}
export function contactReason(customer) {
  if (!validPhone(customer.phone)) return "Numero mancante o non valido";
  if (!customer.whatsappOptIn) return "Comunicazioni non abilitate";
  return "";
}
function inactivityDays(customer, day) {
  return dayDistance(day, dateOnly(customer.lastVisit || customer.joined));
}
/** @param {Customer[]} customers */
export function audienceCustomers(
  customers,
  audience,
  customerIds = [],
  day = today(),
) {
  if (!Object.hasOwn(audiences, audience))
    throw new Error("Seleziona un gruppo di destinatari valido.");
  return customers.filter((c) => {
    if (audience === "selected") return customerIds.includes(c.id);
    if (audience === "ready") return c.stamps >= c.target;
    if (audience === "near")
      return (
        c.stamps > 0 && c.target - c.stamps >= 1 && c.target - c.stamps <= 2
      );
    if (audience === "inactive") return inactivityDays(c, day) >= 30;
    if (audience === "birthday")
      return !!c.birthday && c.birthday.slice(5, 7) === day.slice(5, 7);
    return true;
  });
}
export function recipientSummary(
  customers,
  audience,
  customerIds = [],
  day = today(),
) {
  const matches = audienceCustomers(customers, audience, customerIds, day);
  return {
    matches,
    eligible: matches.filter((c) => !contactReason(c)),
    excluded: matches.filter((c) => !!contactReason(c)),
  };
}

/** @param {State} state @returns {State} */
export function saveTemplate(state, draft) {
  const next = structuredClone(state);
  const name = String(draft.name || "").trim();
  if (name.length < 2 || name.length > 60)
    throw new Error("Nome template: da 2 a 60 caratteri.");
  const body = validateBody(draft.body);
  const entry = { id: draft.id || id(), name, body };
  const index = next.communications.templates.findIndex(
    (t) => t.id === entry.id,
  );
  if (draft.id && index < 0) throw new Error("Template non trovato.");
  if (index < 0) next.communications.templates.unshift(entry);
  else next.communications.templates[index] = entry;
  return next;
}
/** @param {State} state @returns {State} */
export function deleteTemplate(state, templateId) {
  if (state.communications.automations.some((a) => a.templateId === templateId))
    throw new Error(
      "Il template è usato da un’automazione. Cambia prima il template dell’automazione.",
    );
  const next = structuredClone(state);
  next.communications.templates = next.communications.templates.filter(
    (t) => t.id !== templateId,
  );
  return next;
}
/** @param {State} state @returns {State} */
export function saveAutomation(state, draft) {
  const next = structuredClone(state);
  const name = String(draft.name || "").trim();
  if (name.length < 2 || name.length > 60)
    throw new Error("Nome automazione: da 2 a 60 caratteri.");
  if (!Object.hasOwn(triggers, draft.trigger))
    throw new Error("Seleziona un evento valido.");
  if (!next.communications.templates.some((t) => t.id === draft.templateId))
    throw new Error("Seleziona un template salvato.");
  if (!validTime(draft.time)) throw new Error("Orario non valido.");
  const days = Number(draft.inactiveDays);
  if (!Number.isInteger(days) || days < 1 || days > 365)
    throw new Error("Il periodo di inattività deve essere tra 1 e 365 giorni.");
  const entry = {
    id: draft.id || id(),
    name,
    trigger: draft.trigger,
    templateId: draft.templateId,
    enabled: !!draft.enabled,
    time: draft.time,
    inactiveDays: days,
  };
  const index = next.communications.automations.findIndex(
    (a) => a.id === entry.id,
  );
  if (draft.id && index < 0) throw new Error("Automazione non trovata.");
  if (index < 0) next.communications.automations.unshift(entry);
  else next.communications.automations[index] = entry;
  return next;
}
/** @param {State} state @returns {State} */
export function toggleAutomation(state, automationId) {
  const next = structuredClone(state);
  const automation = next.communications.automations.find(
    (a) => a.id === automationId,
  );
  if (!automation) throw new Error("Automazione non trovata.");
  automation.enabled = !automation.enabled;
  return next;
}
/** @param {State} state @returns {State} */
export function deleteAutomation(state, automationId) {
  const next = structuredClone(state);
  next.communications.automations = next.communications.automations.filter(
    (a) => a.id !== automationId,
  );
  return next;
}
function snapshot(next, customer, data) {
  if (next.communications.history.some((h) => h.key === data.key)) return;
  next.communications.history.unshift({
    ...data,
    id: id(),
    customerId: customer.id,
    customerName: customer.name,
    phone: customer.phone,
    consentAt: customer.whatsappOptInAt || "",
    body: renderMessage(data.body, customer, next.settings),
    status: "simulated",
  });
}
/** @param {State} state @returns {State} */
export function saveCampaign(
  state,
  draft,
  status = "draft",
  now = new Date().toISOString(),
) {
  if (!["draft", "scheduled", "simulated"].includes(status))
    throw new Error("Stato del messaggio non valido.");
  const title = String(draft.title || "").trim();
  if (title.length < 2 || title.length > 80)
    throw new Error("Titolo del messaggio: da 2 a 80 caratteri.");
  const body = validateBody(draft.body);
  const summary = recipientSummary(
    state.customers,
    draft.audience,
    draft.customerIds || [],
    dateOnly(now),
  );
  if (draft.audience === "selected" && !summary.matches.length)
    throw new Error("Seleziona almeno un cliente.");
  if (status !== "draft" && !summary.eligible.length)
    throw new Error(
      "Nessun destinatario con numero valido e comunicazioni abilitate.",
    );
  const scheduledAt = String(draft.scheduledAt || "");
  if (
    status === "scheduled" &&
    (!validDay(scheduledAt.slice(0, 10)) ||
      !validTime(scheduledAt.slice(11)) ||
      scheduledAt.length !== 16 ||
      scheduledAt <= shopDate(now))
  )
    throw new Error("Scegli una data e un orario futuri (Europe/Rome).");
  const next = structuredClone(state);
  const existing = next.communications.campaigns.find((c) => c.id === draft.id);
  if (
    draft.id &&
    (!existing || !["draft", "scheduled"].includes(existing.status))
  )
    throw new Error(
      "Questo messaggio non è modificabile. Crea un nuovo messaggio.",
    );
  const entry = {
    id: draft.id || id(),
    title,
    body,
    audience: draft.audience,
    customerIds: [...new Set(draft.customerIds || [])],
    status,
    scheduledAt: status === "scheduled" ? scheduledAt : "",
    createdAt: existing?.createdAt || now,
  };
  const index = next.communications.campaigns.findIndex(
    (c) => c.id === entry.id,
  );
  if (index < 0) next.communications.campaigns.unshift(entry);
  else next.communications.campaigns[index] = entry;
  if (status === "simulated")
    summary.eligible.forEach((c) =>
      snapshot(next, c, {
        key: `campaign:${entry.id}:${c.id}`,
        source: "campaign",
        sourceId: entry.id,
        title,
        body,
        at: shopDate(now),
      }),
    );
  return next;
}
/** @param {State} state @returns {State} */
export function cancelCampaign(state, campaignId) {
  const next = structuredClone(state);
  const campaign = next.communications.campaigns.find(
    (c) => c.id === campaignId,
  );
  if (!campaign || !["draft", "scheduled"].includes(campaign.status))
    throw new Error("Il messaggio non può essere annullato.");
  campaign.status = "cancelled";
  return next;
}
function anniversaryMatch(original, day) {
  const md = original.slice(5, 10);
  const leap =
    new Date(`${day.slice(0, 4)}-02-29T12:00:00Z`).getUTCMonth() === 1;
  return day.slice(5, 10) === (md === "02-29" && !leap ? "02-28" : md);
}
function eventKey(automation, customer, day) {
  const year = day.slice(0, 4);
  const cycle = customer.collectionId || customer.joined;
  if (automation.trigger === "birthday")
    return customer.birthday && anniversaryMatch(customer.birthday, day)
      ? year
      : "";
  if (automation.trigger === "anniversary")
    return year > dateOnly(customer.joined).slice(0, 4) &&
      anniversaryMatch(dateOnly(customer.joined), day)
      ? year
      : "";
  if (automation.trigger === "welcome")
    return dateOnly(customer.joined) === day ? customer.joined : "";
  if (automation.trigger === "reward")
    return customer.stamps >= customer.target ? cycle : "";
  if (automation.trigger === "near")
    return customer.stamps > 0 &&
      customer.target - customer.stamps >= 1 &&
      customer.target - customer.stamps <= 2
      ? cycle
      : "";
  if (automation.trigger === "inactive")
    return inactivityDays(customer, day) >= automation.inactiveDays
      ? customer.lastVisit || customer.joined
      : "";
  return "";
}
/** Runs a whole simulated calendar day. Re-running it must not duplicate deliveries. @param {State} state @returns {State} */
export function simulateDay(state, day) {
  if (!validDay(day))
    throw new Error("Scegli una data valida per la simulazione.");
  const next = structuredClone(state);
  for (const automation of next.communications.automations.filter(
    (a) => a.enabled,
  )) {
    const template = next.communications.templates.find(
      (t) => t.id === automation.templateId,
    );
    if (!template) continue;
    for (const customer of next.customers) {
      if (contactReason(customer) || dateOnly(customer.joined) > day) continue;
      const event = eventKey(automation, customer, day);
      if (event)
        snapshot(next, customer, {
          key: `auto:${automation.id}:${customer.id}:${event}`,
          source: "automation",
          sourceId: automation.id,
          title: automation.name,
          body: template.body,
          at: `${day}T${automation.time}`,
        });
    }
  }
  for (const campaign of next.communications.campaigns.filter(
    (c) => c.status === "scheduled" && c.scheduledAt.slice(0, 10) <= day,
  )) {
    const summary = recipientSummary(
      next.customers,
      campaign.audience,
      campaign.customerIds,
      day,
    );
    for (const customer of summary.eligible)
      snapshot(next, customer, {
        key: `campaign:${campaign.id}:${customer.id}`,
        source: "campaign",
        sourceId: campaign.id,
        title: campaign.title,
        body: campaign.body,
        at: campaign.scheduledAt,
      });
    campaign.status = "simulated";
  }
  next.communications.history.sort((a, b) => b.at.localeCompare(a.at));
  return next;
}

export function isValidCommunications(value) {
  if (!value || typeof value !== "object") return false;
  const text = (v) => typeof v === "string";
  const list = (items, check) =>
    Array.isArray(items) &&
    items.every((v) => v && check(v)) &&
    new Set(items.map((v) => v.id)).size === items.length;
  return (
    list(value.templates, (t) => text(t.id) && text(t.name) && text(t.body)) &&
    list(
      value.automations,
      (a) =>
        text(a.id) &&
        text(a.name) &&
        Object.hasOwn(triggers, a.trigger) &&
        text(a.templateId) &&
        typeof a.enabled === "boolean" &&
        validTime(a.time) &&
        Number.isInteger(a.inactiveDays) &&
        a.inactiveDays >= 1 &&
        a.inactiveDays <= 365,
    ) &&
    list(
      value.campaigns,
      (c) =>
        text(c.id) &&
        text(c.title) &&
        text(c.body) &&
        Object.hasOwn(audiences, c.audience) &&
        Array.isArray(c.customerIds) &&
        c.customerIds.every(text) &&
        ["draft", "scheduled", "simulated", "cancelled"].includes(c.status) &&
        text(c.scheduledAt) &&
        text(c.createdAt),
    ) &&
    list(
      value.history,
      (h) =>
        text(h.id) &&
        text(h.key) &&
        ["campaign", "automation"].includes(h.source) &&
        text(h.sourceId) &&
        text(h.title) &&
        text(h.customerId) &&
        text(h.customerName) &&
        text(h.phone) &&
        text(h.body) &&
        text(h.consentAt) &&
        text(h.at) &&
        h.status === "simulated",
    )
  );
}
