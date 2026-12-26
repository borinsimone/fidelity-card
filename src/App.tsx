import {
  useEffect,
  useRef,
  useId,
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
  ExternalLink,
  Gift,
  LayoutDashboard,
  Layers,
  Menu,
  MessageCircle,
  Minus,
  Mail,
  Plus,
  QrCode,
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
import InstallButton from "./InstallButton";
import { loadDemo } from "./demoStorage.mjs";
import { ClientPortal, MerchantQr } from "./Access";
import Communications from "./CommunicationPanel";
import CustomerWorkspace from "./CustomerWorkspace";
import PlanSelector, { PlanComparison } from "./PlanSelector";
import { plans, readPlan, pageIncluded, type PlanId } from "./plans";
import ContactFields, { readContactFields } from "./ContactFields";
import {
  addCustomer,
  changeStamp,
  createDemo,
  isValidState,
  redeemReward,
  registerPurchase,
  STORAGE_KEY,
  updateSettings,
  updateCustomerProfile,
  upgradeState,
  type State,
  type Customer,
  type Settings,
} from "./model.mjs";

type Page =
  | "customer"
  | "overview"
  | "customers"
  | "rewards"
  | "access"
  | "communications"
  | "activity";
type Modal =
  | { type: "add" | "reset" | "help" | "plans" }
  | { type: "remove" | "redeem" | "customer" | "profile"; id: string }
  | null;
const navigation = [
  { id: "overview", label: "Panoramica", icon: LayoutDashboard },
  { id: "customers", label: "Clienti", icon: Users },
  { id: "rewards", label: "Premio e raccolta", icon: Gift },
  { id: "access", label: "QR clienti", icon: QrCode },
  { id: "communications", label: "Comunicazioni", icon: MessageCircle },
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
  url.searchParams.set("piano", readPlan().id);
  url.hash = "";
  url.searchParams.set("view", "card");
  url.searchParams.set("client", id);
  return url.toString();
};
const accessUrl = () => {
  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set("piano", readPlan().id);
  url.hash = "";
  url.searchParams.set("view", "access");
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
  backLabel = "Torna al pannello",
}: {
  customer: Customer;
  settings: Settings;
  standalone?: boolean;
  onBack?: () => void;
  backLabel?: string;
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
          <button className="icon-btn" onClick={onBack} aria-label={backLabel}>
            <X size={20} />
          </button>
        </div>
      )}
      <div className="customer-welcome">
        <span className="eyebrow">
          CIAO, {customer.name.split(" ")[0].toUpperCase()}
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
      {standalone && <InstallButton />}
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
  const titleId = useId();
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
      aria-labelledby={titleId}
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
        <h2 id={titleId}>{title}</h2>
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
  customerRecords,
}: {
  customers: Customer[];
  selected: string;
  onSelect: (id: string) => void;
  onStamp: (id: string) => void;
  onRemove: (id: string) => void;
  onRedeem: (id: string) => void;
  onDetails: (id: string) => void;
  customerRecords: boolean;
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
                    className="small-btn customer-open-btn"
                    onClick={() => onDetails(c.id)}
                    aria-label={`${customerRecords ? "Dettagli" : "Dati"} di ${c.name}`}
                  >
                    {customerRecords ? "Scheda" : "Dati"}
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
  const [plan, setPlan] = useState(() => readPlan());
  const [storageWarning, setStorageWarning] = useState("");
  const [initialSave] = useState(() => loadDemo());
  const [damagedSave, setDamagedSave] = useState(initialSave.damaged);
  const [state, setState] = useState<State>(initialSave.state);
  const [page, setPage] = useState<Page>("overview");
  const [selectedId, setSelectedId] = useState(
    () => new URLSearchParams(location.search).get("client") || "sofia",
  );
  const [clientView, setClientView] = useState(
    () => new URLSearchParams(location.search).get("view") === "card",
  );
  const [accessView, setAccessView] = useState(
    () => new URLSearchParams(location.search).get("view") === "access",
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
  const previewSettings = state.settings;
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
    if (damagedSave) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageWarning("");
    } catch {
      setStorageWarning(
        "Il browser non consente il salvataggio: le modifiche dureranno fino alla chiusura di questa pagina.",
      );
    }
  }, [state, damagedSave]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 6000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const data: unknown = JSON.parse(e.newValue);
          if (isValidState(data)) {
            setState(upgradeState(data));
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
      setPlan(readPlan());
      setClientView(params.get("view") === "card");
      setAccessView(params.get("view") === "access");
      if (params.get("client")) setSelectedId(params.get("client")!);
    };
    window.addEventListener("popstate", handler);
    return () => window.removeEventListener("popstate", handler);
  }, []);

  useEffect(() => {
    if (page === "customer")
      document.getElementById("main")?.focus({ preventScroll: true });
  }, [page]);

  useEffect(() => {
    if (!pageIncluded(page, plan)) {
      setPage("overview");
      setModal(null);
      setError("");
    }
  }, [plan, page]);

  useEffect(() => {
    if (!mobileMenu) return;
    const sidebar = document.getElementById("merchant-sidebar");
    const content = document.querySelector<HTMLElement>(".main-shell");
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    if (content) content.inert = true;
    document.body.style.overflow = "hidden";
    sidebar?.querySelector<HTMLButtonElement>("nav button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenu(false);
      if (event.key !== "Tab") return;
      const controls = sidebar?.querySelectorAll<HTMLElement>(
        "button, select, a[href]",
      );
      if (!controls?.length) return;
      const first = controls[0],
        last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      if (content) content.inert = false;
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [mobileMenu]);

  function selectPlan(id: PlanId) {
    const next = plans.find((option) => option.id === id)!;
    if (next.id === plan.id) return;
    const url = new URL(location.href);
    url.searchParams.set("piano", next.id);
    history.pushState(null, "", url);
    setPlan(next);
    if (!pageIncluded(page, next)) setPage("overview");
    setModal(null);
    setError("");
    setMobileMenu(false);
  }
  function navigate(next: Page) {
    setPage(pageIncluded(next, plan) ? next : "overview");
    setSearch("");
    setFilter("all");
    setError("");
    setDraft(state.settings);
    setMobileMenu(false);
  }
  function openModal(next: Modal) {
    if (next?.type === "customer") {
      setSelectedId(next.id);
      if (!plan.customerRecords) {
        setError("");
        setModal({ type: "profile", id: next.id });
        return;
      }
      navigate("customer");
      window.scrollTo(0, 0);
      return;
    }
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
    setAccessView(false);
    window.scrollTo(0, 0);
  }
  function backToPanel() {
    const url = new URL(location.href);
    url.search = "";
    url.searchParams.set("piano", plan.id);
    history.pushState(null, "", url);
    setClientView(false);
    setAccessView(false);
  }
  function openAccess() {
    history.pushState(null, "", accessUrl());
    setClientView(false);
    setAccessView(true);
    window.scrollTo(0, 0);
  }
  function addSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const next = addCustomerSafe(
      String(f.get("name")),
      String(f.get("email")),
      readContactFields(f, plan),
    );
    if (next) setSelectedId(next.customers[0].id);
  }
  function addCustomerSafe(
    name: string,
    email: string,
    fields: ReturnType<typeof readContactFields>,
  ) {
    try {
      const next = addCustomer(state, name, email, fields);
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
      `${c.name} ${c.email} ${c.phone} ${plan.customerRecords ? `${c.usualPurchases} ${c.preferences}` : ""}`
        .toLocaleLowerCase("it")
        .includes(search.toLocaleLowerCase("it")) &&
      (filter === "all" ||
        (filter === "ready" ? c.stamps >= c.target : c.stamps < c.target)),
  );
  const visibleMovements = state.movements.filter(
    (movement) => plan.customerRecords || movement.type !== "purchase",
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

  if (damagedSave)
    return (
      <main className="recovery-page">
        <section className="recovery-panel" aria-labelledby="recovery-title">
          <Brand />
          <h1 id="recovery-title">Recuperiamo la demo</h1>
          <p>
            Il salvataggio in questo browser non è leggibile. I dati originali
            sono stati conservati: puoi scaricarli prima di ripartire con gli
            esempi.
          </p>
          <a
            className="outline-btn"
            download="fidelity-salvataggio-originale.txt"
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(initialSave.raw)}`}
          >
            Scarica salvataggio originale
          </a>
          <button
            className="primary-btn"
            onClick={() => {
              setState(createDemo());
              setDamagedSave(false);
            }}
          >
            Riparti dai dati dimostrativi
          </button>
          <small>
            Il ripristino sostituisce il salvataggio locale. Non usare dati
            reali nella demo.
          </small>
        </section>
      </main>
    );

  if (accessView)
    return (
      <ClientPortal
        customers={state.customers}
        settings={state.settings}
        onExit={backToPanel}
        renderCard={(customer, onSignOut) => (
          <CustomerExperience
            customer={customer}
            settings={state.settings}
            standalone
            onBack={onSignOut}
            backLabel="Esci dalla carta"
          />
        )}
      />
    );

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
      <aside
        id="merchant-sidebar"
        role={mobileMenu ? "dialog" : undefined}
        aria-modal={mobileMenu || undefined}
        aria-label="Menu del negozio"
        className={`sidebar ${mobileMenu ? "open" : ""}`}
      >
        <div className="sidebar-brand">
          <Brand />
          <span className="workspace-label">IL TUO SPAZIO</span>
        </div>
        <div className="shop-selector">
          <span className="shop-avatar">{state.settings.initials}</span>
          <span>
            {state.settings.name}
            <small>Pannello negoziante</small>
          </span>
        </div>
        <nav aria-label="Navigazione principale">
          {navigation
            .filter((item) => pageIncluded(item.id, plan))
            .map((item) => (
              <button
                key={item.id}
                className={
                  page === item.id ||
                  (page === "customer" && item.id === "customers")
                    ? "active"
                    : ""
                }
                aria-current={
                  page === item.id ||
                  (page === "customer" && item.id === "customers")
                    ? "page"
                    : undefined
                }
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
          <button
            className="sidebar-help"
            onClick={() => openModal({ type: "help" })}
          >
            <CircleHelp size={18} /> Come funziona
          </button>
          <PlanSelector plan={plan} onSelect={selectPlan} />
          <button
            className="sidebar-plans"
            onClick={() => {
              setMobileMenu(false);
              openModal({ type: "plans" });
            }}
          >
            <Layers size={18} /> Confronta pacchetti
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
              aria-expanded={mobileMenu}
              aria-controls="merchant-sidebar"
            >
              <Menu size={21} />
            </button>
            <span>Il tuo spazio</span>
            <ChevronRight size={14} />
            <strong>
              {page === "customer"
                ? "Scheda cliente"
                : navigation.find((n) => n.id === page)?.label}
            </strong>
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
              aria-label="Accesso cliente"
              title="Accesso cliente"
              onClick={openAccess}
            >
              <Smartphone size={16} />
              <span>Accesso cliente</span>
              <ExternalLink size={14} />
            </button>
          </div>
        </header>
        <main id="main" className="main-content" tabIndex={-1}>
          {storageWarning && (
            <div className="inline-alert" role="alert">
              {storageWarning}
            </div>
          )}
          {error && !modal && page !== "rewards" && (
            <p className="inline-alert" role="alert">
              {error}
            </p>
          )}
          <div className="page-heading">
            <div>
              <h1>
                {page === "customer"
                  ? selected.name
                  : navigation.find((item) => item.id === page)?.label}
              </h1>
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
          <div
            className={`workspace-grid ${page === "communications" || page === "customer" ? "workspace-full" : ""}`}
          >
            <div className="workspace-main">
              {page === "customer" && plan.customerRecords && (
                <CustomerWorkspace
                  key={selected.id}
                  customer={selected}
                  purchases={state.purchases}
                  onBack={() => navigate("customers")}
                  onEdit={() => openModal({ type: "profile", id: selected.id })}
                  onCard={openClient}
                  onRedeem={() =>
                    openModal({ type: "redeem", id: selected.id })
                  }
                  onRegister={(draft) => {
                    if (!plan.customerRecords) return;
                    const next = registerPurchase(state, selected.id, draft);
                    setState(next);
                    setToast("Acquisto e timbri registrati.");
                  }}
                />
              )}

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
                    </div>
                    <div className="stat-card">
                      <span className="stat-icon">
                        <Stamp size={20} />
                      </span>
                      <span>Timbri sulle carte</span>
                      <strong>{totalStamps}</strong>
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
                        <h2>Clienti</h2>
                      </div>
                      <button
                        className="text-btn"
                        onClick={() => navigate("customers")}
                      >
                        Vedi tutti <ChevronRight size={16} />
                      </button>
                    </div>
                    <CustomersTable
                      customerRecords={plan.customerRecords}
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
                      <div className="eyebrow">PREMIO ATTIVO</div>
                      <h2>{state.settings.reward}</h2>
                      <p>{state.settings.target} timbri necessari</p>
                      <button
                        className="outline-btn"
                        onClick={() => navigate("rewards")}
                      >
                        Gestisci il premio <Settings2 size={15} />
                      </button>
                    </section>
                    <section className="access-promotion">
                      <h2>Accesso clienti</h2>
                      <button
                        className="text-btn"
                        onClick={() => navigate("access")}
                      >
                        Mostra QR clienti <QrCode size={17} />
                      </button>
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
                    {visibleMovements.slice(0, 2).map((m) => (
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
                    customerRecords={plan.customerRecords}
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
                      <h2>Impostazioni premio</h2>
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
                  </div>
                  <div className="rules-note">
                    <ShieldCheck size={20} />
                    <div>
                      <strong>Applicazione delle modifiche</strong>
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
              {page === "access" && (
                <MerchantQr url={accessUrl()} onOpen={openAccess} />
              )}
              {page === "communications" && plan.communications && (
                <Communications
                  state={state}
                  onCommit={(next, message) => {
                    setState(next);
                    setToast(message);
                  }}
                  onCustomer={(id) => openModal({ type: "profile", id })}
                />
              )}
              {page === "activity" && (
                <section className="panel history-panel">
                  <div className="section-heading">
                    <div>
                      <h2>Registro operazioni</h2>
                    </div>
                    <span className="count-pill">
                      {visibleMovements.length}
                    </span>
                  </div>
                  {visibleMovements.map((m) => (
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
            {page !== "communications" && page !== "customer" && (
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
              </aside>
            )}
          </div>
          <footer className="page-footer">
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
              add: "Nuovo cliente",
              remove: "Correggi un timbro",
              redeem: "Riscatta premio",
              reset: "Ripristina demo",
              help: "Guida al pannello",
              plans: "Confronta i pacchetti",
              customer: "Scheda cliente",
              profile: "Dati cliente",
            }[modal.type]
          }
          onClose={() => setModal(null)}
        >
          {modal.type === "plans" && <PlanComparison />}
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
                <span>
                  Serve per ritrovare la carta dal QR. Nella demo non inviamo
                  email.
                </span>
              </label>
              <ContactFields features={plan} />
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
                  <strong>Riscatta il premio</strong>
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
                  pagamenti o sincronizzazione fra dispositivi. Il QR del
                  negozio apre il portale cliente; il link via email è simulato.
                  Per ripartire usa il pulsante di ripristino nella barra in
                  alto.
                </p>
              </div>
            </>
          )}
          {modal.type === "profile" && modalCustomer && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fields = readContactFields(
                  new FormData(e.currentTarget),
                  plan,
                );
                apply(
                  () => updateCustomerProfile(state, modalCustomer.id, fields),
                  "Dati del cliente aggiornati.",
                  true,
                );
              }}
            >
              <p className="profile-customer-name">
                {modalCustomer.name}
                <small className="profile-customer-email">
                  {modalCustomer.email || "Email non inserita"}
                </small>
              </p>
              <ContactFields
                key={modalCustomer.id}
                customer={modalCustomer}
                features={plan}
              />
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
                  <Check size={17} />
                  Salva dati cliente
                </button>
              </div>
            </form>
          )}
        </Dialog>
      )}
    </div>
  );
}
