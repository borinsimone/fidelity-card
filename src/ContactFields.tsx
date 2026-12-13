import type { Customer } from "./model.mjs";
import { shopDate, today } from "./communications.mjs";

export function readContactFields(form: FormData) {
  return {
    usualPurchases: String(form.get("usualPurchases") || ""),
    preferences: String(form.get("preferences") || ""),
    notes: String(form.get("notes") || ""),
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
      <fieldset className="customer-preferences-fields">
        <legend>Abitudini e preferenze</legend>
        <label className="field-label">
          Acquisti abituali
          <textarea
            aria-label="Acquisti abituali"
            name="usualPurchases"
            rows={3}
            maxLength={1000}
            placeholder="Prodotti o servizi acquistati più spesso"
            defaultValue={customer?.usualPurchases || ""}
          />
        </label>
        <label className="field-label">
          Preferenze
          <textarea
            aria-label="Preferenze"
            name="preferences"
            rows={2}
            maxLength={1000}
            placeholder="Marchi, varianti, taglie o altre preferenze"
            defaultValue={customer?.preferences || ""}
          />
        </label>
        <label className="field-label">
          Note interne
          <textarea
            aria-label="Note interne"
            name="notes"
            rows={3}
            maxLength={2000}
            placeholder="Informazioni utili per le prossime visite"
            defaultValue={customer?.notes || ""}
          />
        </label>
      </fieldset>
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
