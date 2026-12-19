/**
 * PARAMETRI FISCALI E PREVIDENZIALI 2026 — REGIME FORFETTARIO
 *
 * Questo è l'UNICO file che contiene numeri fiscali. Il calcolo li riceve come argomento.
 * Per il 2027: copia questo file in fiscale-2027.ts, aggiorna i valori e le fonti,
 * poi registralo in config/fiscale.ts.
 *
 * Legenda dei commenti:
 *   Fonte:        documento ufficiale da cui proviene il valore
 *   Verificato:   data in cui il valore è stato controllato
 *   // DA VERIFICARE  valore non confermato su una fonte ufficiale primaria
 *
 * Nota normativa: dal 1° gennaio 2027 la disciplina del forfettario (art. 1, commi 54-89,
 * L. 190/2014) confluisce negli artt. 232-243 del D.Lgs. 19 giugno 2026, n. 117 (testo unico).
 * Controllarlo quando si prepara fiscale-2027.ts.
 */

import type { ParametriFiscali } from "./fiscale.types";

export const fiscale2026: ParametriFiscali = {
  anno: 2026,
  verificatoIl: "2026-12-19",

  /**
   * COEFFICIENTI DI REDDITIVITÀ
   * Fonte: L. 190/2014, Allegato 4 (come modificato dalla L. 208/2015), tabella pubblicata
   *        dall'Agenzia delle Entrate: https://www.agenziaentrate.gov.it/portale/documents/20143/241180/nuovo+regime+forfetario+TabellaAteco_Nuovo+regime+forfetario_Tabella+Ateco+con+soglie+di+ricavi+e+percentuale+di+redditivit%C3%A0.pdf
   * Verificato: 2026-12-19
   *
   * RICLASSIFICAZIONE ATECO 2025: dal 1° gennaio 2025 è in vigore la classificazione ATECO 2025.
   * Secondo l'art. 1 del D.Lgs. 81/2025, finché non saranno approvati nuovi coefficienti,
   * si continua ad applicare la percentuale dell'Allegato 4 corrispondente al codice
   * ATECO 2007 dell'attività effettivamente esercitata. I gruppi qui sotto sono quindi
   * espressi in codici ATECO 2007: chi ha un codice ATECO 2025 deve risalire al codice 2007
   * corrispondente (tabella di raccordo ISTAT).
   * // DA VERIFICARE: la regola transitoria del D.Lgs. 81/2025 è stata letta su fonte secondaria
   * // (pmi.it, consultato il 2026-12-19), non sul testo in Gazzetta Ufficiale.
   */
  gruppiAteco: [
    {
      id: "professionali",
      nome: "Professionisti, consulenti, sanità, istruzione",
      esempi: "Consulenti aziendali (70), ingegneri e architetti (71), designer e traduttori (74), psicologi, formatori",
      codiciAteco2007: "64-65-66, da 69 a 75, 85, 86-87-88",
      coefficiente: 0.78, // Fonte: L. 190/2014, All. 4 (mod. L. 208/2015). Verificato: 2026-12-19
    },
    {
      id: "altre",
      nome: "Altre attività (servizi, artigianato, web, ecc.)",
      esempi: "Programmazione (62), estetisti, parrucchieri, riparazioni, manifattura, trasporti, attività artistiche",
      codiciAteco2007: "Tutti i codici non compresi negli altri gruppi (01-03, 05-09, 12-33, 35-39, 49-53, 58-63, 77-82, 84, 90-99)",
      coefficiente: 0.67, // Fonte: L. 190/2014, All. 4. Verificato: 2026-12-19
    },
    {
      id: "commercio",
      nome: "Commercio all'ingrosso e al dettaglio",
      esempi: "Negozi, e-commerce, vendita di beni",
      codiciAteco2007: "45, da 46.2 a 46.9, da 47.1 a 47.7, 47.9",
      coefficiente: 0.4, // Fonte: L. 190/2014, All. 4. Verificato: 2026-12-19
    },
    {
      id: "alloggio-ristorazione",
      nome: "Alloggio e ristorazione",
      esempi: "Bar, ristoranti, B&B imprenditoriali",
      codiciAteco2007: "55-56",
      coefficiente: 0.4, // Fonte: L. 190/2014, All. 4. Verificato: 2026-12-19
    },
    {
      id: "alimentari",
      nome: "Industrie alimentari e delle bevande",
      esempi: "Produzione alimentare, laboratori, birrifici",
      codiciAteco2007: "10-11",
      coefficiente: 0.4, // Fonte: L. 190/2014, All. 4. Verificato: 2026-12-19
    },
    {
      id: "ambulante-alimentari",
      nome: "Commercio ambulante di alimentari e bevande",
      esempi: "Banchi di mercato alimentari, street food ambulante",
      codiciAteco2007: "47.81",
      coefficiente: 0.4, // Fonte: L. 190/2014, All. 4. Verificato: 2026-12-19
    },
    {
      id: "ambulante-altro",
      nome: "Commercio ambulante di altri prodotti",
      esempi: "Banchi di mercato non alimentari",
      codiciAteco2007: "da 47.82 a 47.89",
      coefficiente: 0.54, // Fonte: L. 190/2014, All. 4 (mod. L. 208/2015). Verificato: 2026-12-19
    },
    {
      id: "intermediari",
      nome: "Intermediari del commercio (agenti e rappresentanti)",
      esempi: "Agenti di commercio, procacciatori d'affari",
      codiciAteco2007: "46.1",
      coefficiente: 0.62, // Fonte: L. 190/2014, All. 4 (mod. L. 208/2015). Verificato: 2026-12-19
    },
    {
      id: "costruzioni-immobiliari",
      nome: "Costruzioni e attività immobiliari",
      esempi: "Edilizia, impiantisti, agenti immobiliari",
      codiciAteco2007: "41-42-43, 68",
      coefficiente: 0.86, // Fonte: L. 190/2014, All. 4 (mod. L. 208/2015). Verificato: 2026-12-19
    },
  ],

  imposta: {
    // Fonte: L. 190/2014, art. 1, comma 64. Verificato: 2026-12-19
    aliquotaOrdinaria: 0.15,
    // Fonte: L. 190/2014, art. 1, comma 65 (introdotto dalla L. 208/2015). Verificato: 2026-12-19
    aliquotaStartup: 0.05,
    // Fonte: L. 190/2014, art. 1, comma 65: "per i primi cinque anni" (anno di inizio + 4). Verificato: 2026-12-19
    anniStartup: 5,
  },

  soglie: {
    // Fonte: L. 190/2014, art. 1, comma 54 (mod. L. 197/2022). Verificato: 2026-12-19
    ricaviAccesso: 85_000,
    // Fonte: L. 190/2014, art. 1, comma 71 (mod. L. 197/2022): uscita immediata, IVA
    // dall'operazione che fa superare la soglia. Verificato: 2026-12-19
    ricaviUscitaImmediata: 100_000,
    // Fonte: L. 190/2014, art. 1, comma 57, lett. d-ter; soglia di 35.000 € prorogata per il 2026
    // dall'art. 1, comma 27, L. 199/2025 (Legge di Bilancio 2026). Verificato: 2026-12-19
    // (letta su fonte secondaria pmi.it che cita la norma)
    redditoLavoroDipendente: 35_000,
    // Fonte: L. 190/2014, art. 1, comma 54, lett. b. Verificato: 2026-12-19
    speseLavoroDipendente: 20_000,
  },

  inps: {
    gestioneSeparata: {
      // Fonte: Circolare INPS n. 8 del 3 febbraio 2026, par. 1: liberi professionisti non
      // pensionati e senza altra copertura, aliquota totale 26,07% (25% + 0,72% + 0,35%).
      // Verificato: 2026-12-19
      aliquota: 0.2607,
      // Fonte: Circolare INPS n. 8/2026 (massimale 2026 = 122.295 €). Verificato: 2026-12-19
      massimale: 122_295,
      // Fonte: Circolare INPS n. 8/2026 (minimale 18.808 € per l'accredito dei 12 mesi).
      // Verificato: 2026-12-19
      minimaleAccredito: 18_808,
    },
    artigiani: {
      // Fonte: Circolare INPS n. 14 del 9 febbraio 2026 (aliquota 24%). Verificato: 2026-12-19
      aliquota: 0.24,
      // Fonte: Circolare INPS n. 14/2026 (+1 punto oltre la prima fascia). Verificato: 2026-12-19
      aliquotaOltreFascia: 0.25,
      // Fonte: Circolare INPS n. 14/2026 (reddito minimale 2026 = 18.808 €). Verificato: 2026-12-19
      minimale: 18_808,
      // Fonte: Circolare INPS n. 14/2026: 18.808 × 24% = 4.513,92 €. Verificato: 2026-12-19
      contributoIvsMinimale: 4_513.92,
      // Fonte: Circolare INPS n. 14/2026: maternità 0,62 €/mese = 7,44 €/anno. Verificato: 2026-12-19
      maternitaAnnua: 7.44,
      // Fonte: Circolare INPS n. 14/2026 (prima fascia 56.224 €). Verificato: 2026-12-19
      primaFascia: 56_224,
      // Fonte: Circolare INPS n. 14/2026, massimale per chi ha iniziato a versare dal 1996
      // (122.295 €). Chi ha anzianità contributiva prima del 1996 ha un massimale più basso.
      // DA VERIFICARE: valore letto sulla circolare GS n. 8/2026, non nel testo della circ. 14/2026.
      // Irrilevante per i forfettari sotto i 100.000 € di incassi.
      massimale: 122_295,
    },
    commercianti: {
      // Fonte: Circolare INPS n. 14/2026: 24% + 0,48% (indennizzo cessazione attività). Verificato: 2026-12-19
      aliquota: 0.2448,
      // Fonte: Circolare INPS n. 14/2026 (+1 punto oltre la prima fascia). Verificato: 2026-12-19
      aliquotaOltreFascia: 0.2548,
      // Fonte: Circolare INPS n. 14/2026. Verificato: 2026-12-19
      minimale: 18_808,
      // Fonte: Circolare INPS n. 14/2026: 18.808 × 24,48% = 4.604,20 €. Verificato: 2026-12-19
      contributoIvsMinimale: 4_604.2,
      // Fonte: Circolare INPS n. 14/2026. Verificato: 2026-12-19
      maternitaAnnua: 7.44,
      // Fonte: Circolare INPS n. 14/2026. Verificato: 2026-12-19
      primaFascia: 56_224,
      // DA VERIFICARE: vedi nota sul massimale artigiani.
      massimale: 122_295,
    },
    // Fonte: L. 190/2014, art. 1, comma 77; Circolare INPS n. 14/2026. Riduzione del 35% su
    // richiesta (domanda entro il 28 febbraio per chi è già in attività). Verificato: 2026-12-19
    // DA VERIFICARE: che la riduzione non si applichi al contributo di maternità
    // (qui la applichiamo solo alla quota IVS).
    riduzioneForfettari: 0.35,
  },

  acconti: {
    imposta: {
      // Fonte: art. 58 D.L. 124/2019 e Risoluzione Agenzia Entrate n. 93/E del 12/11/2019:
      // per i forfettari l'acconto (100% dell'imposta dell'anno precedente, metodo storico)
      // si versa in due rate del 50%. Verificato: 2026-12-19
      percentualeTotale: 1,
      quotaPrimaRata: 0.5,
      quotaSecondaRata: 0.5,
      // Fonte: istruzioni modello Redditi PF, quadro LM (rigo LM42): acconto non dovuto se
      // l'imposta non supera 51,65 €. Verificato: 2026-12-19 (su fonte secondaria fisco7.it)
      // DA VERIFICARE sul testo delle istruzioni ufficiali Redditi PF 2026.
      sogliaNonDovuto: 51.65,
      // Fonte: per i soggetti con rate al 50% la prima rata non è dovuta se inferiore a
      // 103,29 €, quindi acconto in unica rata a novembre sotto 206,58 €.
      // DA VERIFICARE sul testo delle istruzioni ufficiali Redditi PF 2026.
      sogliaRataUnica: 206.58,
    },
    gestioneSeparata: {
      // Fonte: prassi INPS consolidata (acconto 80% dei contributi dell'anno precedente,
      // in due rate del 40%). DA VERIFICARE su circolare INPS 2026 (letto su Il Sole 24 Ore,
      // Esperto Risponde).
      percentualeTotale: 0.8,
      quotaPrimaRata: 0.5,
      quotaSecondaRata: 0.5,
    },
    eccedenzaMinimale: {
      // DA VERIFICARE: acconto pari al 100% dei contributi sull'eccedenza dell'anno precedente,
      // in due rate del 50% (stesse scadenze delle imposte, Circolare INPS n. 62/2026).
      percentualeTotale: 1,
      quotaPrimaRata: 0.5,
      quotaSecondaRata: 0.5,
    },
  },

  scadenze: {
    // Fonte: Circolare INPS n. 62 del 27/05/2026: saldo 2025 e 1° acconto 2026 entro il
    // 30 giugno 2026 (o 30 luglio con maggiorazione 0,40%). Verificato: 2026-12-19
    primoAcconto: "2026-06-30",
    // Fonte: Circolare INPS n. 62/2026: 2° acconto 2026 entro il 30 novembre 2026. Verificato: 2026-12-19
    secondoAcconto: "2026-11-30",
    // DA VERIFICARE: termine ordinario (30 giugno) per il saldo 2026; possibili proroghe.
    saldoAnnoSuccessivo: "2027-06-30",
    // DA VERIFICARE: termine ordinario (30 novembre) per il 2° acconto 2027.
    secondoAccontoAnnoSuccessivo: "2027-11-30",
    // Rate dei contributi fissi sul minimale. Il 16 maggio 2026 era sabato, quindi 18 maggio
    // (fonte: fiscoetasse.com su Circolare INPS n. 14/2026).
    // DA VERIFICARE: 20 agosto 2026, 16 novembre 2026, 16 febbraio 2027 (scadenze ordinarie).
    rateMinimale: ["2026-05-18", "2026-08-20", "2026-11-16", "2027-02-16"],
  },
};
