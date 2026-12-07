# Fidelity — demo carta fedeltà digitale

Una demo interattiva, neutra e senza riferimenti a settori specifici, da mostrare ai potenziali clienti. Pannello negoziante e carta del consumatore condividono la stessa identità visiva, personalizzabile in tempo reale.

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
6. In **La tua carta**, modifica nome, monogramma, colore e stile. L'anteprima cambia subito; salva per applicare le modifiche.
7. In **Premio e raccolta**, cambia regalo e numero di timbri. Le raccolte iniziate mantengono le condizioni precedenti; le carte vuote e le raccolte successive ricevono le nuove regole.
8. Apri **Vista cliente** per mostrare la carta a schermo intero.
9. Usa il pulsante di ripristino nella barra superiore prima della prossima presentazione.

## Ambito della demo

- I dati sono fittizi e vengono conservati solo nel `localStorage` del browser. Usa esclusivamente dati di prova.
- Le schede aperte nello stesso browser si aggiornano tramite eventi `storage`; non esiste sincronizzazione fra dispositivi o browser diversi.
- Il QR contiene il link della carta dimostrativa. Non assegna timbri e non sostituisce un sistema di identificazione sicuro. Con un indirizzo localhost non è raggiungibile da un altro dispositivo.
- Nessuna autenticazione reale, invio email, pagamento, caricamento logo, integrazione Wallet o scansione tramite fotocamera.
- Il monogramma è personalizzabile; l'upload del logo è uno sviluppo futuro.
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

Il progetto è React + TypeScript + Vite, senza servizi a pagamento o variabili d'ambiente richieste per la demo. I font sono distribuiti con l'app: nessuna chiamata a Google Fonts.

Per un hosting statico o Vercel:

- Comando di installazione: `npm ci`
- Comando di build: `npm run build`
- Cartella da pubblicare: `dist`

Pannello e carta usano la stessa pagina; la vista del cliente usa i parametri `?view=card&client=...`, quindi non richiede regole di riscrittura per route annidate. Il nome e i colori della carta rimangono locali al browser: per impostare una diversa presentazione iniziale globale, aggiorna `createDemo()` in `src/model.mjs`.

## Struttura

- `src/App.tsx`: pannello, editor, finestre di conferma e carta cliente.
- `src/model.mjs`: regole della raccolta e validazione dei dati salvati.
- `src/styles.css`: layout responsive e identità visiva.
- `tests/model.test.mjs`: verifiche del dominio.
- `tests/browser/demo.spec.ts`: verifiche dell'interfaccia.
