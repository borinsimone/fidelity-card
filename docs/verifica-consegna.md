# Verifica della consegna locale

## Perimetro

Rifinitura della demo commerciale esistente. Identità e layout operativo preservati; nessun backend o servizio esterno attivato, come richiesto. Costi e configurazioni della futura produzione sono nel piano del primo cliente.

## Critique UX

L'azione principale resta trovare il cliente e aggiungere un timbro; la scheda conserva acquisti, storico e analisi. I controlli commerciali sono nella sidebar, fuori dal percorso operativo. Nessuna nuova schermata promozionale aggiunta. Le schermate esaminate in Chromium includono panoramica e scheda a 1440 e 320 px; i test producono anche prove a 390 e 768 px. Il breadcrumb si tronca quando necessario, mentre nome cliente e titolo completo restano nel contenuto.

Problemi pertinenti corretti:

- P1: un salvataggio non valido veniva sostituito automaticamente. Ora è conservato ed esportabile prima del ripristino esplicito.
- P1: menu mobile senza contenimento del focus e tab delle comunicazioni senza comportamento completo da tastiera. Ora focus, Escape, frecce e Home/End sono verificati.
- P2: contrasto insufficiente di testi secondari operativi e controlli piccoli su touch. Corretti i colori e verificati rapporti di almeno 4,5:1 per le etichette principali campionate; correzione di overflow della barra superiore a 320 px.
- P2: errori di rendering senza percorso di recupero. Fallback con ricaricamento senza cancellazione dei salvataggi, verificato con errore indotto.

## Audit tecnico

- Accessibilità: nomi delle modali, focus della sidebar, tab, messaggi di errore e contrasto dei campioni verificati. Non è una certificazione WCAG completa.
- Responsive: test da 320 a 1440 px, senza overflow orizzontale nei flussi coperti. Le viewport sono emulate, non dispositivi fisici.
- Performance: nessuna nuova dipendenza runtime. Font locali e bundle Vite. Non è stato svolto un benchmark Lighthouse o su rete mobile reale.
- Design system: token dei testi secondari e correttivi finali centralizzati. Il tema resta chiaro; non è stata introdotta una modalità scura del gestionale.
- Integrità: detector Impeccable sui file cambiati senza segnalazioni; ispezione dei render e prove funzionali separate dal detector.

## Controlli ripetibili

`npm run format:check`, `npm test`, `npm run build`, `npm run test:browser`, `git diff --check`.

La suite comprende 27 test di dominio/persistenza e 48 test nel browser. Copre i flussi già presenti, separazione dei pacchetti, acquisti e importi, preferenze, simulazioni e casi di recupero. La CI esegue formattazione, test e build prima di pubblicare; conserva i risultati browser per 7 giorni in caso di errore.

## Limiti dichiarati

LocalStorage non offre isolamento sicuro, transazioni fra dispositivi o backup di produzione. Email, accessi e WhatsApp restano simulati. Non sono stati verificati invii reali, restore Postgres, Safari/Firefox o hardware POS. Non si può dichiarare questa versione pronta a trattare dati reali: l'attivazione del primo cliente richiede il collaudo descritto nel documento dedicato.
