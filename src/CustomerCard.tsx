import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Gift, MapPin, ShieldCheck, X } from "lucide-react";
import QRCode from "qrcode";
import InstallButton from "./InstallButton";
import ShopLogo from "./ShopLogo";
import { brand } from "./brand.mjs";
import type { Customer, Settings } from "./model.mjs";
import "./customer.css";

const DROP =
  "M12 2.5c3.6 4.7 7 8.3 7 12.2a7 7 0 0 1-14 0c0-3.9 3.4-7.5 7-12.2Z";

export function ShopHeader({
  name,
  action,
}: {
  name: string;
  action?: ReactNode;
}) {
  return (
    <div className="shop-header">
      <ShopLogo size={38} />
      <strong>{name}</strong>
      {action}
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
  // Animate only a stamp added while this card is on screen, never on first paint.
  const previous = useRef({ id: customer.id, stamps: customer.stamps });
  const [fresh, setFresh] = useState(-1);
  useEffect(() => {
    const before = previous.current;
    previous.current = { id: customer.id, stamps: customer.stamps };
    setFresh(
      before.id === customer.id && customer.stamps > before.stamps
        ? customer.stamps - 1
        : -1,
    );
  }, [customer.id, customer.stamps]);
  const columns = customer.target % 3 === 0 && customer.target < 12 ? 3 : 4;
  const ready = customer.stamps >= customer.target;
  return (
    <div className={`loyalty-card ${ready ? "complete" : ""}`}>
      <ShopLogo size={210} className="card-watermark" />
      <div className="card-head">
        <span>{settings.name}</span>
        <span className="card-count">
          {customer.stamps}
          <small>/{customer.target}</small>
        </span>
      </div>
      <div
        className="stamp-grid"
        style={{ "--columns": columns } as CSSProperties}
        role="img"
        aria-label={`${customer.stamps} timbri su ${customer.target}`}
      >
        {Array.from({ length: customer.target }, (_, i) => {
          const filled = i < customer.stamps;
          return (
            <span
              key={i}
              className={`stamp ${filled ? "filled" : ""} ${i === fresh ? "fresh" : ""}`}
              style={
                {
                  "--mix": `${Math.round((i / (customer.target - 1)) * 100)}%`,
                } as CSSProperties
              }
            >
              <svg viewBox="0 0 24 24">
                <path d={DROP} />
                {filled && (
                  <path
                    className="stamp-shine"
                    d="M8.3 15a3.8 3.8 0 0 0 2.7 3.5"
                  />
                )}
              </svg>
              {!filled && <i>{i + 1}</i>}
            </span>
          );
        })}
      </div>
      <div className="card-foot">
        <span>{customer.name}</span>
        <span>Carta fedeltà</span>
      </div>
    </div>
  );
}

export default function CustomerExperience({
  customer,
  settings,
  cardUrl,
  standalone = false,
  onBack,
  backLabel = "Torna al pannello",
}: {
  customer: Customer;
  settings: Settings;
  cardUrl: string;
  standalone?: boolean;
  onBack?: () => void;
  backLabel?: string;
}) {
  const [qr, setQr] = useState("");
  const [qrError, setQrError] = useState(false);
  const missing = customer.target - customer.stamps;
  const ready = missing <= 0;
  useEffect(() => {
    let active = true;
    setQrError(false);
    QRCode.toDataURL(cardUrl, {
      width: 440,
      margin: 1,
      color: { dark: "#0b0c22", light: "#ffffff" },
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
  }, [cardUrl]);
  return (
    <div className={`customer-experience ${standalone ? "standalone" : ""}`}>
      <ShopHeader
        name={settings.name}
        action={
          standalone && (
            <button
              className="icon-btn"
              onClick={onBack}
              aria-label={backLabel}
            >
              <X size={20} />
            </button>
          )
        }
      />
      <div className="customer-welcome">
        <p>Ciao {customer.name.split(" ")[0]},</p>
        <h2>
          {ready
            ? "il tuo premio è pronto."
            : missing === 1
              ? "ti manca un solo timbro."
              : `ti mancano ${missing} timbri.`}
        </h2>
      </div>
      <LoyaltyCard customer={customer} settings={settings} />
      <div className={`reward-progress ${ready ? "ready" : ""}`}>
        <Gift size={22} strokeWidth={1.7} />
        <div>
          <p>{ready ? "Ritiralo in negozio" : "Il tuo premio"}</p>
          <strong>{customer.reward}</strong>
        </div>
      </div>
      <div className="customer-qr">
        {qr ? (
          <img
            src={qr}
            width={132}
            height={132}
            alt="Codice QR dimostrativo della carta cliente"
          />
        ) : (
          <div className="qr-loading">
            {qrError ? "QR non disponibile" : "Preparazione QR…"}
          </div>
        )}
        <div>
          <strong>Mostralo in cassa</strong>
          <p>Il personale riconosce la tua carta e aggiunge il timbro.</p>
        </div>
      </div>
      {standalone && <InstallButton />}
      <div className="shop-details">
        <p>
          <MapPin size={15} /> {brand.address}
        </p>
        {brand.adultsOnly && (
          <p>
            <b>18+</b> Carta riservata ai maggiorenni
          </p>
        )}
        <p>
          <ShieldCheck size={15} /> Demo con dati fittizi, nessun premio reale
        </p>
      </div>
      {standalone && (
        <p className="demo-device-note">
          I dati restano in questo browser. Il QR apre la carta dimostrativa e
          non assegna timbri.
        </p>
      )}
    </div>
  );
}
