# Fidelity — demo carta fedeltà digitale

Una demo interattiva da mostrare ai potenziali clienti, ora vestita per **Drip Lab Store** (Rivarolo Canavese). Nome, premio, indirizzo e avviso 18+ stanno in `src/brand.mjs`; il marchio in `src/ShopLogo.tsx` è un ridisegno provvisorio, da sostituire con il file originale. Prima di mostrarla leggi [i limiti del settore svapo](docs/settore-svapo.md). Il negoziante gestisce clienti, timbri e premi; il cliente ritrova la carta tramite QR e un percorso dimostrativo di accesso via email. La grafica è configurata nel progetto, senza editor nel pannello del negoziante.

## Demo pubblica

- [Pannello negoziante](https://borinsimone.github.io/fidelity-card/)
- [Accesso cliente](https://borinsimone.github.io/fidelity-card/?view=access)

Per provare l'accesso usa `sofia@example.com`, quindi apri il link dimostrativo. La pubblicazione non aggiunge un backend: i dati restano locali al browser e non vengono inviate email reali.

## Avvio

Richiede Node.js 22.18 o successivo e npm.

```bash
npm ci
npm run dev
```

Apri http://127.0.0.1:5187. La demo usa una porta dedicata e si ferma con un errore se è già occupata, evitando cambi di indirizzo automatici.

## Cosa provare durante una presentazione

Per il percorso completo qui sotto seleziona **Completo** nel selettore dei pacchetti, oppure apri `?piano=completo`. La demo senza parametro parte da Carta.

1. Nella panoramica, seleziona Sofia per vedere la sua carta nell'anteprima.
2. Aggiungi un timbro e osserva aggiornarsi carta e riepilogo.
3. Usa il pulsante meno per correggere un timbro: è richiesta una motivazione, visibile nello storico.
4. Riscatta il premio di Elena: il sistema chiude la raccolta e ne avvia una nuova.
5. Aggiungi un cliente con nome ed email fittizi.
6. In **Premio e raccolta**, cambia regalo e numero di timbri. Le raccolte iniziate mantengono le condizioni precedenti; le carte vuote e le raccolte successive ricevono le nuove regole.
7. In **QR clienti**, scarica il QR dell'attività o apri **Prova accesso clienti**. Il QR apre `?view=access`, senza identificativi di un cliente specifico.
8. Inserisci `sofia@example.com`, premi **Ricevi il link di accesso** e poi **Apri link dimostrativo**. Nessuna email viene inviata: il secondo passaggio simula il link che andrà verificato dal backend nel prodotto reale.
9. Nella carta, prova **Aggiungi alla schermata Home**. Il comando usa il prompt di installazione se disponibile, altrimenti mostra istruzioni per il browser. Sono inclusi manifest e icone; non è previsto l'uso offline.
10. Il pulsante di espansione sopra l'anteprima permette al negoziante di aprire direttamente la carta selezionata. Il pulsante **Accesso cliente** nella barra superiore apre invece il percorso email.
11. Usa il pulsante di ripristino nella barra superiore prima della prossima presentazione.

## Comunicazioni WhatsApp

La sezione **Comunicazioni** include quattro schede operative:

- **Messaggi**: scrittura libera, caricamento di un template, anteprima personalizzata, bozza, programmazione e simulazione con conferma.
- **Template**: modelli locali modificabili con `{nome}`, `{attivita}`, `{premio}`, `{timbri}` e `{mancanti}`. Il salvataggio locale non equivale all'approvazione da parte di WhatsApp.
- **Automazioni**: compleanno, anniversario d'iscrizione, benvenuto, premio disponibile, vicinanza al premio e inattività. Ogni regola ha template, orario e stato attivo/in pausa. La funzione **Simula giornata** valuta la data selezionata e i messaggi programmati scaduti.
- **Storico**: destinatario, numero e testo personalizzato, salvati come fotografia della simulazione. Nessuno stato fittizio di consegna o lettura.

Destinatari: tutti, premio disponibile, 1–2 timbri mancanti, inattivi da 30 giorni, compleanno nel mese o selezione manuale. Vengono sempre esclusi i clienti senza numero internazionale valido o senza comunicazioni abilitate. I destinatari delle programmazioni vengono ricontrollati al momento della simulazione.

Da **Clienti → Dettagli → Modifica dati** si modificano numero, nascita, iscrizione e preferenza WhatsApp. Gli stessi campi sono disponibili creando una carta. I salvataggi precedenti conservano carte, timbri e preferenze: i numeri fittizi mancanti dei sei clienti iniziali vengono completati automaticamente una sola volta, senza abilitare le comunicazioni. Nessun numero viene generato per clienti aggiunti manualmente e i numeri già presenti vengono conservati.

Le automazioni usano il calendario **Europe/Rome**. Compleanno e anniversario si ripetono annualmente; il 29 febbraio viene ricondotto al 28 febbraio negli anni non bisestili. Le notifiche di premio sono uniche per raccolta; quelle di inattività si riattivano dopo una nuova visita. Ripetere una simulazione non duplica gli stessi eventi. I compleanni e gli anniversari dei contatti dimostrativi sono esempi, non dati reali.

**Nessun invio WhatsApp reale e nessuna esecuzione in background:** GitHub Pages pubblica una demo statica. Le regole sono salvate e il comportamento si prova dal simulatore. Per invii automatici a browser chiuso serve un backend con scheduler, database e collegamento ufficiale WhatsApp Business Platform. Vedi [integrazione WhatsApp](docs/whatsapp-integration.md).

## Limiti della demo

- I dati sono fittizi e vengono conservati solo nel `localStorage` del browser. Usa esclusivamente dati di prova.
- Le schede aperte nello stesso browser si aggiornano tramite eventi `storage`; non esiste sincronizzazione fra dispositivi o browser diversi.
- Il QR del negozio apre il portale email; quello sulla carta identifica la carta dimostrativa. Nessuno dei due assegna timbri o sostituisce un sistema di identificazione sicuro. Con un indirizzo localhost non sono raggiungibili da un altro dispositivo.
- Nessuna autenticazione reale, invio email, pagamento, caricamento logo, integrazione Wallet o scansione tramite fotocamera.
- L'accesso email è simulato: il cliente sceglie una carta presente nei dati locali e apre un link dimostrativo. La sessione demo resta nel `sessionStorage` della scheda e si può chiudere dalla carta. Nessuna autorizzazione reale viene applicata.
- Nome, monogramma, colore e stile sono configurati nel codice, senza editor nel pannello.
- I conteggi derivano dalle carte e dalle operazioni presenti nella demo, senza metriche commerciali inventate.
- Non usare questa versione per gestire clienti reali. La versione di produzione richiederà backend, autorizzazioni per attività e operatore, transazioni atomiche per timbri e riscatti, registri affidabili, gestione dei dati personali e backup.

## Verifiche

```bash
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

I test del dominio verificano limiti dei timbri, correzioni, doppio riscatto, conservazione dei premi delle raccolte iniziate, duplicati e validazione del salvataggio. I test nel browser coprono i flussi principali e layout da 320 a 1440 pixel. Gli screenshot generati sono in `test-results/` (ignorata da Git).

## Pubblicazione

La GitHub Action **Check and publish demo** esegue test, build e controlli nel browser. Su `main`, se tutti i controlli passano, pubblica `dist` su GitHub Pages. Le pull request eseguono soltanto i controlli. È disponibile anche l'avvio manuale dalla scheda Actions. La sorgente Pages della repo deve essere impostata su GitHub Actions (`build_type: workflow`).

Il progetto è React + TypeScript + Vite, senza servizi a pagamento o variabili d'ambiente richieste per la demo. I font sono distribuiti con l'app: nessuna chiamata a Google Fonts.

Per un hosting statico o Vercel:

- Comando di installazione: `npm ci`
- Comando di build: `npm run build`
- Cartella da pubblicare: `dist`

Pannello e carta usano la stessa pagina; il portale cliente usa `?view=access` e l'anteprima del negoziante usa `?view=card&client=...`, quindi non servono regole di riscrittura per route annidate. Per impostare una diversa identità visiva aggiorna `src/brand.mjs`, `src/ShopLogo.tsx` e i colori in `src/customer.css` e `src/theme.css`, poi ripristina i dati locali della demo. Il salvataggio sulla Home dipende da browser e sistema operativo; per l'uso da telefono serve un indirizzo HTTPS raggiungibile.

## Struttura

- `src/App.tsx`: pannello, finestre di conferma e carta cliente.
- `src/Access.tsx`: portale email dimostrativo e QR del negozio.
- `src/InstallButton.tsx`: comando Home e istruzioni di installazione.
- `src/CommunicationPanel.tsx`: messaggi, template, automazioni e storico.
- `src/communications.mjs`: segmenti, simulatore, calendari e deduplicazione.
- `src/ContactFields.tsx`: dati dei clienti e preferenze WhatsApp.
- `src/model.mjs`: regole della raccolta e validazione dei dati salvati.
- `src/brand.mjs`: dati del negozio per cui è vestita la demo.
- `src/CustomerCard.tsx`, `src/customer.css`: carta e vista del cliente.
- `src/styles.css`: layout responsive del pannello; `src/theme.css`: colori del pannello.
- `tests/model.test.mjs`: verifiche del dominio.
- `tests/browser/demo.spec.ts`: verifiche dell'interfaccia.

## Scheda gestionale e acquisti

Il pulsante **Scheda** nella lista clienti apre una pagina completa con anagrafica, raccolta, registrazione acquisti, storico e prodotti più acquistati (quantità aggregate dalle righe registrate). Ogni acquisto può assegnare da zero ai timbri ancora disponibili; non supera il limite della raccolta e non riscatta automaticamente il premio. Acquisto e timbri vengono salvati insieme. I prezzi sono facoltativi: un totale incompleto rimane sconosciuto, non viene trattato come zero. Le note e lo storico non compaiono sulla carta cliente. Le registrazioni precedenti prive di acquisti mantengono dati e timbri, con uno storico dimostrativo aggiunto una sola volta ai soli clienti fittizi originali privi di acquisti.

`registerPurchase(state, customerId, draft)` in `src/model.mjs` centralizza validazione e registrazione. Il record conserva ID acquisto, ID cliente, data, righe con nome, `sku`, `productId`, quantità e prezzo unitario in centesimi, totale, timbri assegnati, ID raccolta e origine (`source.system`, `source.externalId`). La UI usa origine `manual`; un futuro adattatore può mappare i dati di un gestionale a questo modello. La coppia origine/riferimento esterno deve essere unica per evitare doppi acquisti e doppi timbri. Per un'origine esterna il riferimento è obbligatorio. Il codice articolo non costituisce un collegamento attivo a un catalogo.

Questa demo continua a usare localStorage: non espone API, webhook o connettori reali. L'integrazione effettiva richiederà backend, autenticazione, separazione dei negozi e vincolo di unicità/transazione sul database. Nessuna credenziale di un sistema esterno va inserita nel browser.

La demo include 18 acquisti di esempio (tre per ciascuno dei sei clienti fittizi), con articoli generici, codici, quantità, prezzi e timbri storici. I prodotti ripetuti popolano il riepilogo delle abitudini. L'aggiornamento degli archivi precedenti usa `demoPurchasesVersion`: non sovrascrive i saldi o le anagrafiche, non modifica acquisti già registrati e non inventa acquisti per clienti aggiunti dall'utente. Il comando Ripristina demo ricrea anche gli acquisti dimostrativi.

## Grafici nella scheda cliente

La sezione Analisi acquisti mostra andamento mensile della spesa o del numero di acquisti e classifica dei cinque prodotti più acquistati per quantità. Il filtro copre gli ultimi 3, 6 o 12 mesi di calendario, incluso il mese corrente; i dati sono sempre limitati al cliente selezionato. Le barre mensili sono selezionabili con mouse, tocco e tastiera e riportano i valori del mese. Gli acquisti senza totale restano nel conteggio ma sono esclusi dalla spesa, con indicazione esplicita. I grafici si aggiornano dopo ogni registrazione. I tre riepiloghi testuali di abitudini, preferenze e note sono stati rimossi dalla pagina; i dati già salvati restano disponibili in Modifica dati.

## Consultazione e registrazione acquisti

La scheda presenta prima un riepilogo compatto con contatti, avanzamento della raccolta e totali, seguito da grafici e storico. **Nuovo acquisto** apre un pannello laterale (a schermo intero sui telefoni più piccoli) con focus sul prodotto. Il salvataggio aggiorna i dati e chiude il pannello; Chiudi ed Esc mantengono la bozza finché si resta sulla scheda e restituiscono il focus al pulsante iniziale. I nomi degli articoli già acquistati sono suggeriti nel campo prodotto, senza assegnare automaticamente prezzi precedenti. Lo storico mostra una riga per acquisto ed espone i dettagli all'espansione.

## Pacchetti della demo commerciale

Il selettore compatto Modalità demo, in fondo alla barra laterale sopra Confronta pacchetti e il titolare, cambia le funzionalità dimostrate senza modificare o cancellare i dati salvati. Il piano è indicato nel parametro URL `piano` e viene mantenuto entrando nella carta o nel portale cliente e tornando al pannello. Un parametro assente o non riconosciuto apre Carta.

| Pacchetto              | Link                                                                     | Attivazione | Canone    |
| ---------------------- | ------------------------------------------------------------------------ | ----------- | --------- |
| Carta                  | [Apri](https://borinsimone.github.io/fidelity-card/?piano=carta)         | 390 €       | 60 €/mese |
| Comunicazioni          | [Apri](https://borinsimone.github.io/fidelity-card/?piano=comunicazioni) | 490 €       | 75 €/mese |
| Carta + Schede clienti | [Apri](https://borinsimone.github.io/fidelity-card/?piano=schede)        | 490 €       | 75 €/mese |
| Completo               | [Apri](https://borinsimone.github.io/fidelity-card/?piano=completo)      | 590 €       | 90 €/mese |

Tutti includono anagrafica essenziale, carta, QR, timbri, premi e registro delle operazioni della raccolta. Comunicazioni abilita messaggi, template e automazioni; Schede abilita acquisti, storico e analisi. Completo abilita entrambi. Nel piano Carta il pulsante Dati apre solo i contatti essenziali; i campi delle comunicazioni e delle schede avanzate compaiono solo nei pacchetti che li includono. Gli acquisti sono esclusi anche dal registro e dalla ricerca dei pacchetti senza schede. Salvare un modulo ridotto conserva i dati degli altri moduli; rimuovere un numero di telefono revoca l'abilitazione WhatsApp che richiede quel numero.

Il comando Confronta pacchetti, in fondo alla barra laterale sopra il nome del titolare, apre due tab: Funzionalità e Prezzi. La prima mostra la matrice delle funzioni; la seconda riporta canoni e attivazione. I prezzi commerciali compaiono solo nella tab Prezzi: il selettore e il layout operativo rimangono senza importi commerciali. I controlli commerciali sono raccolti in fondo alla barra laterale, senza banner nell’area principale. Gli importi degli acquisti dimostrativi restano visibili perché fanno parte della gestione del cliente. Passando a un pacchetto che non include la schermata aperta si torna alla panoramica. La configurazione è centralizzata in `src/plans.ts` e il selettore in `src/PlanSelector.tsx`.

Il selettore è uno strumento commerciale della demo, non un sistema di autorizzazione o fatturazione. La versione di produzione dovrà verificare lato server il pacchetto attivo per ogni attività.

## Consegna commerciale locale

Il proprietario ha scelto di mantenere questa fase locale: nessun account o servizio a pagamento viene attivato. La demo è presentabile; la produzione con dati reali è una fase distinta, descritta nel piano del primo cliente.

- [Contesto prodotto e regole](PRODUCT.md)
- [Design system](DESIGN.md)
- [Guida alla presentazione e al recupero](docs/presentazione.md)
- [Base gratuita, limiti e attivazione del primo cliente](docs/primo-cliente.md)

La rifinitura include recupero non distruttivo dei salvataggi danneggiati, fallback agli errori di rendering, menu mobile con gestione di focus/Escape, tab delle comunicazioni da tastiera, contrasto dei testi operativi e controlli touch. I salvataggi non leggibili non vengono sostituiti automaticamente: è possibile scaricare l'originale e scegliere il ripristino.
