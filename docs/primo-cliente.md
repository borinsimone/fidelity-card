# Base gratuita e attivazione del primo cliente

## Decisione attuale

La versione da presentare resta locale, con dati dimostrativi. Nessuna sottoscrizione, nessuna migrazione di progetti esistenti, nessun account reale creato in questa fase. La base seguente è una scelta architetturale da attivare con il primo cliente; non è codice backend già presente.

## Servizi iniziali

| Componente          | Base per le prove                                     | Limite da considerare                                                                                                      |
| ------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Frontend            | Cloudflare Pages Free, sottodominio pages.dev         | 500 build/mese; il backend resta separato                                                                                  |
| Database e identità | Progetto Supabase Free dedicato in regione UE         | 500 MB database, 1 GB file, 50.000 utenti attivi/mese; pausa dopo 1 settimana di inattività; backup automatici non inclusi |
| Email tecniche      | Resend Free come SMTP personalizzato di Supabase Auth | 3.000 email/mese e 100/giorno; dominio mittente da verificare                                                              |
| WhatsApp            | Simulatore attuale                                    | L'uso reale richiede account, numero e template del negozio, con costi esterni separati                                    |

Fonti ufficiali verificate durante questa preparazione, da ricontrollare prima dell'attivazione:

- [Cloudflare Pages: limiti](https://developers.cloudflare.com/pages/platform/limits/)
- [Supabase: piani e quote](https://supabase.com/pricing)
- [Resend: tariffe](https://resend.com/pricing)
- [Supabase: SMTP personalizzato](https://supabase.com/docs/guides/auth/auth-smtp)

Il costo dei piani elencati per le prove è 0, entro i limiti e senza acquisti opzionali. Il dominio personalizzato non è incluso. L'SMTP predefinito Supabase non è adatto al servizio del negozio: attualmente ha un limite di 2 email/ora e restrizioni sui destinatari; configurare SMTP personalizzato e limiti Auth coerenti col provider.

GitHub Pages rimane il collegamento alla demo statica, non l'hosting del SaaS dei clienti. [Limiti e utilizzi ammessi](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Architettura da implementare

1. Conservare React/Vite per il frontend; non riscrivere il prodotto in un nuovo framework.
2. Supabase Auth per operatori invitati e link email dei clienti. Il cliente non si autentica tramite un semplice ID nell'URL. Usare le librerie ufficiali.
3. Postgres con attività, operatori associati, clienti, raccolte, movimenti, acquisti e righe, template approvati, campagne e coda messaggi. Ogni dato di business è associato all'attività; indici e vincoli univoci per riferimenti esterni e deduplicazione.
4. RLS su ogni tabella esposta. I clienti vedono soltanto i dati necessari alla propria carta; mai note interne, altri clienti o storico commerciale del negozio. Autorizzazioni e piano verificati sul server, indipendentemente da URL e UI.
5. Timbri, riscatto e acquisti attraverso comandi lato server con transazioni, controllo della concorrenza e chiave di idempotenza. Riutilizzare le regole del modello nei test, senza fidarsi di uno stato JSON inviato dal browser.
6. Edge Functions per integrazioni e servizi. Scheduler e coda persistente per WhatsApp, ricontrollo delle preferenze prima dell'invio, budget concordato e webhook autenticati. Dettagli in `whatsapp-integration.md`.
7. Solo URL e chiave pubblicabile nel frontend. SMTP, chiavi privilegiate e token WhatsApp negli ambienti server. Nessun segreto VITE_*; i file .env sono ignorati da Git.

Mappa di migrazione: `App.tsx` e `demoStorage.mjs` -> caricamento remoto e comandi; `Access.tsx` -> Auth; `CommunicationPanel.tsx` -> bozze/queue reali; `communications.mjs` -> regole riutilizzabili e test; `plans.ts` -> catalogo commerciale, con assegnazione del piano autorevole nel database. Nessun caricamento automatico del localStorage dimostrativo nel database reale.

## Prima di chiedere il canone al primo cliente

- Creare staging e produzione separati, domini/redirect Auth e mittente verificati.
- Definire operatori, attività, piano e configurazione del marchio. Verificare che gli strumenti commerciali della demo non compaiano nell'istanza del negozio.
- Provare isolamento fra due negozi e due clienti, accessi scaduti/revocati e accesso diretto alle API senza permessi.
- Provare due riscatti simultanei, doppio clic, retry, acquisti duplicati, resi/annullamenti e indisponibilità di rete. Nessun toast di successo prima del commit del server.
- Provare l'email su indirizzi reali di test autorizzati. Per WhatsApp provare template, revoca dopo programmazione, webhook duplicati, errore del provider e scadenze a browser chiuso.
- Configurare backup, conservazione e ripristino; eseguire un ripristino su staging. Il localStorage non è un backup di produzione.
- Definire termini del servizio, trattamento dei dati, informative, conservazione, esportazione/cancellazione e responsabilità con il cliente.
- Monitorare errori, disponibilità, coda e consumi; definire un contatto operativo e la procedura di incidente.
- Completare il collaudo con il gestore e registrare esito e data. Solo dopo dichiarare il servizio operativo.

## Passaggio ai piani a pagamento

Per un esercizio pagante, valutare Supabase Pro prima del go-live per evitare la sospensione per inattività e avere backup automatici. Il prezzo attuale parte da 25 USD/mese, con backup giornalieri conservati 7 giorni; configurazione, imposte e consumi possono aggiungere costi. Il piano Free non dà queste garanzie.

Resend Free può bastare all'inizio solo se il volume giornaliero e mensile è compatibile; creare avvisi a circa 70% della quota e decidere l'upgrade prima del superamento. Questi avvisi sono da configurare, non funzioni già implementate. Considerare separatamente database, compute, traffico, email, dominio e WhatsApp. Dollari dei fornitori ed euro dei canoni non sono intercambiabili senza conversione e imposte.

Il canone cliente di 60/75/90 € non dipende dal restare sempre sui piani gratuiti. Confermare i margini con i costi effettivi prima della firma. Non vendere WhatsApp illimitato o connettori cassa universali.
