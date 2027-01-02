# Limiti per i negozi di sigarette elettroniche

Appunti raccolti il 2 gennaio 2027 per preparare la demo. Non sono un parere legale: prima di attivare il servizio per un negozio reale serve la verifica di un professionista.

## Cosa risulta dalle fonti

- **Pubblicità.** L'art. 21 comma 10 del [d.lgs. 6/2016](https://edizionieuropee.it/LAW/HTML/206/zn66_05_317.html) vieta le comunicazioni commerciali che promuovono, anche indirettamente, sigarette elettroniche e liquidi di ricarica nei servizi della società dell'informazione. Nel 2023 il [Tribunale di Torino](https://www.dirittodelrisparmio.it/2023/05/25/pubblicita-e-promozione-di-sigarette-elettroniche-e-liquidi-di-ricarica-il-tribunale-di-torino-accoglie-inibitoria-collettiva/) lo ha applicato a un'azienda del settore.
- **Raccolta con premio.** Il [Ministero](https://www.mimit.gov.it/it/mercato-e-consumatori/concorrenza-e-commercio/manifestazioni-a-premio/manifestazioni-vietate) elenca fra le manifestazioni vietate quelle che pubblicizzano prodotti soggetti a divieti di pubblicità. Il dubbio riguarda quindi la raccolta timbri in sé, non soltanto il premio scelto.
- **WhatsApp.** Le [regole di Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/policy-enforcement-violations) citano espressamente le sigarette elettroniche fra i prodotti non ammessi. Il modulo Comunicazioni non va proposto a questi negozi come pronto all'uso.
- **Minori.** La vendita ai minori di 18 anni è vietata e il venditore deve chiedere un documento, salvo maggiore età evidente.

## Scelte fatte nella demo

- Il premio è un oggetto estraneo allo svapo e i testi per il cliente non nominano prodotti.
- Gli articoli di esempio sono generici, senza marche, e compaiono solo nel pannello del negozio.
- L'avviso 18+ è presente nella carta, nell'accesso cliente e nella creazione di una carta (`adultsOnly` in `src/brand.mjs`).
- La pagina chiede ai motori di ricerca di non indicizzarla.
