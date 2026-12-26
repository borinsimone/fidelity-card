import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CalendarClock,
  Check,
  ChevronDown,
  Clock,
  Edit3,
  FileText,
  History,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Save,
  Send,
  Settings2,
  Trash2,
  Users,
  X,
  Zap,
} from "lucide-react";
import type { State } from "./model.mjs";
import {
  audiences,
  triggers,
  variables,
  recipientSummary,
  renderMessage,
  contactReason,
  saveTemplate,
  deleteTemplate,
  saveAutomation,
  deleteAutomation,
  toggleAutomation,
  saveCampaign,
  cancelCampaign,
  simulateDay,
  today,
  type Automation,
  type Campaign,
} from "./communications.mjs";

type Tab = "messages" | "templates" | "automations" | "history";
type Composer = {
  id: string;
  title: string;
  body: string;
  audience: string;
  customerIds: string[];
  scheduledAt: string;
};
const emptyComposer = (): Composer => ({
  id: "",
  title: "",
  body: "",
  audience: "all",
  customerIds: [],
  scheduledAt: "",
});
const emptyAutomation = (): Automation => ({
  id: "",
  name: "",
  trigger: "birthday",
  templateId: "tpl-birthday",
  enabled: true,
  time: "09:00",
  inactiveDays: 30,
});
const dateLabel = (value: string) => value.replace("T", " · ");

function ConfirmSimulation({
  count,
  onClose,
  onConfirm,
}: {
  count: number;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="simulation-title"
      onCancel={onClose}
    >
      <div className="dialog-header">
        <h2 id="simulation-title">Conferma simulazione</h2>
        <button
          className="icon-btn"
          onClick={onClose}
          aria-label="Chiudi conferma"
        >
          <X size={20} />
        </button>
      </div>
      <p className="dialog-intro">
        Verranno registrati {count}{" "}
        {count === 1 ? "messaggio simulato" : "messaggi simulati"} nello
        storico. Non sarà inviato alcun messaggio WhatsApp reale.
      </p>
      <div className="dialog-actions">
        <button className="outline-btn" onClick={onClose}>
          Annulla
        </button>
        <button className="primary-btn" onClick={onConfirm}>
          <Send size={16} />
          Conferma simulazione
        </button>
      </div>
    </dialog>
  );
}

export default function Communications({
  state,
  onCommit,
  onCustomer,
}: {
  state: State;
  onCommit: (next: State, message: string) => void;
  onCustomer: (id: string) => void;
}) {
  const [tab, setTab] = useState<Tab>("messages");
  const [composer, setComposer] = useState<Composer>(emptyComposer);
  const [sendMode, setSendMode] = useState("now");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [template, setTemplate] = useState({ id: "", name: "", body: "" });
  const [automation, setAutomation] = useState<Automation | null>(null);
  const [simulationDate, setSimulationDate] = useState(today);
  const [previewId, setPreviewId] = useState(state.customers[0].id);
  const [showRecipients, setShowRecipients] = useState(false);
  const [showRequirements, setShowRequirements] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const [historySearch, setHistorySearch] = useState("");
  const [historySource, setHistorySource] = useState("all");
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const data = state.communications;
  const recipients = recipientSummary(
    state.customers,
    composer.audience,
    composer.customerIds,
  );
  const preview =
    recipients.eligible.find((c) => c.id === previewId) ||
    recipients.eligible[0] ||
    recipients.matches[0] ||
    state.customers[0];
  const previewBody = tab === "templates" ? template.body : composer.body;
  const filteredHistory = data.history.filter(
    (h) =>
      (historySource === "all" || h.source === historySource) &&
      `${h.customerName} ${h.title} ${h.body}`
        .toLowerCase()
        .includes(historySearch.toLowerCase()),
  );

  function perform(action: () => State, message: string) {
    try {
      onCommit(action(), message);
      setError("");
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }
  function selectTab(next: Tab) {
    setTab(next);
    setError("");
    setConfirm(false);
  }
  function insertVariable(variable: string) {
    const text = `{${variable}}`;
    if (tab === "templates") {
      setTemplate({ ...template, body: template.body + text });
      return;
    }
    const input = bodyRef.current;
    const start = input?.selectionStart ?? composer.body.length;
    const end = input?.selectionEnd ?? start;
    setComposer({
      ...composer,
      body: composer.body.slice(0, start) + text + composer.body.slice(end),
    });
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(start + text.length, start + text.length);
    });
  }
  function loadCampaign(campaign: Campaign) {
    setSelectedTemplateId("");
    setComposer({
      id: ["draft", "scheduled"].includes(campaign.status) ? campaign.id : "",
      title: campaign.title,
      body: campaign.body,
      audience: campaign.audience,
      customerIds: campaign.customerIds,
      scheduledAt: campaign.scheduledAt,
    });
    setSendMode(campaign.status === "scheduled" ? "scheduled" : "now");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function saveMessage(status: string) {
    if (
      perform(
        () => saveCampaign(state, composer, status),
        status === "simulated"
          ? "Simulazione registrata. Nessun messaggio reale inviato."
          : status === "scheduled"
            ? "Messaggio programmato nella demo."
            : "Bozza salvata.",
      )
    ) {
      setComposer(emptyComposer());
      setSelectedTemplateId("");
      setSendMode("now");
      setConfirm(false);
    }
  }
  function submitMessage(e: FormEvent) {
    e.preventDefault();
    if (sendMode === "scheduled") {
      saveMessage("scheduled");
      return;
    }
    try {
      saveCampaign(state, composer, "simulated");
      setError("");
      setConfirm(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function runSimulation() {
    const before = data.history.length;
    try {
      const next = simulateDay(state, simulationDate);
      onCommit(
        next,
        `${next.communications.history.length - before} nuovi messaggi simulati. Nessun invio reale.`,
      );
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function removeTemplate(id: string) {
    if (window.confirm("Eliminare questo template locale?"))
      perform(() => deleteTemplate(state, id), "Template eliminato.");
  }
  function removeAutomation(id: string) {
    if (
      window.confirm(
        "Eliminare questa automazione? Lo storico resterà disponibile.",
      )
    )
      perform(() => deleteAutomation(state, id), "Automazione eliminata.");
  }

  return (
    <section className="communications" aria-label="Comunicazioni">
      <div className="comms-status">
        <span className="comms-channel">
          <MessageCircle size={21} />
          <strong>WhatsApp</strong>
          <span className="comms-demo-badge">Non collegato · Demo</span>
        </span>
        <button
          className="text-btn"
          onClick={() => setShowRequirements(!showRequirements)}
        >
          Requisiti di invio <Settings2 size={15} />
        </button>
      </div>
      {showRequirements && (
        <div className="comms-requirements">
          <strong>Invio reale da collegare</strong>
          <p>
            Servono un account WhatsApp Business Platform, il numero
            dell’attività e un backend che esegua gli invii e le automazioni. I
            messaggi proattivi richiedono template approvati da WhatsApp. Il
            testo libero è utilizzabile per rispondere entro la finestra di
            conversazione prevista.
          </p>
          <a
            href="https://business.whatsapp.com/policy"
            target="_blank"
            rel="noreferrer"
          >
            Regole di WhatsApp Business
          </a>
        </div>
      )}
      <p className="comms-demo-notice">
        Invii simulati: nessun messaggio reale. Template e automazioni vengono
        salvati in questo browser.
      </p>
      <div
        className="comms-tabs"
        role="tablist"
        aria-label="Sezioni comunicazioni"
      >
        {(
          [
            { id: "messages", label: "Messaggi", icon: MessageCircle },
            { id: "templates", label: "Template", icon: FileText },
            { id: "automations", label: "Automazioni", icon: Zap },
            { id: "history", label: "Storico", icon: History },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            id={`tab-${item.id}`}
            role="tab"
            tabIndex={tab === item.id ? 0 : -1}
            onKeyDown={(event) => {
              const tabs = [
                "messages",
                "templates",
                "automations",
                "history",
              ] as const;
              const index = tabs.indexOf(item.id);
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? 3
                    : event.key === "ArrowRight"
                      ? (index + 1) % 4
                      : event.key === "ArrowLeft"
                        ? (index + 3) % 4
                        : -1;
              if (next < 0) return;
              event.preventDefault();
              selectTab(tabs[next]);
              document.getElementById(`tab-${tabs[next]}`)?.focus();
            }}
            aria-selected={tab === item.id}
            aria-controls={`comms-${item.id}`}
            onClick={() => selectTab(item.id)}
          >
            <item.icon size={16} />
            {item.label}
            {item.id === "automations" && (
              <span>{data.automations.filter((a) => a.enabled).length}</span>
            )}
          </button>
        ))}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div role="tabpanel" id={`comms-${tab}`} aria-labelledby={`tab-${tab}`}>
        {(tab === "messages" || tab === "templates") && (
          <div className="comms-editor-grid">
            <div>
              {tab === "messages" ? (
                <form className="panel comms-form" onSubmit={submitMessage}>
                  <div className="comms-section-heading">
                    <h2>
                      {composer.id ? "Modifica messaggio" : "Nuovo messaggio"}
                    </h2>
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() => {
                        setComposer(emptyComposer());
                        setSelectedTemplateId("");
                        setSendMode("now");
                        setError("");
                      }}
                    >
                      Svuota
                    </button>
                  </div>
                  <label className="field-label">
                    Titolo interno
                    <input
                      value={composer.title}
                      onChange={(e) =>
                        setComposer({ ...composer, title: e.target.value })
                      }
                      required
                      minLength={2}
                      maxLength={80}
                      placeholder="Es. Promozione di dicembre"
                    />
                  </label>
                  <label className="field-label">
                    Parti da un template
                    <div className="select-wrap">
                      <select
                        aria-label="Parti da un template"
                        value={selectedTemplateId}
                        onChange={(e) => {
                          setSelectedTemplateId(e.target.value);
                          const t = data.templates.find(
                            (t) => t.id === e.target.value,
                          );
                          if (t)
                            setComposer({
                              ...composer,
                              body: t.body,
                              title: composer.title || t.name,
                            });
                        }}
                      >
                        <option value="">Scrivi un nuovo messaggio</option>
                        {data.templates.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} />
                    </div>
                  </label>
                  <label className="field-label">
                    Messaggio
                    <textarea
                      ref={bodyRef}
                      rows={6}
                      required
                      maxLength={1000}
                      value={composer.body}
                      onChange={(e) =>
                        setComposer({ ...composer, body: e.target.value })
                      }
                      placeholder="Scrivi il testo da inviare…"
                    />
                    <span>{composer.body.length}/1.000 caratteri</span>
                  </label>
                  <div
                    className="comms-variables"
                    aria-label="Variabili del messaggio"
                  >
                    {variables.map((v) => (
                      <button
                        type="button"
                        key={v}
                        onClick={() => insertVariable(v)}
                      >{`{${v}}`}</button>
                    ))}
                  </div>
                  <p className="comms-helper">
                    Il testo può essere salvato come template locale. Per
                    avviare campagne reali su WhatsApp sarà necessaria
                    l’approvazione del template.
                  </p>
                  <label className="field-label">
                    Destinatari
                    <div className="select-wrap">
                      <select
                        aria-label="Destinatari"
                        value={composer.audience}
                        onChange={(e) =>
                          setComposer({ ...composer, audience: e.target.value })
                        }
                      >
                        {Object.entries(audiences).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} />
                    </div>
                  </label>
                  {composer.audience === "selected" && (
                    <fieldset className="comms-customer-selection">
                      <legend>Seleziona i clienti</legend>
                      {state.customers.map((c) => (
                        <label key={c.id}>
                          <input
                            type="checkbox"
                            checked={composer.customerIds.includes(c.id)}
                            onChange={(e) =>
                              setComposer({
                                ...composer,
                                customerIds: e.target.checked
                                  ? [...composer.customerIds, c.id]
                                  : composer.customerIds.filter(
                                      (id) => id !== c.id,
                                    ),
                              })
                            }
                          />
                          <span>
                            {c.name}
                            <small>{contactReason(c) || c.phone}</small>
                          </span>
                        </label>
                      ))}
                    </fieldset>
                  )}
                  <div className="comms-recipient-summary">
                    <Users size={18} />
                    <span>
                      <strong>
                        {recipients.eligible.length}{" "}
                        {recipients.eligible.length === 1
                          ? "destinatario"
                          : "destinatari"}
                      </strong>{" "}
                      · {recipients.excluded.length}{" "}
                      {recipients.excluded.length === 1 ? "escluso" : "esclusi"}
                    </span>
                    <button
                      className="text-btn"
                      type="button"
                      onClick={() => setShowRecipients(!showRecipients)}
                    >
                      {showRecipients ? "Nascondi" : "Dettagli"}
                    </button>
                  </div>
                  {showRecipients && (
                    <div className="comms-recipient-list">
                      {recipients.matches.length ? (
                        recipients.matches.map((c) => (
                          <div key={c.id}>
                            <span>
                              {c.name}
                              <small>{contactReason(c) || c.phone}</small>
                            </span>
                            <button
                              className="text-btn"
                              type="button"
                              onClick={() => onCustomer(c.id)}
                            >
                              Dati cliente
                            </button>
                          </div>
                        ))
                      ) : (
                        <p>Nessun cliente nel gruppo selezionato.</p>
                      )}
                    </div>
                  )}
                  <fieldset className="comms-send-mode">
                    <legend>Quando</legend>
                    <label>
                      <input
                        type="radio"
                        name="send-mode"
                        checked={sendMode === "now"}
                        onChange={() => setSendMode("now")}
                      />{" "}
                      Ora, nella demo
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="send-mode"
                        checked={sendMode === "scheduled"}
                        onChange={() => setSendMode("scheduled")}
                      />{" "}
                      Programma
                    </label>
                  </fieldset>
                  {sendMode === "scheduled" && (
                    <label className="field-label">
                      Data e ora (Europe/Rome)
                      <input
                        type="datetime-local"
                        required
                        value={composer.scheduledAt}
                        onChange={(e) =>
                          setComposer({
                            ...composer,
                            scheduledAt: e.target.value,
                          })
                        }
                      />
                      <span>
                        La scadenza si prova da Automazioni → Simula giornata.
                      </span>
                    </label>
                  )}
                  <div className="comms-form-actions">
                    <button
                      type="button"
                      className="outline-btn"
                      onClick={() => saveMessage("draft")}
                    >
                      <Save size={16} />
                      Salva bozza
                    </button>
                    <button
                      type="button"
                      className="outline-btn"
                      onClick={() =>
                        perform(
                          () =>
                            saveTemplate(state, {
                              name: composer.title,
                              body: composer.body,
                            }),
                          "Template locale salvato.",
                        )
                      }
                    >
                      <FileText size={16} />
                      Salva template
                    </button>
                    <button className="primary-btn" type="submit">
                      {sendMode === "scheduled" ? (
                        <CalendarClock size={16} />
                      ) : (
                        <Send size={16} />
                      )}{" "}
                      {sendMode === "scheduled"
                        ? "Programma demo"
                        : "Simula invio"}
                    </button>
                  </div>
                </form>
              ) : (
                <form
                  className="panel comms-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (
                      perform(
                        () => saveTemplate(state, template),
                        "Template locale salvato.",
                      )
                    )
                      setTemplate({ id: "", name: "", body: "" });
                  }}
                >
                  <div className="comms-section-heading">
                    <h2>
                      {template.id ? "Modifica template" : "Nuovo template"}
                    </h2>
                    <span className="comms-local-badge">Locale</span>
                  </div>
                  <label className="field-label">
                    Nome template
                    <input
                      required
                      minLength={2}
                      maxLength={60}
                      value={template.name}
                      onChange={(e) =>
                        setTemplate({ ...template, name: e.target.value })
                      }
                    />
                  </label>
                  <label className="field-label">
                    Testo del template
                    <textarea
                      required
                      rows={7}
                      maxLength={1000}
                      value={template.body}
                      onChange={(e) =>
                        setTemplate({ ...template, body: e.target.value })
                      }
                    />
                    <span>{template.body.length}/1.000 caratteri</span>
                  </label>
                  <div className="comms-variables">
                    {variables.map((v) => (
                      <button
                        type="button"
                        key={v}
                        onClick={() => insertVariable(v)}
                      >{`{${v}}`}</button>
                    ))}
                  </div>
                  <p className="comms-helper">
                    Salvato nell’app, non ancora inviato a WhatsApp per
                    approvazione.
                  </p>
                  <div className="comms-form-actions">
                    <button
                      className="outline-btn"
                      type="button"
                      onClick={() =>
                        setTemplate({ id: "", name: "", body: "" })
                      }
                    >
                      Nuovo
                    </button>
                    <button className="primary-btn" type="submit">
                      <Check size={16} />
                      Salva template
                    </button>
                  </div>
                </form>
              )}
            </div>
            <aside className="comms-preview">
              <h2>Anteprima messaggio</h2>
              <label className="field-label">
                Cliente di esempio
                <div className="select-wrap">
                  <select
                    aria-label="Cliente di esempio"
                    value={preview.id}
                    onChange={(e) => setPreviewId(e.target.value)}
                  >
                    {(recipients.eligible.length
                      ? recipients.eligible
                      : state.customers
                    ).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} />
                </div>
              </label>
              <div className="comms-chat">
                <div className="comms-chat-header">
                  <span>{state.settings.initials}</span>
                  <div>
                    {state.settings.name}
                    <small>Anteprima WhatsApp · Demo</small>
                  </div>
                </div>
                <div className="comms-bubble">
                  {previewBody
                    ? renderMessage(previewBody, preview, state.settings)
                    : "Il testo del messaggio apparirà qui."}
                  <small>
                    09:00 <Check size={12} />
                  </small>
                </div>
              </div>
              <p className="comms-helper">
                Le variabili vengono sostituite con i dati di ciascun
                destinatario.
              </p>
            </aside>
          </div>
        )}
        {tab === "messages" && (
          <section className="panel comms-saved">
            <div className="comms-section-heading">
              <h2>Messaggi salvati</h2>
              <span>{data.campaigns.length}</span>
            </div>
            {data.campaigns.length ? (
              data.campaigns.map((c) => (
                <div className="comms-saved-row" key={c.id}>
                  <div>
                    <strong>{c.title}</strong>
                    <p>
                      {audiences[c.audience]}
                      {c.scheduledAt &&
                        ` · ${dateLabel(c.scheduledAt)} · Europe/Rome`}
                    </p>
                    <span className={`comms-status-label ${c.status}`}>
                      {
                        {
                          draft: "Bozza",
                          scheduled: "Programmato · demo",
                          simulated: "Simulato",
                          cancelled: "Annullato",
                        }[c.status]
                      }
                    </span>
                    {c.status === "simulated" && (
                      <small>
                        {" "}
                        ·{" "}
                        {
                          data.history.filter(
                            (h) =>
                              h.source === "campaign" && h.sourceId === c.id,
                          ).length
                        }{" "}
                        messaggi simulati
                      </small>
                    )}
                  </div>
                  <div className="comms-row-actions">
                    <button
                      className="outline-btn"
                      onClick={() => loadCampaign(c)}
                    >
                      {["draft", "scheduled"].includes(c.status)
                        ? "Modifica"
                        : "Riutilizza"}
                    </button>
                    {["draft", "scheduled"].includes(c.status) && (
                      <button
                        className="icon-btn"
                        aria-label={`Annulla ${c.title}`}
                        onClick={() =>
                          perform(
                            () => cancelCampaign(state, c.id),
                            "Messaggio annullato.",
                          )
                        }
                      >
                        <X size={17} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="comms-empty">
                <FileText size={25} />
                <p>Nessun messaggio salvato.</p>
              </div>
            )}
          </section>
        )}
        {tab === "templates" && (
          <section className="panel comms-saved">
            <div className="comms-section-heading">
              <h2>Template salvati</h2>
              <span>{data.templates.length}</span>
            </div>
            {data.templates.map((t) => (
              <div className="comms-saved-row" key={t.id}>
                <div>
                  <strong>{t.name}</strong>
                  <p className="comms-template-text">{t.body}</p>
                  <span className="comms-local-badge">
                    Template locale · approvazione WhatsApp non collegata
                  </span>
                </div>
                <div className="comms-row-actions">
                  <button
                    className="icon-btn"
                    aria-label={`Modifica template ${t.name}`}
                    onClick={() => {
                      setTemplate({ ...t });
                      setError("");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    <Edit3 size={17} />
                  </button>
                  <button
                    className="icon-btn"
                    aria-label={`Elimina template ${t.name}`}
                    onClick={() => removeTemplate(t.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}
        {tab === "automations" && (
          <>
            <div className="comms-automation-toolbar">
              <button
                className="primary-btn"
                onClick={() => {
                  setAutomation({
                    ...emptyAutomation(),
                    templateId: data.templates[0]?.id || "",
                  });
                  setError("");
                }}
              >
                <Plus size={17} />
                Nuova automazione
              </button>
              <div className="comms-simulate">
                <label>
                  Data di simulazione
                  <input
                    type="date"
                    value={simulationDate}
                    onChange={(e) => setSimulationDate(e.target.value)}
                  />
                </label>
                <button className="outline-btn" onClick={runSimulation}>
                  <Play size={16} />
                  Simula giornata
                </button>
              </div>
            </div>
            <p className="comms-helper">
              Fuso orario Europe/Rome. La simulazione valuta l’intera giornata e
              i messaggi programmati scaduti. Ripeterla non duplica gli stessi
              eventi. Gli invii automatici reali richiedono il backend.
            </p>
            {automation && (
              <form
                className="panel comms-form comms-automation-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (
                    perform(
                      () => saveAutomation(state, automation),
                      "Automazione salvata nella demo.",
                    )
                  )
                    setAutomation(null);
                }}
              >
                <div className="comms-section-heading">
                  <h2>
                    {automation.id
                      ? "Modifica automazione"
                      : "Nuova automazione"}
                  </h2>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Chiudi editor automazione"
                    onClick={() => setAutomation(null)}
                  >
                    <X size={19} />
                  </button>
                </div>
                <div className="comms-fields-grid">
                  <label className="field-label">
                    Nome automazione
                    <input
                      required
                      maxLength={60}
                      minLength={2}
                      value={automation.name}
                      onChange={(e) =>
                        setAutomation({ ...automation, name: e.target.value })
                      }
                    />
                  </label>
                  <label className="field-label">
                    Evento
                    <div className="select-wrap">
                      <select
                        aria-label="Evento"
                        value={automation.trigger}
                        onChange={(e) =>
                          setAutomation({
                            ...automation,
                            trigger: e.target.value,
                          })
                        }
                      >
                        {Object.entries(triggers).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} />
                    </div>
                  </label>
                  <label className="field-label">
                    Template dell’automazione
                    <div className="select-wrap">
                      <select
                        aria-label="Template dell’automazione"
                        required
                        value={automation.templateId}
                        onChange={(e) =>
                          setAutomation({
                            ...automation,
                            templateId: e.target.value,
                          })
                        }
                      >
                        <option value="">Scegli un template</option>
                        {data.templates.map((t) => (
                          <option value={t.id} key={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} />
                    </div>
                  </label>
                  <label className="field-label">
                    Ora di invio (Europe/Rome)
                    <input
                      type="time"
                      required
                      value={automation.time}
                      onChange={(e) =>
                        setAutomation({ ...automation, time: e.target.value })
                      }
                    />
                  </label>
                  {automation.trigger === "inactive" && (
                    <label className="field-label">
                      Giorni di inattività
                      <input
                        type="number"
                        min={1}
                        max={365}
                        required
                        value={automation.inactiveDays}
                        onChange={(e) =>
                          setAutomation({
                            ...automation,
                            inactiveDays: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                  )}
                </div>
                <label className="comms-check">
                  <input
                    type="checkbox"
                    checked={automation.enabled}
                    onChange={(e) =>
                      setAutomation({
                        ...automation,
                        enabled: e.target.checked,
                      })
                    }
                  />
                  Attiva nella demo
                </label>
                <p className="comms-helper">
                  Compleanno e anniversario: una volta all’anno. Per il 29
                  febbraio viene usato il 28 febbraio negli anni non bisestili.
                  Benvenuto: il giorno d’iscrizione. Premio e vicinanza al
                  premio: una volta per raccolta. Inattività: una volta fino
                  alla visita successiva.
                </p>
                <div className="comms-form-actions">
                  <button
                    type="button"
                    className="outline-btn"
                    onClick={() => setAutomation(null)}
                  >
                    Annulla
                  </button>
                  <button className="primary-btn" type="submit">
                    <Check size={16} />
                    Salva automazione
                  </button>
                </div>
              </form>
            )}
            <div className="comms-automation-grid">
              {data.automations.map((a) => (
                <section className="panel comms-automation-card" key={a.id}>
                  <div className="comms-automation-card-top">
                    <span className="comms-trigger-icon">
                      <Zap size={21} />
                    </span>
                    <span
                      className={`comms-status-label ${a.enabled ? "enabled" : "paused"}`}
                    >
                      {a.enabled ? "Attiva nella demo" : "In pausa"}
                    </span>
                  </div>
                  <h2>{a.name}</h2>
                  <p>
                    {triggers[a.trigger]}
                    {a.trigger === "inactive" && ` · ${a.inactiveDays} giorni`}
                  </p>
                  <div className="comms-automation-meta">
                    <FileText size={15} />
                    <span>
                      {data.templates.find((t) => t.id === a.templateId)
                        ?.name || "Template non disponibile"}
                    </span>
                  </div>
                  <div className="comms-automation-meta">
                    <Clock size={15} />
                    <span>{a.time} · Europe/Rome</span>
                  </div>
                  <div className="comms-row-actions">
                    <button
                      className="outline-btn"
                      onClick={() => {
                        setAutomation({ ...a });
                        setError("");
                      }}
                    >
                      Modifica
                    </button>
                    <button
                      className="outline-btn"
                      onClick={() =>
                        perform(
                          () => toggleAutomation(state, a.id),
                          a.enabled
                            ? "Automazione in pausa."
                            : "Automazione attiva nella demo.",
                        )
                      }
                    >
                      {a.enabled ? <Pause size={14} /> : <Play size={14} />}{" "}
                      {a.enabled ? "Pausa" : "Attiva"}
                    </button>
                    <button
                      className="icon-btn"
                      aria-label={`Elimina automazione ${a.name}`}
                      onClick={() => removeAutomation(a.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
        {tab === "history" && (
          <section className="panel comms-history">
            <div className="comms-section-heading">
              <h2>Storico simulazioni</h2>
              <span>{data.history.length}</span>
            </div>
            <div className="comms-history-filters">
              <input
                type="search"
                placeholder="Cerca cliente o messaggio…"
                aria-label="Cerca nello storico comunicazioni"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
              />
              <div className="select-wrap">
                <select
                  aria-label="Filtra origine messaggi"
                  value={historySource}
                  onChange={(e) => setHistorySource(e.target.value)}
                >
                  <option value="all">Tutte le origini</option>
                  <option value="campaign">Campagne</option>
                  <option value="automation">Automazioni</option>
                </select>
                <ChevronDown size={16} />
              </div>
            </div>
            {filteredHistory.length ? (
              filteredHistory.map((h) => (
                <details className="comms-history-item" key={h.id}>
                  <summary>
                    <span>
                      <strong>{h.customerName}</strong>
                      <small>
                        {h.title} ·{" "}
                        {h.source === "automation" ? "Automazione" : "Campagna"}
                      </small>
                    </span>
                    <span>
                      <time>{dateLabel(h.at)}</time>
                      <span className="comms-status-label simulated">
                        Simulato
                      </span>
                    </span>
                  </summary>
                  <div className="comms-history-detail">
                    <span>{h.phone} · Europe/Rome</span>
                    <p>{h.body}</p>
                    <small>
                      Nessun invio reale. Il testo e il numero sono quelli
                      registrati al momento della simulazione.
                    </small>
                  </div>
                </details>
              ))
            ) : (
              <div className="comms-empty">
                <History size={25} />
                <p>Nessuna simulazione trovata.</p>
              </div>
            )}
          </section>
        )}
      </div>
      {confirm && (
        <ConfirmSimulation
          count={recipients.eligible.length}
          onClose={() => setConfirm(false)}
          onConfirm={() => saveMessage("simulated")}
        />
      )}
    </section>
  );
}
