import { useState } from "react";
import type { Purchase } from "./model.mjs";
import { shopDate } from "./communications.mjs";
const euro = (cents: number) =>
  new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(
    cents / 100,
  );

export default function CustomerAnalytics({
  purchases,
}: {
  purchases: Purchase[];
}) {
  const [months, setMonths] = useState(6);
  const [metric, setMetric] = useState<"spend" | "count">("spend");
  const [highlight, setHighlight] = useState<string | null>(null);
  const today = shopDate().slice(0, 10);
  const [year, month] = today.split("-").map(Number);
  const buckets = Array.from({ length: months }, (_, index) => {
    const date = new Date(Date.UTC(year, month - months + index, 1));
    const key = date.toISOString().slice(0, 7);
    const sales = purchases.filter(
      (p) => shopDate(p.occurredAt).slice(0, 7) === key,
    );
    return {
      key,
      short: new Intl.DateTimeFormat("it-IT", {
        month: "short",
        timeZone: "UTC",
      }).format(date),
      label: new Intl.DateTimeFormat("it-IT", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(date),
      count: sales.length,
      spend: sales.reduce((sum, p) => sum + (p.totalCents ?? 0), 0),
      unknown: sales.filter((p) => p.totalCents === null).length,
    };
  });
  const selected =
    buckets.find((b) => b.key === highlight) ??
    [...buckets].reverse().find((b) => b.count > 0) ??
    buckets[buckets.length - 1];
  const max = Math.max(1, ...buckets.map((b) => b[metric]));
  const period = purchases.filter((p) => {
    const key = shopDate(p.occurredAt).slice(0, 7);
    return key >= buckets[0].key && key <= buckets[buckets.length - 1].key;
  });
  const products = new Map<string, { name: string; quantity: number }>();
  period.forEach((p) =>
    p.items.forEach((item) => {
      const key = item.productId
        ? `id:${item.productId}`
        : item.sku
          ? `sku:${item.sku}`
          : `name:${item.name.trim().toLocaleLowerCase("it")}`;
      products.set(key, {
        name: item.name,
        quantity: (products.get(key)?.quantity ?? 0) + item.quantity,
      });
    }),
  );
  const ranking = [...products.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);
  const totalCount = buckets.reduce((sum, b) => sum + b.count, 0);
  const totalSpend = buckets.reduce((sum, b) => sum + b.spend, 0);
  const unknownCount = buckets.reduce((sum, b) => sum + b.unknown, 0);
  return (
    <section
      className="customer-analytics"
      aria-label="Statistiche acquisti cliente"
    >
      <div className="analytics-heading">
        <div>
          <h2>Analisi acquisti</h2>
          <p>
            {totalCount} acquisti · {euro(totalSpend)} di spesa registrata
          </p>
        </div>
        <label>
          Periodo
          <select
            aria-label="Periodo statistiche"
            value={months}
            onChange={(event) => {
              setMonths(Number(event.target.value));
              setHighlight(null);
            }}
          >
            <option value={3}>Ultimi 3 mesi</option>
            <option value={6}>Ultimi 6 mesi</option>
            <option value={12}>Ultimi 12 mesi</option>
          </select>
        </label>
      </div>
      <div className="analytics-grid">
        <section
          className="panel analytics-trend"
          aria-label="Andamento acquisti"
        >
          <div className="analytics-card-heading">
            <h3>Andamento nel tempo</h3>
            <div
              className="analytics-switch"
              role="group"
              aria-label="Metrica del grafico"
            >
              <button
                type="button"
                aria-pressed={metric === "spend"}
                onClick={() => setMetric("spend")}
              >
                Spesa
              </button>
              <button
                type="button"
                aria-pressed={metric === "count"}
                onClick={() => setMetric("count")}
              >
                Acquisti
              </button>
            </div>
          </div>
          <div className="analytics-current" aria-live="polite">
            <span>{selected.label}</span>
            <strong>
              {metric === "spend"
                ? euro(selected.spend)
                : `${selected.count} acquisti`}
            </strong>
            <small>
              {selected.count} acquisti · {euro(selected.spend)}
              {selected.unknown > 0
                ? ` · ${selected.unknown} senza importo`
                : ""}
            </small>
          </div>
          <div
            className="analytics-bars"
            role="group"
            aria-label={
              metric === "spend" ? "Spesa mensile" : "Numero acquisti mensili"
            }
          >
            {buckets.map((bucket) => (
              <button
                type="button"
                key={bucket.key}
                className={selected.key === bucket.key ? "selected" : ""}
                aria-label={`${bucket.label}: ${bucket.count} acquisti, ${euro(bucket.spend)} di spesa nota`}
                aria-pressed={selected.key === bucket.key}
                onClick={() => setHighlight(bucket.key)}
                onFocus={() => setHighlight(bucket.key)}
                onMouseEnter={() => setHighlight(bucket.key)}
              >
                <span className="analytics-bar-track">
                  <span
                    className="analytics-bar-fill"
                    style={{ height: `${(bucket[metric] / max) * 100}%` }}
                  />
                </span>
                <span className="analytics-month">{bucket.short}</span>
              </button>
            ))}
          </div>
          {totalCount === 0 && (
            <p className="analytics-footnote">
              Nessun acquisto nel periodo selezionato.
            </p>
          )}
          {unknownCount > 0 && (
            <p className="analytics-footnote">
              {unknownCount}{" "}
              {unknownCount === 1
                ? "acquisto senza importo escluso"
                : "acquisti senza importo esclusi"}{" "}
              dal calcolo della spesa.
            </p>
          )}
        </section>
        <section
          className="panel customer-frequent analytics-products"
          aria-label="Prodotti più acquistati"
        >
          <div className="analytics-card-heading">
            <h3>Prodotti più acquistati</h3>
            <span>Quantità nel periodo</span>
          </div>
          {ranking.length > 0 ? (
            <ol>
              {ranking.map((product, index) => (
                <li key={index}>
                  <div>
                    <span title={product.name}>{product.name}</span>
                    <strong>{product.quantity} pz</strong>
                  </div>
                  <div className="analytics-product-track">
                    <span
                      style={{
                        width: `${(product.quantity / ranking[0].quantity) * 100}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="analytics-no-products">
              I prodotti compariranno dopo la registrazione di un acquisto nel
              periodo.
            </p>
          )}
        </section>
      </div>
    </section>
  );
}
