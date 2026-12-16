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
            aria-pressed={option.id === plan.id}
            onClick={() => onSelect(option.id)}
          >
            <span>{option.name}</span>
            <strong>
              {option.monthly} €<small>/mese</small>
            </strong>
          </button>
        ))}
      </div>
      <div className="plan-selector-summary" aria-live="polite">
        <span>{plan.description}</span>
        <span>
          Attivazione {plan.setup} € · canone {plan.monthly} €/mese
        </span>
      </div>
    </section>
  );
}
export function PlanComparison() {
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
                <th key={p.id}>
                  {p.name}
                  <strong>{p.monthly} €/mese</strong>
                  <small>{p.setup} € di attivazione</small>
                </th>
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
        Una sede e tre operatori. WhatsApp è simulato nella demo; consumi degli
        invii reali e servizi aggiuntivi sono separati dal canone. Lo stile
        grafico su misura e le integrazioni esterne si concordano a parte.
      </p>
      <p>
        Questi controlli permettono di confrontare le versioni dimostrative. I
        dati già inseriti rimangono disponibili passando da un pacchetto
        all’altro.
      </p>
    </div>
  );
}
