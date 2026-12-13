# Collegamento WhatsApp Business Platform

La demo non contatta WhatsApp, non invia email e non conserva credenziali Meta. I messaggi nello storico hanno sempre stato `simulated`. La pubblicazione su GitHub Pages non esegue automazioni a browser chiuso.

## Configurazione per ogni attività

- Account WhatsApp Business e numero mittente dell'attività, con onboarding completato.
- Associazione fra attività, account, numero e credenziale lato server. Le chiavi non vanno inserite nelle variabili pubbliche Vite né nel repository.
- Modelli approvati da WhatsApp, associati ai template locali tramite nome, lingua e parametri. Modificare un testo locale non deve modificare automaticamente un modello approvato.
- Numero e preferenze del destinatario, con data e origine della scelta. L'attivazione di una carta non deve essere interpretata come abilitazione automatica delle comunicazioni.

L'invio proattivo usa template approvati; il testo libero richiede una finestra di assistenza aperta. La sezione di scrittura libera della demo prepara testi e bozze, senza dichiararli già approvati o liberamente inviabili in massa. Riferimento: [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy).

## Backend e schedulazione

Il servizio deve conservare clienti, regole, template e campagne per attività, con autorizzazioni per il personale. Uno scheduler esegue le scadenze nel fuso `Europe/Rome`; non si affida a timer della pagina o a GitHub Actions per gli invii dei negozi.

Il simulatore in `src/communications.mjs` descrive le regole del prodotto. In produzione, sostituire la deduplicazione nell'array locale con chiavi univoche e transazioni nel database: automazione, cliente e occorrenza annuale; raccolta per i premi; ultima visita per gli episodi di inattività; campagna e destinatario per gli invii manuali. Una coda persistente gestisce concorrenza, errori e retry, senza duplicare l'invio in caso di riavvio del processo.

Prima di ciascun invio, ricontrollare numero, preferenze, validità del template e budget dell'attività. Una revoca deve escludere anche i messaggi già programmati. Le informazioni relative a una conversazione aperta devono provenire dall'integrazione, non da una casella selezionabile dal negoziante.

## Esiti e storico

Il webhook deve gestire la verifica richiesta da Meta, autenticare gli eventi e deduplicarli. Conservare separatamente coda, accettazione da parte del provider, invio, consegna, lettura ed errore. Una richiesta HTTP accettata non è una consegna. Per ogni operazione, mantenere il testo/template e il destinatario effettivamente utilizzati.

L'account del negozio sostiene il consumo messaggi secondo la configurazione commerciale scelta. Un eventuale provider intermediario può aggiungere costi propri. Il canone del modulo va distinto dal consumo; prima di una campagna mostrare numero dei destinatari idonei e stima basata sulla categoria approvata. Riferimento: [tariffe Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing).

## Verifiche prima dell'attivazione

Provare il flusso end-to-end con l'account di test: template e variabili, scadenze, revoche dopo programmazione, errore del provider, retry senza doppioni, webhook duplicati, isolamento fra negozi e riscontro degli addebiti. La presenza dei controlli della demo non sostituisce queste verifiche sul servizio reale.
