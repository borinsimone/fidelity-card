# Fidelity

## Obiettivo e pubblico

Demo commerciale di una carta fedeltà digitale per attività con una sede e tre operatori. Il gestore deve trovare il cliente, assegnare timbri, riscattare un premio e, nei piani che lo prevedono, registrare acquisti e preparare comunicazioni. Il cliente consulta la carta tramite QR e percorso email dimostrativo.

## Stato della consegna

Per decisione del proprietario, questa fase rimane locale: dati fittizi nel browser, nessun servizio a pagamento attivato. La pubblicazione statica serve esclusivamente a presentare il prodotto. Non è un servizio di produzione per dati reali.

Il sito permette di provare i flussi senza email o messaggi reali. Lo stato simulato resta esplicito, soprattutto per WhatsApp. Non promettere invii o accessi sicuri che non sono stati implementati.

## Configurazioni

Fonte dei prezzi e delle capacità: `src/plans.ts`.

| Configurazione         | Attivazione |    Canone |
| ---------------------- | ----------: | --------: |
| Carta                  |       390 € | 60 €/mese |
| Comunicazioni          |       490 € | 75 €/mese |
| Carta + Schede clienti |       490 € | 75 €/mese |
| Completo               |       590 € | 90 €/mese |

Le modalità sono strumenti di presentazione. Il cambio non deve eliminare dati dei moduli nascosti. I prezzi compaiono solo nella tab Prezzi del confronto; il selettore rimane nella parte bassa della sidebar. Logo e colori standard inclusi; stile su misura, integrazioni e consumi esterni separati.

## Regole da preservare

- Una carta non può superare il proprio traguardo o avere timbri negativi.
- Correzione con motivazione; riscatto solo a raccolta completa.
- Le raccolte iniziate mantengono le proprie condizioni fino al riscatto.
- Acquisto e relativi timbri sono una sola operazione: errore significa nessuna modifica.
- Importi in centesimi; importo mancante diverso da zero.
- Preferenze WhatsApp esplicite; revoche e assenza di numero escludono gli invii.
- Nessuna equivalenza fra simulazione, invio, consegna e lettura.
- Backup locale danneggiato conservato finché non viene scelto il ripristino.

## Esclusioni di questa fase

Backend, autenticazione reale, invii, dati sincronizzati fra dispositivi, collegamenti cassa/POS, fatturazione automatica e app native. L'attivazione del primo cliente segue `docs/primo-cliente.md`.
