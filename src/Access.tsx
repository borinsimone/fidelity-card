import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Check, Download, Mail, QrCode, Smartphone } from "lucide-react";
import QRCode from "qrcode";
import type { Customer, Settings } from "./model.mjs";

const SESSION_KEY = "fidelity-demo-client";

export function ClientPortal({
  customers,
  settings,
  onExit,
  renderCard,
}: {
  customers: Customer[];
  settings: Settings;
  onExit: () => void;
  renderCard: (customer: Customer, onSignOut: () => void) => ReactNode;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState("");
  const [sessionId, setSessionId] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) || "";
    } catch {
      return "";
    }
  });
  const customer = customers.find((c) => c.id === sessionId);
  const pending = customers.find((c) => c.id === pendingId);

  function submit(e: FormEvent) {
    e.preventDefault();
    const match = customers.find(
      (c) => c.email && c.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!match) {
      setError(
        "Nessuna carta demo associata a questa email. Prova con sofia@example.com oppure crea un cliente dal pannello.",
      );
      return;
    }
    setError("");
    setPendingId(match.id);
  }
  function signOut() {
    setSessionId("");
    setPendingId("");
    setEmail("");
    setError("");
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* The demo can run without storage. */
    }
  }
  function openDemoLink() {
    if (!pending) return;
    setSessionId(pending.id);
    try {
      sessionStorage.setItem(SESSION_KEY, pending.id);
    } catch {
      /* The session remains in memory. */
    }
  }

  return (
    <div className="client-page portal-page">
      <div className="portal-demo-header">
        <span className="demo-pill">DEMO CLIENTE</span>
        <button className="text-btn" onClick={onExit}>
          Torna al pannello demo
        </button>
      </div>
      {customer ? (
        renderCard(customer, signOut)
      ) : (
        <section
          className="portal-panel"
          aria-label="Accesso alla carta cliente"
        >
          <div className="portal-shop">
            <span
              className="shop-monogram"
              style={{ background: settings.accent }}
            >
              {settings.initials}
            </span>
            <span>{settings.name}</span>
          </div>
          {pending ? (
            <>
              <span className="portal-illustration">
                <Mail size={33} strokeWidth={1.5} />
              </span>
              <span className="eyebrow">ACCESSO DIMOSTRATIVO</span>
              <h1>
                Un link.
                <br />
                La tua carta.
              </h1>
              <p>
                Nel servizio reale, riceverai un link personale all’indirizzo{" "}
                <strong>{email.trim().toLowerCase()}</strong>. Aprendolo, potrai
                vedere i tuoi timbri senza una password.
              </p>
              <div className="portal-simulation">
                <Check size={18} />
                <p>
                  In questa demo non inviamo email. Usa il pulsante qui sotto
                  per simulare l’apertura del link.
                </p>
              </div>
              <button
                className="primary-btn portal-submit"
                onClick={openDemoLink}
              >
                Apri link dimostrativo
              </button>
              <button
                className="text-btn portal-secondary"
                onClick={() => {
                  setPendingId("");
                  setError("");
                }}
              >
                Usa un’altra email
              </button>
            </>
          ) : (
            <>
              <span className="portal-illustration">
                <SparkleMark />
              </span>
              <span className="eyebrow">LA TUA RACCOLTA, SEMPRE CON TE</span>
              <h1>
                Ogni visita
                <br />
                ti avvicina al premio<span>.</span>
              </h1>
              <p>
                Inserisci l’email associata alla carta per ricevere il tuo link
                di accesso.
              </p>
              <form onSubmit={submit}>
                <label className="field-label" htmlFor="customer-email">
                  La tua email
                </label>
                <input
                  id="customer-email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={150}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="nome@esempio.it"
                  aria-describedby="email-demo-note"
                />
                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                <button className="primary-btn portal-submit" type="submit">
                  <Mail size={17} /> Ricevi il link di accesso
                </button>
              </form>
              <div className="portal-example" id="email-demo-note">
                <span>Stai provando la demo?</span>
                <button
                  className="text-btn"
                  onClick={() => {
                    setEmail("sofia@example.com");
                    setError("");
                  }}
                >
                  Usa sofia@example.com
                </button>
              </div>
              <p className="portal-explanation">
                Non hai ancora una carta? Chiedi al personale di attivarla con
                la tua email.
              </p>
            </>
          )}
          <div className="portal-disclaimer">
            Demo con dati fittizi. Nessuna email reale e nessuna autenticazione
            di produzione.
          </div>
        </section>
      )}
      <div className="portal-powered">
        La tua prossima visita inizia qui. <strong>fidelity.</strong>
      </div>
    </div>
  );
}

function SparkleMark() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20 3C20 14 26 20 37 20C26 20 20 26 20 37C20 26 14 20 3 20C14 20 20 14 20 3Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function MerchantQr({
  url,
  onOpen,
}: {
  url: string;
  onOpen: () => void;
}) {
  const [qr, setQr] = useState("");
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, {
      width: 720,
      margin: 3,
      errorCorrectionLevel: "M",
      color: { dark: "#26332d", light: "#ffffff" },
    })
      .then((data) => {
        if (active) setQr(data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [url]);
  return (
    <section className="panel merchant-qr-panel">
      <div className="section-heading">
        <div>
          <h2>Un QR da esporre in negozio</h2>
          <p>I clienti controllano la raccolta dal proprio telefono.</p>
        </div>
      </div>
      <div className="merchant-qr-body">
        <div className="merchant-qr-image">
          {qr ? (
            <img
              src={qr}
              alt="QR del negozio per l’accesso clienti"
              width={220}
              height={220}
            />
          ) : (
            <p>
              {error
                ? "QR non disponibile. Puoi usare il link qui sotto."
                : "Preparazione QR…"}
            </p>
          )}
        </div>
        <h3>Scansiona. Accedi. Ritrova la tua carta.</h3>
        <p className="qr-subtitle">
          Dal QR alla raccolta, senza installare nulla.
        </p>
        <div className="qr-actions">
          {qr && (
            <a
              className="outline-btn"
              href={qr}
              download="fidelity-qr-clienti.png"
            >
              <Download size={17} /> Scarica QR
            </a>
          )}
          <button className="primary-btn" onClick={onOpen}>
            <Smartphone size={17} /> Prova accesso clienti
          </button>
        </div>
        <label className="field-label qr-url-label">
          Link per i clienti
          <input
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
          />
        </label>
      </div>
      <div className="qr-flow">
        <div>
          <QrCode size={20} />
          <strong>Scansiona il QR</strong>
          <p>Apre la pagina dell’attività.</p>
        </div>
        <div>
          <Mail size={20} />
          <strong>Inserisce l’email</strong>
          <p>Riceve un link di accesso.</p>
        </div>
        <div>
          <Check size={20} />
          <strong>Controlla i timbri</strong>
          <p>Vede raccolta e premio.</p>
        </div>
      </div>
      <div className="rules-note">
        <p>
          Il link via email è simulato in questa demo. I dati restano in questo
          browser. L’indirizzo localhost non è raggiungibile da un altro
          dispositivo.
        </p>
      </div>
    </section>
  );
}
