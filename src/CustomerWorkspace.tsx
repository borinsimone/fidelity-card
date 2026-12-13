import { useState } from "react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Gift,
  Smartphone,
  Pencil,
} from "lucide-react";
import type { Customer, Purchase } from "./model.mjs";
import { shopDate } from "./communications.mjs";
import "./customer-workspace.css";

type Row = {
  id: string;
  name: string;
  sku: string;
  quantity: string;
  price: string;
};
export type PurchaseDraft = {
  day: string;
  stamps: number;
  note: string;
  items: {
    name: string;
    sku: string;
    quantity: number;
    unitPriceCents: number | null;
  }[];
};
const newRow = (): Row => ({
  id: crypto.randomUUID(),
  name: "",
  sku: "",
  quantity: "1",
  price: "",
});
const money = (cents: number) =>
  new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(
    cents / 100,
  );
const date = (value: string) => new Date(value).toLocaleDateString("it-IT");

export default function CustomerWorkspace({
  customer,
  purchases,
  onBack,
  onEdit,
  onCard,
  onRedeem,
  onRegister,
}: {
  customer: Customer;
  purchases: Purchase[];
  onBack: () => void;
  onEdit: () => void;
  onCard: () => void;
  onRedeem: () => void;
  onRegister: (draft: PurchaseDraft) => void;
}) {
  const [rows, setRows] = useState<Row[]>([newRow()]);
  const [day, setDay] = useState(shopDate().slice(0, 10));
  const [stamps, setStamps] = useState(
    customer.stamps < customer.target ? "1" : "0",
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const history = purchases
    .filter((p) => p.customerId === customer.id)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  const known = history.filter((p) => p.totalCents !== null);
  const frequent = new Map<string, { name: string; quantity: number }>();
  history.forEach((p) =>
    p.items.forEach((i) => {
      const key = i.productId || i.sku || i.name.toLocaleLowerCase("it");
      const prior = frequent.get(key);
      frequent.set(key, {
        name: i.name,
        quantity: (prior?.quantity || 0) + i.quantity,
      });
    }),
  );
  function update(id: string, field: keyof Row, value: string) {
    setRows((items) =>
      items.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    );
  }
  return (
    <div className="customer-workspace">
      <div className="customer-workspace-toolbar">
        <button className="outline-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Clienti
        </button>
        <div>
          <button className="outline-btn" onClick={onEdit}>
            <Pencil size={16} /> Modifica dati
          </button>
          <button className="outline-btn" onClick={onCard}>
            <Smartphone size={16} /> Apri carta
          </button>
        </div>
      </div>
      <div className="customer-management-grid">
        <aside className="customer-record panel">
          <div className="customer-record-heading">
            <span className="avatar">
              {customer.name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")}
            </span>
            <div>
              <h2>{customer.name}</h2>
              <span>Iscritto il {date(customer.joined)}</span>
            </div>
          </div>
          <dl className="customer-contact-summary">
            <div>
              <dt>Email</dt>
              <dd>{customer.email || "Non inserita"}</dd>
            </div>
            <div>
              <dt>Telefono</dt>
              <dd>{customer.phone || "Non inserito"}</dd>
            </div>
          </dl>
          <div className="customer-loyalty-summary">
            <span>Raccolta in corso</span>
            <strong>
              {customer.stamps}
              <small> / {customer.target} timbri</small>
            </strong>
            <progress
              value={customer.stamps}
              max={customer.target}
              aria-label="Avanzamento raccolta"
            />
            <p>{customer.reward}</p>
            {customer.stamps >= customer.target && (
              <button className="primary-btn" onClick={onRedeem}>
                <Gift size={16} /> Riscatta premio
              </button>
            )}
          </div>
          <div className="customer-record-metrics">
            <div>
              <strong>{history.length}</strong>
              <span>Acquisti registrati</span>
            </div>
            <div>
              <strong>
                {money(known.reduce((sum, p) => sum + p.totalCents!, 0))}
              </strong>
              <span>Spesa con importo noto</span>
            </div>
          </div>
          <section className="customer-frequent">
            <h3>Prodotti più acquistati</h3>
            {frequent.size ? (
              <ul>
                {[...frequent.values()]
                  .sort((a, b) => b.quantity - a.quantity)
                  .slice(0, 5)
                  .map((i, index) => (
                    <li key={index}>
                      <span>{i.name}</span>
                      <strong>{i.quantity} pz</strong>
                    </li>
                  ))}
              </ul>
            ) : (
              <p>Nessun acquisto registrato.</p>
            )}
          </section>
          <dl className="customer-profile-summary">
            {[
              ["Acquisti abituali", customer.usualPurchases],
              ["Preferenze", customer.preferences],
              ["Note interne", customer.notes],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value || "Non ancora compilato"}</dd>
              </div>
            ))}
          </dl>
        </aside>
        <div className="customer-operations">
          <section className="panel purchase-editor">
            <div className="panel-heading">
              <h2>Registra acquisto</h2>
              <span className="badge">Inserimento manuale</span>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                try {
                  onRegister({
                    day,
                    stamps: Number(stamps),
                    note,
                    items: rows.map((r) => ({
                      name: r.name,
                      sku: r.sku,
                      quantity: Number(r.quantity),
                      unitPriceCents:
                        r.price === ""
                          ? null
                          : Math.round(Number(r.price) * 100),
                    })),
                  });
                  setRows([newRow()]);
                  setNote("");
                  setError("");
                  setStamps(
                    customer.stamps + Number(stamps) < customer.target
                      ? "1"
                      : "0",
                  );
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              <div className="purchase-meta">
                <label className="field-label">
                  Data acquisto
                  <input
                    aria-label="Data acquisto"
                    type="date"
                    value={day}
                    min={shopDate(customer.joined).slice(0, 10)}
                    max={shopDate().slice(0, 10)}
                    required
                    onChange={(e) => setDay(e.target.value)}
                  />
                </label>
                <label className="field-label">
                  Timbri da assegnare
                  <select
                    aria-label="Timbri da assegnare"
                    value={stamps}
                    onChange={(e) => setStamps(e.target.value)}
                  >
                    {Array.from(
                      { length: customer.target - customer.stamps + 1 },
                      (_, i) => (
                        <option key={i} value={i}>
                          {i === 0
                            ? "Nessun timbro"
                            : `${i} ${i === 1 ? "timbro" : "timbri"}`}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              </div>
              <div className="purchase-lines">
                {rows.map((row, index) => (
                  <fieldset className="purchase-line" key={row.id}>
                    <legend>Riga {index + 1}</legend>
                    <label className="field-label purchase-product">
                      Prodotto o servizio
                      <input
                        aria-label={`Prodotto o servizio ${index + 1}`}
                        value={row.name}
                        required
                        maxLength={160}
                        placeholder="Nome prodotto o servizio"
                        onChange={(e) => update(row.id, "name", e.target.value)}
                      />
                    </label>
                    <label className="field-label">
                      Codice articolo
                      <input
                        aria-label={`Codice articolo ${index + 1}`}
                        value={row.sku}
                        maxLength={100}
                        placeholder="Facoltativo"
                        onChange={(e) => update(row.id, "sku", e.target.value)}
                      />
                    </label>
                    <label className="field-label">
                      Quantità
                      <input
                        aria-label={`Quantità ${index + 1}`}
                        type="number"
                        min="1"
                        max="999"
                        step="1"
                        required
                        value={row.quantity}
                        onChange={(e) =>
                          update(row.id, "quantity", e.target.value)
                        }
                      />
                    </label>
                    <label className="field-label">
                      Prezzo unitario (€)
                      <input
                        aria-label={`Prezzo unitario ${index + 1}`}
                        type="number"
                        min="0"
                        max="1000000"
                        step="0.01"
                        value={row.price}
                        placeholder="Facoltativo"
                        onChange={(e) =>
                          update(row.id, "price", e.target.value)
                        }
                      />
                    </label>
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label={`Rimuovi riga ${index + 1}`}
                      disabled={rows.length === 1}
                      onClick={() =>
                        setRows((items) => items.filter((r) => r.id !== row.id))
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </fieldset>
                ))}
              </div>
              <button
                className="outline-btn"
                type="button"
                disabled={rows.length >= 50}
                onClick={() => setRows((items) => [...items, newRow()])}
              >
                <Plus size={16} /> Aggiungi riga
              </button>
              <label className="field-label purchase-note">
                Nota acquisto
                <textarea
                  aria-label="Nota acquisto"
                  value={note}
                  rows={2}
                  maxLength={1000}
                  placeholder="Facoltativa"
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              {customer.stamps >= customer.target && (
                <p className="inline-alert">
                  Premio disponibile. Puoi registrare l’acquisto senza timbri
                  oppure riscattare prima il premio.
                </p>
              )}
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <div className="purchase-save">
                <span>
                  {rows.every((r) => r.price !== "")
                    ? `Totale: ${money(rows.reduce((sum, r) => sum + Math.round(Number(r.price) * 100) * Number(r.quantity), 0))}`
                    : "Importo non completo"}
                </span>
                <button className="primary-btn" type="submit">
                  Salva acquisto e timbri
                </button>
              </div>
            </form>
          </section>
          <section className="panel purchase-history">
            <div className="panel-heading">
              <h2>Storico acquisti</h2>
              <span className="badge">{history.length}</span>
            </div>
            {history.length ? (
              history.map((p) => (
                <details className="purchase-history-item" key={p.id}>
                  <summary>
                    <span>
                      <strong>{date(p.occurredAt)}</strong>
                      <small>
                        {p.items
                          .map((i) => `${i.quantity} × ${i.name}`)
                          .join(" · ")}
                      </small>
                    </span>
                    <span>
                      <strong>
                        {p.totalCents === null
                          ? "Importo non indicato"
                          : money(p.totalCents)}
                      </strong>
                      <small>+{p.stampsAwarded} timbri</small>
                    </span>
                  </summary>
                  <div className="purchase-history-body">
                    <table>
                      <thead>
                        <tr>
                          <th>Prodotto / servizio</th>
                          <th>Quantità</th>
                          <th>Prezzo unitario</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.items.map((i, index) => (
                          <tr key={index}>
                            <td>
                              {i.name}
                              {i.sku && <small>Cod. {i.sku}</small>}
                            </td>
                            <td>{i.quantity}</td>
                            <td>
                              {i.unitPriceCents === null
                                ? "—"
                                : money(i.unitPriceCents)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {p.note && <p>{p.note}</p>}
                    <small>
                      Origine:{" "}
                      {p.source.system === "manual"
                        ? "Inserimento manuale"
                        : p.source.system}
                      {p.source.externalId && ` · ${p.source.externalId}`}
                    </small>
                  </div>
                </details>
              ))
            ) : (
              <div className="purchase-empty">
                Gli acquisti registrati appariranno qui con prodotti e timbri
                assegnati.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
