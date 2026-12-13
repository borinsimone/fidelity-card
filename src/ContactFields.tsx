import type { Customer } from "./model.mjs";
import { shopDate, today } from "./communications.mjs";

export function readContactFields(form: FormData) {
  return {
    phone: String(form.get("phone") || ""),
    birthday: String(form.get("birthday") || ""),
    joinedDay: String(form.get("joinedDay") || today()),
    whatsappOptIn: form.get("whatsappOptIn") === "on",
  };
}

export default function ContactFields({ customer }: { customer?: Customer }) {
  return (
    <div className="contact-fields">
      <label className="field-label">
        Numero WhatsApp
        <input
          name="phone"
          type="tel"
          autoComplete="off"
          maxLength={24}
          placeholder="+39 seguito dal numero"
          defaultValue={customer?.phone || ""}
        />
      </label>
      <div className="contact-date-grid">
        <label className="field-label">
          Data di nascita
          <input
            name="birthday"
            type="date"
            min="1900-01-01"
            max={today()}
            defaultValue={customer?.birthday || ""}
          />
        </label>
        <label className="field-label">
          Data di iscrizione
          <input
            name="joinedDay"
            type="date"
            required
            min="1900-01-01"
            max={today()}
            defaultValue={
              customer ? shopDate(customer.joined).slice(0, 10) : today()
            }
          />
        </label>
      </div>
      <label className="contact-optin">
        <input
          name="whatsappOptIn"
          type="checkbox"
          defaultChecked={customer?.whatsappOptIn || false}
        />
        <span>
          Comunicazioni WhatsApp abilitate
          <small>
            Registra questa scelta solo se richiesta dal cliente. Usa dati
            fittizi nella demo.
          </small>
        </span>
      </label>
      {customer?.whatsappOptInAt && (
        <p className="contact-consent-date">
          Scelta registrata il{" "}
          {new Date(customer.whatsappOptInAt).toLocaleDateString("it-IT")}
        </p>
      )}
    </div>
  );
}
