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
   * Fonte: D.Lgs. 12 giugno 2025, n. 81, art. 1 (testo in vigore dal 13/6/2025 al 31/12/2026,
   * Normattiva): fino all'approvazione dei nuovi coefficienti basati su ATECO 2025, il reddito si
   * determina con il coefficiente dell'Allegato 4 "individuato sulla base del codice corrispondente
   * all'attività esercitata secondo la classificazione ATECO 2007". Verificato: 2026-12-19
   * I gruppi qui sotto sono quindi espressi in codici ATECO 2007: chi ha un codice ATECO 2025
   * deve risalire al codice 2007 corrispondente (tabella di raccordo ISTAT).
   * Le istruzioni Redditi PF 2026 (quadro LM, righi LM22-LM27) chiedono infatti i codici ATECO 2007.
   * Per il 2027: l'art. 1 è abrogato dal D.Lgs. 117/2026 (testo unico), controllare la nuova norma.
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
    // Fonte: L. 190/2014, art. 1, comma 57, lett. d-ter; soglia di 35.000 € fissata per il 2025
    // dall'art. 1, comma 12, L. 207/2024 ed estesa al 2026 dall'art. 1, comma 27, L. 199/2025
    // (testo della Gazzetta Ufficiale: «l'anno 2025» → «gli anni 2025 e 2026»). Verificato: 2026-12-19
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
      // Fonte: Circolare INPS n. 83/2025, par. 3: per gli artigiani l'aliquota è tutta IVS,
      // quindi la riduzione del 50% vale sull'intera aliquota. Verificato: 2026-12-19
      aliquotaNonRiducibileNuoviIscritti: 0,
      // Fonte: Circolare INPS n. 14/2026 (prima fascia 56.224 €). Verificato: 2026-12-19
      primaFascia: 56_224,
      // Fonte: Circolare INPS n. 14/2026, par. 4: massimale 122.295 € per chi è privo di anzianità
      // contributiva al 31/12/1995. Chi ha anzianità prima del 1996 ha un massimale di 93.707 €
      // (56.224 + 37.483): non gestito nella v1. Irrilevante sotto i 100.000 € di incassi.
      // Verificato: 2026-12-19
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
      // Fonte: Circolare INPS n. 83/2025, par. 3: l'aliquota aggiuntiva per l'indennizzo di
      // cessazione attività resta dovuta per intero; vale 0,48% (Circolare INPS n. 14/2026,
      // art. 1, comma 380, L. 178/2020). Verificato: 2026-12-19
      aliquotaNonRiducibileNuoviIscritti: 0.0048,
      // Fonte: Circolare INPS n. 14/2026. Verificato: 2026-12-19
      primaFascia: 56_224,
      // Fonte: Circolare INPS n. 14/2026, par. 4 (vedi nota sul massimale artigiani). Verificato: 2026-12-19
      massimale: 122_295,
    },
    // Fonte: L. 190/2014, art. 1, comma 77; Circolare INPS n. 14/2026, par. 8. Riduzione del 35%
    // su richiesta (domanda entro il 28 febbraio per chi è già in attività), sia sul minimale sia
    // sull'eccedenza. Il contributo di maternità (7,44 €) resta dovuto per intero: Circolare INPS
    // n. 35 del 19/02/2016, par. 1. Verificato: 2026-12-19
    riduzioneForfettari: 0.35,
    // Fonte: L. 207/2024, art. 1, comma 186; Circolare INPS n. 83 del 24/04/2025 (par. 2, 3 e 5);
    // richiamata dalla Circolare INPS n. 14/2026, par. 2. Riduzione del 50% della sola aliquota
    // IVS, sul minimale e sull'eccedenza, per 36 mesi dalla prima iscrizione ad artigiani o
    // commercianti avvenuta nel 2025. Su domanda; alternativa alla riduzione del 35%.
    // Maternità e 0,48% dei commercianti restano pieni. Nel 2026 copre tutto l'anno per ogni
    // iscritto 2025 (36 mesi da qualsiasi data del 2025 arrivano almeno a dicembre 2027).
    // Verificato: 2026-12-19
    riduzioneNuoviIscritti: {
      percentuale: 0.5,
      annoIscrizione: 2025,
      mesi: 36,
    },
  },

  acconti: {
    imposta: {
      // Fonte: art. 58 D.L. 124/2019 e Risoluzione Agenzia Entrate n. 93/E del 12/11/2019:
      // per i forfettari l'acconto (100% dell'imposta dell'anno precedente, metodo storico)
      // si versa in due rate del 50%. Verificato: 2026-12-19
      percentualeTotale: 1,
      quotaPrimaRata: 0.5,
      quotaSecondaRata: 0.5,
      // Fonte: Istruzioni Redditi PF 2026, Fascicolo 1, rigo RN61 (regole generali degli acconti):
      // l'acconto non è dovuto se l'imposta è inferiore a 52 €. Verificato: 2026-12-19
      sogliaMinimaDovuto: 52,
      // Fonte: Istruzioni Redditi PF 2026, Fascicolo 1, rigo RN61: si paga in un'unica soluzione
      // (a novembre) se la prima rata non supera 103,00 €. Con rate al 50% significa un acconto
      // totale fino a 206 €. Verificato: 2026-12-19
      primaRataMinima: 103,
    },
    gestioneSeparata: {
      // Fonte: Istruzioni Redditi PF 2026, Fascicolo 2, Appendice "INPS - Modalità di calcolo degli
      // acconti", punto 2: due acconti di pari importo, in totale le aliquote 2026 applicate
      // all'80% del reddito dell'anno precedente. Verificato: 2026-12-19
      percentualeTotale: 0.8,
      quotaPrimaRata: 0.5,
      quotaSecondaRata: 0.5,
    },
    eccedenzaMinimale: {
      // Fonte: Istruzioni Redditi PF 2026, Fascicolo 2, Appendice "INPS - Modalità di calcolo degli
      // acconti", punto 1: due acconti di pari importo, calcolati sul reddito eccedente il minimale
      // dell'anno precedente con minimali e aliquote dell'anno. Verificato: 2026-12-19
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
    // Fonte: art. 17, comma 1, D.P.R. 435/2001 (saldo e 1° acconto entro il 30 giugno; richiamato
    // nelle Istruzioni Redditi PF 2026, Fascicolo 1). Il 30/06/2027 è mercoledì. Verificato:
    // 2026-12-19. Salvo proroghe disposte nel 2027.
    saldoAnnoSuccessivo: "2027-06-30",
    // Fonte: Istruzioni Redditi PF 2026, Fascicolo 1 (2° acconto entro il 30 novembre). Il 30/11/2027
    // è martedì. Verificato: 2026-12-19. Salvo proroghe.
    secondoAccontoAnnoSuccessivo: "2027-11-30",
    // Fonte: Circolare INPS n. 14/2026, par. 9: quattro rate dei contributi sul minimale il
    // 18 maggio 2026, 20 agosto 2026, 16 novembre 2026 e 16 febbraio 2027. Verificato: 2026-12-19
    rateMinimale: ["2026-05-18", "2026-08-20", "2026-11-16", "2027-02-16"],
  },
};
