import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Activity,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Ellipsis,
  ExternalLink,
  Gift,
  LayoutDashboard,
  Menu,
  Minus,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Settings2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stamp,
  Users,
  X,
} from "lucide-react";
import QRCode from "qrcode";
import {
  accents,
  addCustomer,
  changeStamp,
  createDemo,
  isValidState,
  redeemReward,
  STORAGE_KEY,
  updateSettings,
  type State,
  type Customer,
  type Settings,
} from "./model.mjs";

type Page = "overview" | "customers" | "rewards" | "appearance" | "activity";
type Modal =
  | { type: "add" | "reset" | "help" }
  | { type: "remove" | "redeem" | "customer"; id: string }
  | null;
const navigation = [
  { id: "overview", label: "Panoramica", icon: LayoutDashboard },
  { id: "customers", label: "Clienti", icon: Users },
  { id: "rewards", label: "Premio e raccolta", icon: Gift },
  { id: "appearance", label: "La tua carta", icon: Palette },
  { id: "activity", label: "Attività", icon: Activity },
] as const;
const initials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const dateLabel = (at: string) =>
  new Date(at).toLocaleString("it-IT", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
const cardUrl = (id: string) => {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("view", "card");
  url.searchParams.set("client", id);
  return url.toString();
};

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "compact" : ""}`}>
      <span className="brand-symbol" aria-hidden="true">
        f<span />
      </span>
      {!compact && (
        <span>
          fidelity<span className="brand-period">.</span>
        </span>
      )}
    </div>
  );
}

function LoyaltyCard({
  customer,
  settings,
}: {
  customer: Customer;
  settings: Settings;
}) {
  return (
    <div
      className={`loyalty-card ${settings.style}`}
      style={{ "--card-accent": settings.accent } as CSSProperties}
    >
      <div className="card-orbit orbit-one" />
      <div className="card-orbit orbit-two" />
      <div className="card-brand">
        <span className="shop-monogram">{settings.initials}</span>
        <span>
          {settings.name}
          <small>LA TUA CARTA FEDELTÀ</small>
        </span>
        <Sparkles size={21} />
      </div>
      <div className="card-progress">
        <span>{customer.stamps.toString().padStart(2, "0")}</span>
        <div>
          timbri raccolti<small>su {customer.target} per il tuo premio</small>
        </div>
      </div>
      <div
        className="stamp-grid"
        style={{
          gridTemplateColumns: `repeat(${customer.target <= 8 ? 4 : customer.target === 9 ? 3 : 4}, 1fr)`,
        }}
        aria-label={`${customer.stamps} timbri su ${customer.target}`}
      >
        {Array.from({ length: customer.target }, (_, i) => (
          <span
            className={`stamp ${i < customer.stamps ? "filled" : ""}`}
            key={i}
          >
            {i < customer.stamps ? (
              <Sparkles size={22} strokeWidth={1.6} />
            ) : (
              <span>{i + 1}</span>
            )}
          </span>
        ))}
      </div>
      <div className="card-bottom">
        <span>{customer.name}</span>
        <span>MEMBER</span>
      </div>
    </div>
  );
}

function CustomerExperience({
  customer,
  settings,
  standalone = false,
  onBack,
}: {
  customer: Customer;
  settings: Settings;
  standalone?: boolean;
  onBack?: () => void;
}) {
  const [qr, setQr] = useState("");
  const [qrError, setQrError] = useState(false);
  const ready = customer.stamps >= customer.target;
  useEffect(() => {
    let active = true;
    setQrError(false);
    QRCode.toDataURL(cardUrl(customer.id), {
      width: 220,
      margin: 1,
      color: { dark: "#26332d", light: "#ffffff" },
      errorCorrectionLevel: "M",
    })
      .then((value) => {
        if (active) setQr(value);
      })
      .catch(() => {
        if (active) setQrError(true);
      });
    return () => {
      active = false;
    };
  }, [customer.id]);
  return (
    <div className={`customer-experience ${standalone ? "standalone" : ""}`}>
      {standalone && (
        <div className="customer-topbar">
          <Brand />
          <button
            className="icon-btn"
            onClick={onBack}
            aria-label="Torna al pannello"
          >
            <X size={20} />
          </button>
        </div>
      )}
      <div className="customer-welcome">
        <span className="eyebrow">
          BENTORNATO, {customer.name.split(" ")[0].toUpperCase()}
        </span>
        <h2>
          Ogni visita
          <br />
          vale qualcosa<span>.</span>
        </h2>
        <p>Un piccolo gesto. Un motivo per tornare.</p>
      </div>
      <LoyaltyCard customer={customer} settings={settings} />
      <div className={`reward-progress ${ready ? "ready" : ""}`}>
        <span className="reward-icon">
          {ready ? <Check size={19} /> : <Gift size={19} />}
        </span>
        <div>
          <strong>
            {ready
              ? "Il tuo premio ti aspetta!"
              : `Ancora ${customer.target - customer.stamps} ${customer.target - customer.stamps === 1 ? "timbro" : "timbri"} al premio`}
          </strong>
          <p>{customer.reward}</p>
        </div>
      </div>
      <div className="customer-qr">
        {qr ? (
          <img
            src={qr}
            width={110}
            height={110}
            alt="Codice QR dimostrativo della carta cliente"
          />
        ) : (
          <div className="qr-loading">
            {qrError ? "QR non disponibile" : "Preparazione QR…"}
          </div>
        )}
        <div>
          <strong>La tua carta, sempre con te.</strong>
          <p>
            Mostra il codice al personale
            <br />
            per raccogliere un timbro.
          </p>
          <span className="member-id">
            ID · {customer.id.slice(0, 8).toUpperCase()}
          </span>
        </div>
      </div>
      <p className="consumer-disclaimer">
        <ShieldCheck size={13} /> Demo con dati fittizi · Nessun premio reale
      </p>
      {standalone && (
        <div className="demo-device-note">
          Questa demo salva i dati soltanto in questo browser. Il QR apre la
          carta dimostrativa; non assegna timbri.
        </div>
      )}
    </div>
  );
}

function Dialog({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => {
      d?.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="dialog-header">
        <h2>{title}</h2>
        <button
          className="icon-btn"
          onClick={onClose}
          aria-label="Chiudi finestra"
        >
          <X size={21} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

function CustomersTable({
  customers,
  selected,
  onSelect,
  onStamp,
  onRemove,
  onRedeem,
  onDetails,
}: {
  customers: Customer[];
  selected: string;
  onSelect: (id: string) => void;
  onStamp: (id: string) => void;
  onRemove: (id: string) => void;
  onRedeem: (id: string) => void;
  onDetails: (id: string) => void;
}) {
  return (
    <div className="table-scroll">
      <table className="customers-table">
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Raccolta</th>
            <th>Stato</th>
            <th>
              <span className="sr-only">Azioni</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c, i) => (
            <tr key={c.id} className={selected === c.id ? "selected-row" : ""}>
              <td>
                <button
                  className="customer-name"
                  onClick={() => onSelect(c.id)}
                  aria-label={`Mostra la carta di ${c.name}`}
                >
                  <span className={`avatar avatar-${i % 4}`}>
                    {initials(c.name)}
                  </span>
                  <span>
                    {c.name}
                    <small>{c.email || "Carta senza email"}</small>
                  </span>
                </button>
              </td>
              <td>
                <div className="mini-progress">
                  <span className="mini-dots" aria-hidden="true">
                    {Array.from({ length: c.target }, (_, j) => (
                      <i className={j < c.stamps ? "full" : ""} key={j} />
                    ))}
                  </span>
                  <span>
                    {c.stamps}
                    <span className="muted">/{c.target}</span>
                  </span>
                </div>
              </td>
              <td>
                <span
                  className={`badge ${c.stamps >= c.target ? "badge-ready" : ""}`}
                >
                  {c.stamps >= c.target ? "Premio pronto" : "In raccolta"}
                </span>
              </td>
              <td>
                <div className="table-actions">
                  <button
                    className="icon-btn remove-stamp"
                    disabled={c.stamps === 0}
                    onClick={() => onRemove(c.id)}
                    aria-label={`Rimuovi un timbro a ${c.name}`}
                  >
                    <Minus size={15} />
                  </button>
                  {c.stamps >= c.target ? (
                    <button
                      className="small-btn redeem-btn"
                      onClick={() => onRedeem(c.id)}
                    >
                      <Gift size={14} /> Riscatta
                    </button>
                  ) : (
                    <button
                      className="small-btn"
                      onClick={() => onStamp(c.id)}
                      aria-label={`Aggiungi un timbro a ${c.name}`}
                    >
                      <Plus size={14} /> Timbro
                    </button>
                  )}
                  <button
                    className="icon-btn"
                    onClick={() => onDetails(c.id)}
                    aria-label={`Dettagli di ${c.name}`}
                  >
                    <Ellipsis size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {customers.length === 0 && (
        <div className="empty-state">
          <Search size={28} />
          <h3>Nessun cliente trovato</h3>
          <p>Prova un altro nome o indirizzo email.</p>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [storageWarning, setStorageWarning] = useState("");
  const [state, setState] = useState<State>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (isValidState(parsed)) return parsed;
      }
    } catch {
      /* Start with demo data when storage is not available. */
    }
    return createDemo();
  });
  const [page, setPage] = useState<Page>("overview");
  const [selectedId, setSelectedId] = useState(
    () => new URLSearchParams(location.search).get("client") || "sofia",
  );
  const [clientView, setClientView] = useState(
    () => new URLSearchParams(location.search).get("view") === "card",
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [draft, setDraft] = useState<Settings>(state.settings);
  const selected =
    state.customers.find((c) => c.id === selectedId) || state.customers[0];
  const activeSettings = page === "appearance" ? draft : state.settings;
  const previewSettings = activeSettings;
  const previewCustomer =
    page === "rewards"
      ? {
          ...selected,
          target: draft.target,
          reward: draft.reward,
          stamps: Math.min(selected.stamps, draft.target),
        }
      : selected;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageWarning("");
    } catch {
      setStorageWarning(
        "Il browser non consente il salvataggio: le modifiche dureranno fino alla chiusura di questa pagina.",
      );
    }
  }, [state]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const data: unknown = JSON.parse(e.newValue);
          if (isValidState(data)) {
            setState(data);
            setDraft(data.settings);
          }
        } catch {
          /* Ignore malformed data from another tab. */
        }
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);
  useEffect(() => {
    const handler = () => {
      const params = new URLSearchParams(location.search);
      setClientView(params.get("view") === "card");
      if (params.get("client")) setSelectedId(params.get("client")!);
    };
    window.addEventListener("popstate", handler);
    return () => window.removeEventListener("popstate", handler);
  }, []);

  function navigate(next: Page) {
    setPage(next);
    setSearch("");
    setFilter("all");
    setError("");
    setDraft(state.settings);
    setMobileMenu(false);
  }
  function openModal(next: Modal) {
    setError("");
    setModal(next);
  }
  function apply(action: () => State, message: string, close = false) {
    try {
      const next = action();
      setState(next);
      if (close) setModal(null);
      setError("");
      setToast(message);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Operazione non riuscita.");
      return false;
    }
  }
  function openClient() {
    const url = new URL(cardUrl(selected.id));
    history.pushState(null, "", url);
    setClientView(true);
    window.scrollTo(0, 0);
  }
  function backToPanel() {
    const url = new URL(location.href);
    url.search = "";
    history.pushState(null, "", url);
    setClientView(false);
  }
  function addSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const next = addCustomerSafe(String(f.get("name")), String(f.get("email")));
    if (next) setSelectedId(next.customers[0].id);
  }
  function addCustomerSafe(name: string, email: string) {
    try {
      const next = addCustomer(state, name, email);
      setState(next);
      setModal(null);
      setToast("Cliente aggiunto. La sua carta è pronta.");
      return next;
    } catch (e) {
      setError((e as Error).message);
      return null;
    }
  }
  function saveSettings(e: FormEvent) {
    e.preventDefault();
    if (apply(() => updateSettings(state, draft), "Impostazioni salvate."))
      setDraft({ ...draft });
  }
  const filtered = state.customers.filter(
    (c) =>
      `${c.name} ${c.email}`
        .toLocaleLowerCase("it")
        .includes(search.toLocaleLowerCase("it")) &&
      (filter === "all" ||
        (filter === "ready" ? c.stamps >= c.target : c.stamps < c.target)),
  );
  const readyCount = state.customers.filter((c) => c.stamps >= c.target).length;
  const totalStamps = state.customers.reduce((sum, c) => sum + c.stamps, 0);
  const redeemedCount = state.movements.filter(
    (m) => m.type === "reward",
  ).length;
  const modalCustomer =
    modal && "id" in modal
      ? state.customers.find((c) => c.id === modal.id)
      : null;

  if (clientView && !state.customers.some((c) => c.id === selectedId))
    return (
      <div className="client-page">
        <div className="standalone missing-card">
          <Brand />
          <h1>Carta non disponibile</h1>
          <p>
            Questa carta dimostrativa non è presente in questo browser. Le carte
            create nella demo restano sul dispositivo in cui sono state
            aggiunte.
          </p>
          <button className="primary-btn" onClick={backToPanel}>
            Torna alla demo
          </button>
        </div>
      </div>
    );

  if (clientView)
    return (
      <div className="client-page">
        <div className="client-demo-label">
          <span className="demo-pill">DEMO</span> Esperienza del cliente
        </div>
        {selected && (
          <CustomerExperience
            customer={selected}
            settings={state.settings}
            standalone
            onBack={backToPanel}
          />
        )}
        <div className="client-powered">
          Una relazione che continua. <Brand />
        </div>
      </div>
    );

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Vai al contenuto
      </a>
      {mobileMenu && (
        <button
          className="sidebar-backdrop"
          aria-label="Chiudi menu"
          onClick={() => setMobileMenu(false)}
        />
      )}
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="sidebar-brand">
          <Brand />
          <span className="workspace-label">IL TUO SPAZIO</span>
        </div>
        <button
          className="shop-selector"
          onClick={() => navigate("appearance")}
        >
          <span className="shop-avatar">{state.settings.initials}</span>
          <span>
            {state.settings.name}
            <small>Pannello negoziante</small>
          </span>
          <Settings2 size={16} />
        </button>
        <nav aria-label="Navigazione principale">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "active" : ""}
              aria-current={page === item.id ? "page" : undefined}
              onClick={() => navigate(item.id)}
            >
              <item.icon size={19} strokeWidth={1.7} />
              {item.label}
              {item.id === "customers" && (
                <span className="nav-count">{state.customers.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-note">
            <Sparkles size={21} />
            <strong>Immaginala tua.</strong>
            <p>
              La tua identità, la tua carta.
              <br />
              Prova a personalizzarla.
            </p>
            <button onClick={() => navigate("appearance")}>
              Personalizza la demo <Plus size={14} />
            </button>
          </div>
          <button
            className="sidebar-help"
            onClick={() => openModal({ type: "help" })}
          >
            <CircleHelp size={18} /> Come funziona
          </button>
          <div className="account">
            <span className="account-avatar">T</span>
            <span>
              Il titolare<small>Accesso dimostrativo</small>
            </span>
            <span className="account-status" title="Demo locale" />
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-btn mobile-menu"
              onClick={() => setMobileMenu(true)}
              aria-label="Apri menu"
            >
              <Menu size={21} />
            </button>
            <span>Il tuo spazio</span>
            <ChevronRight size={14} />
            <strong>{navigation.find((n) => n.id === page)?.label}</strong>
          </div>
          <div className="topbar-actions">
            <span className="demo-pill">DEMO INTERATTIVA</span>
            <button
              className="icon-btn reset-btn"
              onClick={() => openModal({ type: "reset" })}
              aria-label="Ripristina demo"
              title="Ripristina demo"
            >
              <RotateCcw size={17} />
            </button>
            <button
              className="outline-btn client-view-btn"
              aria-label="Vista cliente"
              title="Vista cliente"
              onClick={openClient}
            >
              <Smartphone size={16} />
              <span>Vista cliente</span>
              <ExternalLink size={14} />
            </button>
          </div>
        </header>
        <main id="main" className="main-content">
          {storageWarning && (
            <div className="inline-alert" role="alert">
              {storageWarning}
            </div>
          )}
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {page === "overview"
                  ? "PICCOLI GESTI, RELAZIONI CHE RESTANO"
                  : "TUTTO SOTTO CONTROLLO"}
              </div>
              <h1>
                {
                  {
                    overview: (
                      <>
                        La prossima visita
                        <br className="heading-break" /> inizia qui
                        <span>.</span>
                      </>
                    ),
                    customers: (
                      <>
                        Le persone, prima di tutto<span>.</span>
                      </>
                    ),
                    rewards: (
                      <>
                        Un motivo in più per tornare<span>.</span>
                      </>
                    ),
                    appearance: (
                      <>
                        Una carta che parla di te<span>.</span>
                      </>
                    ),
                    activity: (
                      <>
                        Ogni gesto, al posto giusto<span>.</span>
                      </>
                    ),
                  }[page]
                }
              </h1>
              <p>
                {
                  {
                    overview:
                      "Accogli i tuoi clienti. Al resto pensa la tua carta fedeltà.",
                    customers:
                      "Una carta per ciascuno, una relazione da coltivare.",
                    rewards:
                      "Scegli cosa regalare e rendi speciale ogni traguardo.",
                    appearance:
                      "Il tuo nome, i tuoi colori. Il tuo modo di dire grazie.",
                    activity:
                      "Timbri, premi e correzioni: lo storico della tua attività.",
                  }[page]
                }
              </p>
            </div>
            {(page === "overview" || page === "customers") && (
              <button
                className="primary-btn add-customer-btn"
                onClick={() => openModal({ type: "add" })}
              >
                <Plus size={18} /> Aggiungi cliente
              </button>
            )}
          </div>
          <div className="workspace-grid">
            <div className="workspace-main">
              {page === "overview" && (
                <>
                  <section
                    className="stats-grid"
                    aria-label="Riepilogo attività"
                  >
                    <div className="stat-card">
                      <span className="stat-icon">
                        <Users size={20} />
                      </span>
                      <span>Clienti iscritti</span>
                      <strong>
                        {state.customers.length.toString().padStart(2, "0")}
                      </strong>
                      <small>La tua community cresce</small>
                    </div>
                    <div className="stat-card">
                      <span className="stat-icon">
                        <Stamp size={20} />
                      </span>
                      <span>Timbri sulle carte</span>
                      <strong>{totalStamps}</strong>
                      <small>Nelle raccolte in corso</small>
                    </div>
                    <div className="stat-card">
                      <span className="stat-icon">
                        <Gift size={20} />
                      </span>
                      <span>Premi disponibili</span>
                      <strong>{readyCount.toString().padStart(2, "0")}</strong>
                      <small>
                        {redeemedCount}{" "}
                        {redeemedCount === 1
                          ? "premio riscattato"
                          : "premi riscattati"}
                      </small>
                    </div>
                  </section>
                  <section className="panel customer-panel">
                    <div className="section-heading">
                      <div>
                        <h2>I tuoi clienti</h2>
                        <p>Un timbro oggi. Una visita domani.</p>
                      </div>
                      <button
                        className="text-btn"
                        onClick={() => navigate("customers")}
                      >
                        Vedi tutti <ChevronRight size={16} />
                      </button>
                    </div>
                    <CustomersTable
                      customers={state.customers.slice(0, 4)}
                      selected={selected.id}
                      onSelect={setSelectedId}
                      onStamp={(id) =>
                        apply(
                          () => changeStamp(state, id, 1),
                          "Timbro aggiunto alla carta.",
                        )
                      }
                      onRemove={(id) => openModal({ type: "remove", id })}
                      onRedeem={(id) => openModal({ type: "redeem", id })}
                      onDetails={(id) => openModal({ type: "customer", id })}
                    />
                    <div className="table-footer">
                      <span>
                        <span className="selection-dot" /> Seleziona un cliente
                        per vedere la sua carta
                      </span>
                      <span>{state.customers.length} clienti</span>
                    </div>
                  </section>
                  <div className="overview-bottom">
                    <section className="campaign-panel">
                      <span className="campaign-icon">
                        <Gift size={24} strokeWidth={1.5} />
                      </span>
                      <div className="eyebrow">IL TUO PREMIO ATTIVO</div>
                      <h2>{state.settings.reward}</h2>
                      <p>
                        {state.settings.target} timbri. Un piccolo grazie che
                        conta.
                      </p>
                      <button
                        className="outline-btn"
                        onClick={() => navigate("rewards")}
                      >
                        Gestisci il premio <Settings2 size={15} />
                      </button>
                      <div className="campaign-decoration" aria-hidden="true">
                        <Sparkles />
                      </div>
                    </section>
                    <section className="personalize-panel">
                      <span className="eyebrow">FATTA PER TE</span>
                      <h2>
                        La tua identità.
                        <br />
                        Sempre in tasca.
                      </h2>
                      <p>
                        Trasforma una semplice carta in un’esperienza tutta tua.
                      </p>
                      <button
                        className="text-btn"
                        onClick={() => navigate("appearance")}
                      >
                        Disegna la tua carta <Palette size={16} />
                      </button>
                      <div className="color-dots" aria-hidden="true">
                        {accents.map((a) => (
                          <i key={a} style={{ background: a }} />
                        ))}
                      </div>
                    </section>
                  </div>
                  <section className="recent-activity">
                    <div className="section-heading">
                      <h2>Ultime attività</h2>
                      <button
                        className="text-btn"
                        onClick={() => navigate("activity")}
                      >
                        Storico completo <ChevronRight size={16} />
                      </button>
                    </div>
                    {state.movements.slice(0, 2).map((m) => (
                      <div className="activity-row" key={m.id}>
                        <span className={`activity-icon ${m.type}`}>
                          {m.type === "reward" ? (
                            <Gift size={16} />
                          ) : m.type === "customer" ? (
                            <Users size={16} />
                          ) : (
                            <Stamp size={16} />
                          )}
                        </span>
                        <div>
                          <strong>{m.customer}</strong>
                          <p>{m.label}</p>
                        </div>
                        <time dateTime={m.at}>{dateLabel(m.at)}</time>
                      </div>
                    ))}
                  </section>
                </>
              )}
              {page === "customers" && (
                <section className="panel">
                  <div className="section-heading">
                    <div>
                      <h2>
                        Tutte le carte{" "}
                        <span className="count-pill">
                          {state.customers.length}
                        </span>
                      </h2>
                      <p>Gestisci timbri e premi dei tuoi clienti.</p>
                    </div>
                  </div>
                  <div className="table-toolbar">
                    <label className="search-field">
                      <Search size={18} />
                      <input
                        type="search"
                        placeholder="Cerca nome o email…"
                        aria-label="Cerca clienti per nome o email"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </label>
                    <div className="select-wrap">
                      <select
                        aria-label="Filtra clienti per stato"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                      >
                        <option value="all">Tutte le carte</option>
                        <option value="ready">Premio pronto</option>
                        <option value="collecting">In raccolta</option>
                      </select>
                      <ChevronDown size={15} />
                    </div>
                  </div>
                  <CustomersTable
                    customers={filtered}
                    selected={selected.id}
                    onSelect={setSelectedId}
                    onStamp={(id) =>
                      apply(
                        () => changeStamp(state, id, 1),
                        "Timbro aggiunto alla carta.",
                      )
                    }
                    onRemove={(id) => openModal({ type: "remove", id })}
                    onRedeem={(id) => openModal({ type: "redeem", id })}
                    onDetails={(id) => openModal({ type: "customer", id })}
                  />
                  <div className="table-footer">
                    {filtered.length}{" "}
                    {filtered.length === 1 ? "carta trovata" : "carte trovate"}
                    <span>Dati dimostrativi</span>
                  </div>
                </section>
              )}
              {page === "rewards" && (
                <form className="panel settings-panel" onSubmit={saveSettings}>
                  <div className="section-heading">
                    <div>
                      <span className="form-icon">
                        <Gift size={23} />
                      </span>
                      <h2>Il traguardo della raccolta</h2>
                      <p>
                        Qualcosa che i tuoi clienti avranno piacere di ricevere.
                      </p>
                    </div>
                  </div>
                  <label className="field-label">
                    Nome del premio
                    <input
                      required
                      maxLength={60}
                      value={draft.reward}
                      onChange={(e) =>
                        setDraft({ ...draft, reward: e.target.value })
                      }
                      placeholder="Es. Un regalo speciale"
                    />
                    <span>
                      Il testo viene mostrato sotto la carta del cliente.
                    </span>
                  </label>
                  <div className="field-label">
                    Timbri necessari
                    <div className="target-options">
                      {[3, 5, 6, 8, 9, 10, 12].map((n) => (
                        <button
                          type="button"
                          className={draft.target === n ? "chosen" : ""}
                          aria-pressed={draft.target === n}
                          onClick={() => setDraft({ ...draft, target: n })}
                          key={n}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                    <span>Ogni timbro è un passo verso il premio.</span>
                  </div>
                  <div className="rules-note">
                    <ShieldCheck size={20} />
                    <div>
                      <strong>Le promesse fatte restano valide.</strong>
                      <p>
                        Le carte con almeno un timbro mantengono il premio e il
                        traguardo precedenti. Le nuove regole valgono per le
                        carte ancora vuote e per la raccolta successiva al
                        riscatto.
                      </p>
                    </div>
                  </div>
                  {error && (
                    <p className="form-error" role="alert">
                      {error}
                    </p>
                  )}
                  <div className="form-footer">
                    <span>Anteprima a destra: nuova raccolta</span>
                    <button className="primary-btn" type="submit">
                      <Check size={17} /> Salva premio
                    </button>
                  </div>
                </form>
              )}
              {page === "appearance" && (
                <form className="panel settings-panel" onSubmit={saveSettings}>
                  <div className="section-heading">
                    <div>
                      <span className="form-icon">
                        <Palette size={23} />
                      </span>
                      <h2>La tua attività, il tuo stile</h2>
                      <p>Guarda la carta cambiare mentre la personalizzi.</p>
                    </div>
                  </div>
                  <label className="field-label">
                    Nome dell’attività
                    <input
                      required
                      maxLength={32}
                      value={draft.name}
                      onChange={(e) =>
                        setDraft({ ...draft, name: e.target.value })
                      }
                    />
                  </label>
                  <label className="field-label monogram-field">
                    Monogramma
                    <input
                      maxLength={2}
                      value={draft.initials}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          initials: e.target.value.toUpperCase(),
                        })
                      }
                    />
                    <span>
                      Una o due lettere che rappresentano la tua attività.
                    </span>
                  </label>
                  <fieldset className="plain-fieldset">
                    <legend className="field-label">Colore distintivo</legend>
                    <div className="swatches">
                      {accents.map((a, i) => (
                        <button
                          type="button"
                          key={a}
                          aria-label={
                            ["Verde salvia", "Azzurro", "Lilla", "Albicocca"][i]
                          }
                          aria-pressed={draft.accent === a}
                          style={{ background: a }}
                          className={draft.accent === a ? "selected" : ""}
                          onClick={() => setDraft({ ...draft, accent: a })}
                        >
                          {draft.accent === a && <Check size={23} />}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset className="plain-fieldset">
                    <legend className="field-label">Stile della carta</legend>
                    <div className="style-options">
                      {["dark", "light"].map((style) => (
                        <button
                          type="button"
                          className={draft.style === style ? "selected" : ""}
                          aria-pressed={draft.style === style}
                          onClick={() => setDraft({ ...draft, style })}
                          key={style}
                        >
                          <div className={`style-thumbnail ${style}`}>
                            <i />
                            <i />
                            <i />
                          </div>
                          <span>
                            {style === "dark"
                              ? "Essenziale scuro"
                              : "Essenziale chiaro"}
                            {draft.style === style && <Check size={16} />}
                          </span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  {error && (
                    <p className="form-error" role="alert">
                      {error}
                    </p>
                  )}
                  <div className="form-footer">
                    <span>Le modifiche valgono per tutte le carte.</span>
                    <button className="primary-btn" type="submit">
                      <Check size={17} /> Salva aspetto
                    </button>
                  </div>
                </form>
              )}
              {page === "activity" && (
                <section className="panel history-panel">
                  <div className="section-heading">
                    <div>
                      <h2>Lo storico della demo</h2>
                      <p>
                        Ogni operazione resta visibile, anche le correzioni.
                      </p>
                    </div>
                    <span className="count-pill">{state.movements.length}</span>
                  </div>
                  {state.movements.map((m) => (
                    <div className="activity-row" key={m.id}>
                      <span className={`activity-icon ${m.type}`}>
                        {m.type === "reward" ? (
                          <Gift size={18} />
                        ) : m.type === "correction" ? (
                          <Minus size={18} />
                        ) : m.type === "settings" ? (
                          <Settings2 size={18} />
                        ) : m.type === "customer" ? (
                          <Users size={18} />
                        ) : (
                          <Plus size={18} />
                        )}
                      </span>
                      <div>
                        <strong>{m.customer}</strong>
                        <p>{m.label}</p>
                        {m.reason && (
                          <small className="correction-reason">
                            Motivo: {m.reason}
                          </small>
                        )}
                        <small className="operator-label">
                          Il titolare · Demo
                        </small>
                      </div>
                      <time dateTime={m.at}>{dateLabel(m.at)}</time>
                    </div>
                  ))}
                </section>
              )}
            </div>
            <aside
              className="preview-column"
              aria-label="Anteprima carta cliente"
            >
              <div className="preview-heading">
                <span>
                  <span className="live-dot" />{" "}
                  {page === "rewards"
                    ? "Anteprima nuovo premio"
                    : "La vista del cliente"}
                </span>
                <button
                  className="icon-btn"
                  onClick={openClient}
                  aria-label="Apri la carta cliente a schermo intero"
                >
                  <ExternalLink size={15} />
                </button>
              </div>
              <div className="phone-frame">
                <div className="phone-status">
                  <span>9:41</span>
                  <div className="phone-speaker" />
                  <span className="phone-battery" />
                </div>
                <CustomerExperience
                  customer={previewCustomer}
                  settings={previewSettings}
                />
              </div>
              <div className="preview-caption">
                <Smartphone size={16} />
                <span>
                  Nessuna app da installare.
                  <br />
                  <strong>Solo un motivo in più per tornare.</strong>
                </span>
              </div>
            </aside>
          </div>
          <footer className="page-footer">
            <span>Fatto per le relazioni, non solo per i punti.</span>
            <span>
              fidelity. <span className="footer-separator">/</span> Demo · dati
              salvati in questo browser
            </span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <Check size={19} />
          <span>{toast}</span>
          <button
            className="icon-btn"
            onClick={() => setToast("")}
            aria-label="Chiudi notifica"
          >
            <X size={16} />
          </button>
        </div>
      )}
      {modal && (
        <Dialog
          title={
            {
              add: "Una nuova relazione.",
              remove: "Correggi un timbro",
              redeem: "Un traguardo da festeggiare.",
              reset: "Ripartiamo dall’inizio?",
              help: "La fedeltà, fatta semplice.",
              customer: "La carta del cliente",
            }[modal.type]
          }
          onClose={() => setModal(null)}
        >
          {modal.type === "add" && (
            <form onSubmit={addSubmit}>
              <p className="dialog-intro">
                Aggiungi un cliente e prepara subito la sua carta digitale. Usa
                solo dati fittizi nella demo.
              </p>
              <label className="field-label">
                Nome e cognome
                <input
                  autoFocus
                  name="name"
                  required
                  minLength={2}
                  maxLength={70}
                  placeholder="Es. Andrea Testa"
                  autoComplete="off"
                />
              </label>
              <label className="field-label">
                Email <span className="optional">facoltativa</span>
                <input
                  name="email"
                  type="email"
                  maxLength={150}
                  placeholder="andrea@example.com"
                  autoComplete="off"
                />
                <span>In questa demo non viene inviata nessuna email.</span>
              </label>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <div className="dialog-actions">
                <button
                  className="outline-btn"
                  type="button"
                  onClick={() => setModal(null)}
                >
                  Annulla
                </button>
                <button className="primary-btn" type="submit">
                  <Plus size={17} /> Crea carta
                </button>
              </div>
            </form>
          )}
          {modal.type === "remove" && modalCustomer && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const reason = String(
                  new FormData(e.currentTarget).get("reason"),
                );
                apply(
                  () => changeStamp(state, modalCustomer.id, -1, reason),
                  "Correzione registrata nello storico.",
                  true,
                );
              }}
            >
              <p className="dialog-intro">
                Rimuovi un timbro dalla carta di{" "}
                <strong>{modalCustomer.name}</strong>. La correzione resterà
                nello storico.
              </p>
              <label className="field-label">
                Motivo della correzione
                <textarea
                  name="reason"
                  autoFocus
                  required
                  maxLength={200}
                  placeholder="Es. Timbratura duplicata per errore"
                  rows={3}
                />
              </label>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <div className="dialog-actions">
                <button
                  type="button"
                  className="outline-btn"
                  onClick={() => setModal(null)}
                >
                  Annulla
                </button>
                <button className="primary-btn" type="submit">
                  Rimuovi un timbro
                </button>
              </div>
            </form>
          )}
          {modal.type === "redeem" && modalCustomer && (
            <>
              <div className="redeem-celebration">
                <Gift size={30} />
                <h3>{modalCustomer.reward}</h3>
                <p>
                  {modalCustomer.name} ha raccolto tutti i{" "}
                  {modalCustomer.target} timbri.
                </p>
              </div>
              <p className="dialog-intro">
                Conferma quando consegni il premio. Questa raccolta si chiuderà
                e ne partirà una nuova, con le regole attuali.
              </p>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <div className="dialog-actions">
                <button className="outline-btn" onClick={() => setModal(null)}>
                  Non ancora
                </button>
                <button
                  className="primary-btn"
                  onClick={() =>
                    apply(
                      () => redeemReward(state, modalCustomer.id),
                      "Premio riscattato. Una nuova raccolta è iniziata.",
                      true,
                    )
                  }
                >
                  <Check size={17} /> Conferma riscatto
                </button>
              </div>
            </>
          )}
          {modal.type === "reset" && (
            <>
              <p className="dialog-intro">
                Ripristinerai clienti, timbri, premio e grafica iniziali. Tutte
                le modifiche fatte in questa demo verranno eliminate da questo
                browser.
              </p>
              <div className="dialog-actions">
                <button className="outline-btn" onClick={() => setModal(null)}>
                  Mantieni modifiche
                </button>
                <button
                  className="primary-btn"
                  onClick={() => {
                    const fresh = createDemo();
                    setState(fresh);
                    setDraft(fresh.settings);
                    setSelectedId("sofia");
                    setModal(null);
                    setError("");
                    setToast(
                      "Demo ripristinata. Pronta per una nuova presentazione.",
                    );
                  }}
                >
                  <RotateCcw size={17} /> Ripristina demo
                </button>
              </div>
            </>
          )}
          {modal.type === "help" && (
            <>
              <p className="dialog-intro">
                Un’esperienza semplice per il negozio e per chi lo sceglie, ogni
                giorno.
              </p>
              <div className="help-step">
                <Users />
                <div>
                  <strong>Aggiungi un cliente</strong>
                  <p>
                    La sua carta digitale è subito pronta, senza installare
                    un’app.
                  </p>
                </div>
              </div>
              <div className="help-step">
                <Stamp />
                <div>
                  <strong>Premia ogni visita</strong>
                  <p>
                    Assegna un timbro dal pannello. Se sbagli, registra una
                    correzione.
                  </p>
                </div>
              </div>
              <div className="help-step">
                <Gift />
                <div>
                  <strong>Festeggia il traguardo</strong>
                  <p>
                    Consegna il premio, conferma il riscatto e avvia una nuova
                    raccolta.
                  </p>
                </div>
              </div>
              <div className="rules-note">
                <ShieldCheck size={20} />
                <p>
                  Questa è una demo locale: niente accessi reali, email,
                  pagamenti o sincronizzazione fra dispositivi. Il QR apre solo
                  la carta dimostrativa. Per ripartire usa il pulsante di
                  ripristino nella barra in alto.
                </p>
              </div>
            </>
          )}
          {modal.type === "customer" && modalCustomer && (
            <>
              <div className="customer-detail">
                <span className="avatar">{initials(modalCustomer.name)}</span>
                <h3>{modalCustomer.name}</h3>
                <p>{modalCustomer.email || "Nessuna email associata"}</p>
                <span className="badge">
                  {modalCustomer.stamps} timbri su {modalCustomer.target}
                </span>
              </div>
              <div className="detail-reward">
                <Gift size={18} />
                <span>{modalCustomer.reward}</span>
              </div>
              <p className="dialog-intro">
                Puoi aprire la carta cliente oppure selezionarla nell’anteprima
                del pannello.
              </p>
              <div className="dialog-actions">
                <button
                  className="outline-btn"
                  onClick={() => {
                    setSelectedId(modalCustomer.id);
                    setModal(null);
                  }}
                >
                  Mostra anteprima
                </button>
                <button
                  className="primary-btn"
                  onClick={() => {
                    setSelectedId(modalCustomer.id);
                    history.pushState(null, "", cardUrl(modalCustomer.id));
                    setModal(null);
                    setClientView(true);
                    window.scrollTo(0, 0);
                  }}
                >
                  <Smartphone size={17} /> Apri carta
                </button>
              </div>
            </>
          )}
        </Dialog>
      )}
    </div>
  );
}
