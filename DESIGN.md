# Design system esistente

## Modalità Operate

Pubblico: personale al banco. Priorità: trovare il cliente e completare un'operazione senza perdere il contesto. Conservare il sistema visivo corrente, senza trasformarlo in una landing page.

## Identità

La vista del cliente porta il marchio del negozio: fondo notte `#0b0c22`, gradiente blu, viola e magenta preso dal logo, titoli in Unbounded. I timbri sono gocce che vanno dal blu al magenta lungo la raccolta; il timbro appena aggiunto cade sulla carta. Il gradiente è riservato a carta, premio pronto e azione principale del cliente.

Il pannello resta una superficie di lavoro: fondo chiaro, sidebar notte, indaco `#3b3fd8` per le azioni, magenta chiaro solo per il premio pronto. DM Sans per contenuti e controlli, Manrope per titoli. Icone Lucide e cifre tabulari.

Il telefono nella panoramica mostra lo stesso layout del telefono reale, ridotto con `zoom`: non creare misure separate.

## Composizione

Sidebar con navigazione operativa; strumenti commerciali in fondo. Titolo e azione principale nella testata del contenuto. Dettaglio cliente a piena larghezza. Anteprima telefono nella panoramica. Su mobile la sidebar è un pannello con focus contenuto e chiusura Escape; i comandi operativi hanno bersagli di almeno 44 px dove verificati.

## Stati e accessibilità

Focus visibile, modali con nome accessibile, tab delle comunicazioni navigabili con frecce/Home/End. Testi secondari operativi con colore `--text-secondary`. `src/refinements.css` contiene i correttivi finali del sistema esistente; non usarlo per creare un secondo tema.

Gli errori devono spiegare il recupero. Nessuna cancellazione automatica dei salvataggi non leggibili. La demo conserva le avvertenze pertinenti ai flussi simulati. Rispetto delle preferenze di movimento ridotto già in `styles.css`.

## Verifica

Playwright avvia il build locale in Chromium, verifica flussi e overflow, e produce screenshot per desktop/tablet/mobile. Le viewport emulate non equivalgono a test su dispositivi fisici o a una certificazione WCAG.
