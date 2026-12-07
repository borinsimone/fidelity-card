# Fidelity — demo carta fedeltà digitale

Una demo interattiva, neutra e senza riferimenti a settori specifici, da mostrare ai potenziali clienti. Il negoziante gestisce clienti, timbri e premi; il cliente ritrova la carta tramite QR e un percorso dimostrativo di accesso via email. La grafica è configurata nel progetto, senza editor nel pannello del negoziante.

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

## Ambito della demo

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

Pannello e carta usano la stessa pagina; il portale cliente usa `?view=access` e l'anteprima del negoziante usa `?view=card&client=...`, quindi non servono regole di riscrittura per route annidate. Per impostare una diversa identità visiva aggiorna `createDemo()` in `src/model.mjs`, poi ripristina i dati locali della demo. Il salvataggio sulla Home dipende da browser e sistema operativo; per l'uso da telefono serve un indirizzo HTTPS raggiungibile.

## Struttura

- `src/App.tsx`: pannello, finestre di conferma e carta cliente.
- `src/Access.tsx`: portale email dimostrativo e QR del negozio.
- `src/InstallButton.tsx`: comando Home e istruzioni di installazione.
- `src/model.mjs`: regole della raccolta e validazione dei dati salvati.
- `src/styles.css`: layout responsive e identità visiva.
- `tests/model.test.mjs`: verifiche del dominio.
- `tests/browser/demo.spec.ts`: verifiche dell'interfaccia.
