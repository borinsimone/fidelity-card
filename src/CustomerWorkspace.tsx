import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Gift,
  Smartphone,
  Pencil,
  X,
  ChevronDown,
} from "lucide-react";
import type { Customer, Purchase } from "./model.mjs";
import { shopDate } from "./communications.mjs";
import "./customer-workspace.css";
import CustomerAnalytics from "./CustomerAnalytics";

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
  const [editing, setEditing] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (editing) {
      drawer.current?.showModal();
      drawer.current
        ?.querySelector<HTMLInputElement>(
          'input[aria-label="Prodotto o servizio 1"]',
        )
        ?.focus();
    } else drawer.current?.close();
  }, [editing]);
  const [rows, setRows] = useState<Row[]>(() => [newRow()]);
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
  function openPurchase() {
    if (rows.every((row) => !row.name && !row.price && !row.sku) && !note)
      setStamps(customer.stamps < customer.target ? "1" : "0");
    setEditing(true);
  }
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
          <button className="primary-btn" onClick={openPurchase}>
            <Plus size={16} /> Nuovo acquisto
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
              <h2>Dati cliente</h2>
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
        </aside>
        <div className="customer-operations">
          <CustomerAnalytics purchases={history} />
          <dialog
            ref={drawer}
            className="purchase-drawer purchase-editor"
            aria-labelledby="purchase-drawer-title"
            onCancel={(event) => {
              event.preventDefault();
              setEditing(false);
            }}
          >
            <div className="purchase-drawer-heading">
              <div>
                <h2 id="purchase-drawer-title">Registra acquisto</h2>
                <p>{customer.name}</p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Chiudi nuovo acquisto"
                onClick={() => setEditing(false)}
              >
                <X size={20} />
              </button>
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
                  setEditing(false);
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
              <datalist id="customer-product-suggestions">
                {[
                  ...new Set(
                    history.flatMap((purchase) =>
                      purchase.items.map((item) => item.name),
                    ),
                  ),
                ].map((name) => (
                  <option value={name} key={name} />
                ))}
              </datalist>
              <div className="purchase-lines">
                {rows.map((row, index) => (
                  <fieldset className="purchase-line" key={row.id}>
                    <legend>Riga {index + 1}</legend>
                    <label className="field-label purchase-product">
                      Prodotto o servizio
                      <input
                        aria-label={`Prodotto o servizio ${index + 1}`}
                        value={row.name}
                        list="customer-product-suggestions"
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
                    : rows.some((r) => r.price !== "")
                      ? "Totale da completare"
                      : "Importo facoltativo"}
                </span>
                <button className="primary-btn" type="submit">
                  Salva acquisto e timbri
                </button>
              </div>
            </form>
          </dialog>
          <section className="panel purchase-history">
            <div className="panel-heading">
              <h2>Storico acquisti</h2>
              <span className="badge">{history.length}</span>
            </div>
            {history.length ? (
              history.map((p) => {
                const quantity = p.items.reduce(
                  (sum, item) => sum + item.quantity,
                  0,
                );
                return (
                  <details className="purchase-history-item" key={p.id}>
                    <summary>
                      <span className="purchase-history-date">
                        {date(p.occurredAt)}
                      </span>
                      <span className="purchase-history-description">
                        <strong>
                          {p.items
                            .map((item) => `${item.quantity} × ${item.name}`)
                            .join(" · ")}
                        </strong>
                        <small>
                          {quantity} {quantity === 1 ? "articolo" : "articoli"}{" "}
                          · +{p.stampsAwarded}{" "}
                          {p.stampsAwarded === 1 ? "timbro" : "timbri"}
                        </small>
                      </span>
                      <span className="purchase-history-total">
                        <strong>
                          {p.totalCents === null
                            ? "Importo non indicato"
                            : money(p.totalCents)}
                        </strong>
                      </span>
                      <ChevronDown
                        size={16}
                        className="purchase-history-chevron"
                      />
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
                          {p.items.map((item, index) => (
                            <tr key={index}>
                              <td>
                                {item.name}
                                {item.sku && <small>Cod. {item.sku}</small>}
                              </td>
                              <td>{item.quantity}</td>
                              <td>
                                {item.unitPriceCents === null
                                  ? "—"
                                  : money(item.unitPriceCents)}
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
                      </small>
                    </div>
                  </details>
                );
              })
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
