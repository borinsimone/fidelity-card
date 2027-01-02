# Presentazione al negozio

## Preparazione

Usare esclusivamente dati fittizi. Aprire la demo con `?piano=schede` (Carta + Schede clienti) e usare Ripristina demo prima di ogni incontro. Il ripristino cancella le modifiche locali: non eseguirlo se servono ancora per la dimostrazione precedente.

Per avviare in locale: `npm ci`, `npm run dev`, poi http://127.0.0.1:5187. Per provare il build: `npm run build`, `npm run preview`, poi http://127.0.0.1:5188. Questi indirizzi funzionano sul computer che avvia il server. Per aprire da un altro dispositivo usare il collegamento pubblico della demo, ricordando che ogni browser ha dati separati.

## Percorso di circa 5 minuti

1. Panoramica: mostra clienti, timbri e anteprima del telefono. Aggiungi un timbro a Sofia e apri la scheda.
2. Schede: registra un acquisto con prodotto neutro, quantità e prezzo, insieme a un timbro. Mostra storico e aggiornamento dei grafici. Non completare una raccolta oltre il traguardo.
3. Premio: apri la carta di Elena, riscatta il premio e mostra la nuova raccolta. Cambia il premio per mostrare che le raccolte già iniziate conservano le condizioni.
4. Esperienza cliente: Accesso cliente, Usa sofia@example.com, Ricevi il link, Apri link dimostrativo. Specifica che l'email è simulata e mostra le istruzioni per la Home.
5. Comunicazioni (non per i negozi di svapo, vedi [limiti del settore](settore-svapo.md); richiede il pacchetto Completo): scegli un modello, controlla il pubblico e l'anteprima, salva una bozza oppure conferma una simulazione. Mostra compleanni, anniversari e storico. La simulazione non contatta WhatsApp.
6. Confronto: apri Confronta pacchetti, poi Prezzi solo quando si discute l'offerta. Prova Carta e Carta + Schede: i moduli esclusi scompaiono senza cancellare i dati dimostrativi.

## Confini da comunicare

La demo illustra l'esperienza concordata. Accessi personali, dati condivisi, email e invii reali saranno attivati e collaudati per il primo cliente. Le integrazioni richiedono nome/versione del gestionale e verifica tecnica. Logo e colori standard inclusi; layout su misura e consumi WhatsApp separati.

## Recupero

Se compare Recuperiamo la demo, scaricare il salvataggio originale prima del ripristino. Se il browser non consente il salvataggio, è visibile un avviso: la prova continua in memoria, ma chiudendo la pagina le modifiche possono andare perse. Se una pagina si interrompe, Ricarica non cancella i dati già salvati.
