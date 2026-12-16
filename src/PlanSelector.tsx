import { useState, type KeyboardEvent } from "react";
import { Check, Minus } from "lucide-react";
import { plans, type Plan, type PlanId } from "./plans";
import "./plans.css";
export default function PlanSelector({
  plan,
  onSelect,
  onCompare,
}: {
  plan: Plan;
  onSelect: (id: PlanId) => void;
  onCompare: () => void;
}) {
  return (
    <section className="plan-selector" aria-label="Selezione pacchetto demo">
      <div className="plan-selector-heading">
        <span>Pacchetto demo</span>
        <button className="text-btn" onClick={onCompare}>
          Confronta pacchetti
        </button>
      </div>
      <div
        className="plan-options"
        role="group"
        aria-label="Pacchetti disponibili"
      >
        {plans.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-label={`Mostra pacchetto ${option.name}`}
            aria-pressed={option.id === plan.id}
            onClick={() => onSelect(option.id)}
          >
            <span>{option.name}</span>
            {option.id === plan.id && <Check size={16} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div className="plan-selector-summary" aria-live="polite">
        <span>{plan.description}</span>
      </div>
    </section>
  );
}
export function PlanComparison() {
  const [tab, setTab] = useState<"features" | "pricing">("features");
  const tabs = [
    { id: "features", label: "Funzionalità" },
    { id: "pricing", label: "Prezzi" },
  ] as const;
  function tabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? 1
          : event.key === "ArrowRight" || event.key === "ArrowLeft"
            ? 1 - index
            : null;
    if (next === null) return;
    event.preventDefault();
    setTab(tabs[next].id);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [next]?.focus();
  }
  const rows = [
    { label: "Carta digitale, QR e accesso cliente", includes: () => true },
    { label: "Anagrafica, timbri, premi e registro", includes: () => true },
    { label: "Logo e colori sulla struttura standard", includes: () => true },
    {
      label: "Campagne WhatsApp e template",
      includes: (p: Plan) => p.communications,
    },
    {
      label: "Programmazione e automazioni",
      includes: (p: Plan) => p.communications,
    },
    {
      label: "Schede cliente e registrazione acquisti",
      includes: (p: Plan) => p.customerRecords,
    },
    {
      label: "Storico, spesa e grafici acquisti",
      includes: (p: Plan) => p.customerRecords,
    },
  ];
  return (
    <div className="plan-comparison">
      <div
        className="plan-comparison-tabs"
        role="tablist"
        aria-label="Confronto pacchetti"
      >
        {tabs.map((item, index) => (
          <button
            key={item.id}
            id={`plan-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls={`plan-panel-${item.id}`}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
            onKeyDown={(event) => tabKey(event, index)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {tab === "features" ? (
        <div
          id="plan-panel-features"
          role="tabpanel"
          aria-labelledby="plan-tab-features"
        >
          <p className="plan-comparison-hint">
            Scorri la tabella verso destra per confrontare tutti i pacchetti.
          </p>
          <div
            className="plan-comparison-scroll"
            tabIndex={0}
            role="region"
            aria-label="Tabella confronto pacchetti"
          >
            <table>
              <thead>
                <tr>
                  <th>Funzionalità</th>
                  {plans.map((p) => (
                    <th key={p.id}>{p.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {plans.map((p) => (
                      <td key={p.id}>
                        {row.includes(p) ? (
                          <Check
                            size={17}
                            aria-label="Incluso"
                            aria-hidden={false}
                          />
                        ) : (
                          <Minus
                            size={17}
                            aria-label="Non incluso"
                            aria-hidden={false}
                          />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Una sede e tre operatori. Gli invii WhatsApp sono simulati nella
            demo. Lo stile grafico su misura e le integrazioni esterne si
            concordano separatamente.
          </p>
          <p>
            Questi controlli permettono di confrontare le versioni dimostrative.
            I dati già inseriti rimangono disponibili passando da un pacchetto
            all’altro.
          </p>
        </div>
      ) : (
        <div
          id="plan-panel-pricing"
          role="tabpanel"
          aria-labelledby="plan-tab-pricing"
        >
          <div className="plan-price-grid">
            {plans.map((option) => (
              <article
                className="plan-price-card"
                key={option.id}
                aria-label={`Prezzo ${option.name}`}
              >
                <h3>{option.name}</h3>
                <div className="plan-price-monthly">
                  <strong>{option.monthly} €</strong>
                  <span>/ mese</span>
                </div>
                <p className="plan-price-setup">
                  Attivazione <b>{option.setup} €</b>
                  <small>una tantum</small>
                </p>
                <p>{option.description}</p>
              </article>
            ))}
          </div>
          <p>
            Una sede e tre operatori. Logo e colori sulla struttura standard
            inclusi nell’attivazione.
          </p>
          <p>
            Consumi WhatsApp, stile grafico su misura e integrazioni esterne
            sono da concordare separatamente. Il trattamento fiscale degli
            importi viene indicato nel preventivo.
          </p>
        </div>
      )}
    </div>
  );
}
