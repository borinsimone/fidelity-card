import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { Download, Smartphone, X } from "lucide-react";

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const InstallContext = createContext<{
  prompt: InstallPrompt | null;
  setPrompt: Dispatch<SetStateAction<InstallPrompt | null>>;
  installed: boolean;
  setInstalled: Dispatch<SetStateAction<boolean>>;
} | null>(null);

export function InstallProvider({ children }: { children: ReactNode }) {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(
    () => window.matchMedia("(display-mode: standalone)").matches,
  );

  useEffect(() => {
    const ready = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const done = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  return (
    <InstallContext.Provider
      value={{ prompt, setPrompt, installed, setInstalled }}
    >
      {children}
    </InstallContext.Provider>
  );
}

export default function InstallButton() {
  const { prompt, setPrompt, installed, setInstalled } =
    useContext(InstallContext)!;
  const dialog = useRef<HTMLDialogElement>(null);

  async function install() {
    if (!prompt) {
      dialog.current?.showModal();
      return;
    }
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      setPrompt(null);
      if (outcome === "accepted") setInstalled(true);
    } catch {
      setPrompt(null);
      dialog.current?.showModal();
    }
  }

  return (
    <>
      {!installed && (
        <button className="install-home-btn" onClick={install}>
          <Download size={17} /> Aggiungi alla schermata Home
        </button>
      )}
      <dialog ref={dialog} className="dialog install-dialog">
        <div className="dialog-header">
          <h2>La tua carta, a un tocco.</h2>
          <button
            className="icon-btn"
            aria-label="Chiudi istruzioni Home"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <p className="dialog-intro">
          Puoi salvare questa pagina sul telefono e ritrovarla dalla schermata
          Home.
        </p>
        <div className="help-step">
          <Smartphone />
          <div>
            <strong>Su iPhone</strong>
            <p>
              Apri il link in Safari, tocca Condividi e scegli “Aggiungi alla
              schermata Home”.
            </p>
          </div>
        </div>
        <div className="help-step">
          <Download />
          <div>
            <strong>Su Android</strong>
            <p>
              Apri il menu del browser e cerca “Installa app” o “Aggiungi alla
              schermata Home”. Le opzioni dipendono dal browser.
            </p>
          </div>
        </div>
        <p className="install-footnote">
          La carta funziona anche dal browser. Per usarla dal tuo telefono, la
          demo deve essere pubblicata con un indirizzo raggiungibile: localhost
          apre soltanto su questo computer.
        </p>
        <div className="dialog-actions">
          <button
            className="primary-btn"
            onClick={() => dialog.current?.close()}
          >
            Ho capito
          </button>
        </div>
      </dialog>
    </>
  );
}
