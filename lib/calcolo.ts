/**
 * Calcolo "Quanto mi resta netto?" per il regime forfettario.
 *
 * Funzioni pure: ricevono gli input e i parametri dell'anno e restituiscono un risultato.
 * Nessun numero fiscale è scritto qui: arrivano tutti da config/fiscale-AAAA.ts.
 *
 * Semplificazioni v1 (spiegate anche nella pagina /come-calcoliamo):
 * - principio di cassa: contano gli incassi dell'anno;
 * - i contributi dedotti dal reddito sono quelli dello stesso anno (nella realtà si
 *   deducono i contributi effettivamente versati nell'anno, anche se riferiti all'anno prima);
 * - le basi imponibili INPS sono il reddito forfettario (incassi × coefficiente);
 * - un solo soggetto per impresa (nessun collaboratore familiare).
 */

import type { IdGruppoAteco, ParametriFiscali } from "@/config/fiscale.types";

export type Gestione = "separata" | "artigiani" | "commercianti" | "cassa";

/**
 * Riduzione contributiva per artigiani/commercianti (le due sono alternative):
 * - "forfettari": riduzione dei forfettari (35% nel 2026);
 * - "nuoviIscritti": riduzione per chi si è iscritto per la prima volta nell'anno indicato
 *   nel config (50% per gli iscritti 2025).
 */
export type Riduzione = "nessuna" | "forfettari" | "nuoviIscritti";

export interface InputSimulazione {
  /** Incassi annui previsti in euro. Ignorato se è presente incassiMensili. */
  incassiAnnui?: number;
  /** Incassi mese per mese (12 valori). Se presente, sostituisce incassiAnnui. */
  incassiMensili?: number[];
  gruppoAteco: IdGruppoAteco;
  /** Anno di attività: 1 = primo anno */
  annoDiAttivita: number;
  /** L'utente dichiara di rispettare i requisiti per l'aliquota al 5% */
  requisitiStartup: boolean;
  gestione: Gestione;
  /** Solo per cassa professionale: aliquota come frazione (es. 0.14 = 14%) */
  aliquotaCassa?: number;
  /** Solo per artigiani/commercianti: riduzione contributiva scelta (default "nessuna") */
  riduzione?: Riduzione;
}

export type StatoSoglia = "ok" | "vicino" | "oltre-accesso" | "oltre-uscita";

export interface InfoSoglia {
  stato: StatoSoglia;
  /** Percentuale di avanzamento verso la soglia di accesso (può superare 100) */
  percentualeAccesso: number;
  sogliaAccesso: number;
  sogliaUscita: number;
  /** Indice del mese (0 = gennaio) in cui il cumulato supera la soglia di uscita, se noto */
  meseSforamentoUscita: number | null;
}

export interface DettaglioContributi {
  totale: number;
  /** Parte fissa (minimale + maternità), dovuta anche a reddito zero */
  fissi: number;
  /** Parte a percentuale (eccedenza minimale, Gestione Separata o cassa) */
  variabili: number;
}

export interface RisultatoSimulazione {
  incassi: number;
  coefficiente: number;
  redditoForfettario: number;
  contributi: DettaglioContributi;
  redditoImponibile: number;
  aliquotaImposta: number;
  imposta: number;
  totaleDaPagare: number;
  nettoAnnuo: number;
  nettoMensile: number;
  /** Quota di ogni incasso da accantonare (frazione, es. 0.2534). null se incassi = 0 */
  percentualeAccantonamento: number | null;
  /** Percentuale da mostrare: arrotondata per eccesso all'intero (es. 26) */
  percentualeAccantonamentoArrotondata: number | null;
  soglia: InfoSoglia;
  /** Il risultato non è attendibile (es. sopra 100.000 € si esce dal regime) */
  risultatoAffidabile: boolean;
  avvisi: string[];
}

/** Arrotonda al centesimo. */
export function arrotonda(n: number): number {
  // toPrecision(15) elimina gli errori di virgola mobile (es. 873,345 × 100 = 87334,49999…)
  const centesimi = Number((n * 100).toPrecision(15));
  return (Math.sign(centesimi) * Math.round(Math.abs(centesimi))) / 100;
}

/** Converte un valore in importo valido: NaN, infinito e negativi diventano 0. */
function importoValido(n: unknown): { valore: number; corretto: boolean } {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return { valore: 0, corretto: n !== undefined && n !== null && n !== "" };
  if (v < 0) return { valore: 0, corretto: true };
  return { valore: v, corretto: false };
}

export function trovaGruppo(params: ParametriFiscali, id: IdGruppoAteco) {
  const g = params.gruppiAteco.find((x) => x.id === id);
  if (!g) throw new Error(`Gruppo ATECO sconosciuto: ${id}`);
  return g;
}

/** Somma gli incassi (annui o mensili) e normalizza i valori non validi. */
export function totaleIncassi(input: Pick<InputSimulazione, "incassiAnnui" | "incassiMensili">): {
  totale: number;
  mensili: number[] | null;
  corretti: boolean;
} {
  if (input.incassiMensili && input.incassiMensili.length > 0) {
    let corretti = false;
    const mensili = input.incassiMensili.map((m) => {
      const r = importoValido(m);
      if (r.corretto) corretti = true;
      return r.valore;
    });
    return { totale: arrotonda(mensili.reduce((a, b) => a + b, 0)), mensili, corretti };
  }
  const r = importoValido(input.incassiAnnui ?? 0);
  return { totale: arrotonda(r.valore), mensili: null, corretti: r.corretto };
}

/** Aliquota dell'imposta sostitutiva: 5% nei primi N anni se si rispettano i requisiti. */
export function aliquotaImposta(
  params: ParametriFiscali,
  annoDiAttivita: number,
  requisitiStartup: boolean,
): number {
  const anno = Number.isFinite(annoDiAttivita) ? Math.floor(annoDiAttivita) : 0;
  const startup = requisitiStartup && anno >= 1 && anno <= params.imposta.anniStartup;
  return startup ? params.imposta.aliquotaStartup : params.imposta.aliquotaOrdinaria;
}

/** Contributi previdenziali sul reddito forfettario, secondo la gestione. */
export function calcolaContributi(
  params: ParametriFiscali,
  redditoForfettario: number,
  gestione: Gestione,
  opzioni: { aliquotaCassa?: number; riduzione?: Riduzione } = {},
): DettaglioContributi {
  const reddito = Math.max(0, redditoForfettario);

  switch (gestione) {
    case "separata": {
      const gs = params.inps.gestioneSeparata;
      const variabili = arrotonda(Math.min(reddito, gs.massimale) * gs.aliquota);
      return { totale: variabili, fissi: 0, variabili };
    }
    case "cassa": {
      const aliquota = Math.min(Math.max(opzioni.aliquotaCassa ?? 0, 0), 1);
      const variabili = arrotonda(reddito * (Number.isFinite(aliquota) ? aliquota : 0));
      return { totale: variabili, fissi: 0, variabili };
    }
    case "artigiani":
    case "commercianti": {
      const g = params.inps[gestione];
      const base = Math.min(reddito, g.massimale);
      const primaFascia = Math.max(0, Math.min(base, g.primaFascia) - g.minimale);
      const oltreFascia = Math.max(0, base - g.primaFascia);
      const nuovi = params.inps.riduzioneNuoviIscritti;

      if (opzioni.riduzione === "nuoviIscritti" && nuovi) {
        // Riduzione solo sulla parte IVS dell'aliquota; la parte non riducibile
        // (es. 0,48% dei commercianti) e la maternità restano piene.
        const nr = g.aliquotaNonRiducibileNuoviIscritti;
        const ridotta = (aliquota: number) => (aliquota - nr) * (1 - nuovi.percentuale) + nr;
        const scontoMinimale = g.minimale * (g.aliquota - nr) * nuovi.percentuale;
        const fissi = arrotonda(g.contributoIvsMinimale - scontoMinimale + g.maternitaAnnua);
        const variabili = arrotonda(primaFascia * ridotta(g.aliquota) + oltreFascia * ridotta(g.aliquotaOltreFascia));
        return { totale: arrotonda(fissi + variabili), fissi, variabili };
      }

      const fattore = opzioni.riduzione === "forfettari" ? 1 - params.inps.riduzioneForfettari : 1;
      const eccedenza = primaFascia * g.aliquota + oltreFascia * g.aliquotaOltreFascia;
      const fissi = arrotonda(g.contributoIvsMinimale * fattore + g.maternitaAnnua);
      const variabili = arrotonda(eccedenza * fattore);
      return { totale: arrotonda(fissi + variabili), fissi, variabili };
    }
  }
}

/** Stato rispetto alle soglie 85.000 € (permanenza) e 100.000 € (uscita immediata). */
export function verificaSoglie(
  params: ParametriFiscali,
  incassi: number,
  mensili: number[] | null,
): InfoSoglia {
  const { ricaviAccesso, ricaviUscitaImmediata } = params.soglie;
  let meseSforamentoUscita: number | null = null;
  if (mensili) {
    let cumulato = 0;
    for (let i = 0; i < mensili.length; i++) {
      cumulato += mensili[i];
      if (cumulato > ricaviUscitaImmediata) {
        meseSforamentoUscita = i;
        break;
      }
    }
  }
  let stato: StatoSoglia = "ok";
  if (incassi > ricaviUscitaImmediata) stato = "oltre-uscita";
  else if (incassi > ricaviAccesso) stato = "oltre-accesso";
  else if (incassi >= ricaviAccesso * 0.8) stato = "vicino";

  return {
    stato,
    percentualeAccesso: ricaviAccesso > 0 ? (incassi / ricaviAccesso) * 100 : 0,
    sogliaAccesso: ricaviAccesso,
    sogliaUscita: ricaviUscitaImmediata,
    meseSforamentoUscita,
  };
}

/** Simulazione completa. */
export function simula(input: InputSimulazione, params: ParametriFiscali): RisultatoSimulazione {
  const avvisi: string[] = [];
  const { totale: incassi, mensili, corretti } = totaleIncassi(input);
  if (corretti) avvisi.push("Alcuni importi non erano validi o erano negativi: li abbiamo considerati 0 €.");

  const gruppo = trovaGruppo(params, input.gruppoAteco);
  const coefficiente = gruppo.coefficiente;
  const redditoForfettario = arrotonda(incassi * coefficiente);

  let aliquotaCassa = input.aliquotaCassa;
  if (input.gestione === "cassa") {
    if (aliquotaCassa === undefined || !Number.isFinite(aliquotaCassa) || aliquotaCassa < 0 || aliquotaCassa > 1) {
      avvisi.push("Inserisci un'aliquota della cassa professionale tra 0% e 100%.");
      aliquotaCassa = Math.min(Math.max(Number.isFinite(aliquotaCassa) ? (aliquotaCassa as number) : 0, 0), 1);
    }
  }

  const speciale = input.gestione === "artigiani" || input.gestione === "commercianti";
  const nuovi = params.inps.riduzioneNuoviIscritti;
  let riduzione: Riduzione = speciale ? (input.riduzione ?? "nessuna") : "nessuna";
  if (riduzione === "nuoviIscritti" && !nuovi) {
    avvisi.push(`La riduzione per i nuovi iscritti non è prevista per il ${params.anno}: non la applichiamo.`);
    riduzione = "nessuna";
  }
  if (riduzione === "nuoviIscritti" && nuovi) {
    // Chi si è iscritto nell'anno X è al (anno - X + 1)° anno di attività
    const annoAtteso = params.anno - nuovi.annoIscrizione + 1;
    if (Math.floor(input.annoDiAttivita) !== annoAtteso) {
      avvisi.push(
        `La riduzione del ${Math.round(nuovi.percentuale * 100)}% spetta solo a chi ha iniziato l'attività nel ${nuovi.annoIscrizione}: nel ${params.anno} è il ${annoAtteso}° anno di attività. Controlla l'anno che hai indicato.`,
      );
    }
  }

  const contributi = calcolaContributi(params, redditoForfettario, input.gestione, { aliquotaCassa, riduzione });

  const redditoImponibile = arrotonda(Math.max(0, redditoForfettario - contributi.totale));
  const aliquota = aliquotaImposta(params, input.annoDiAttivita, input.requisitiStartup);
  const imposta = arrotonda(redditoImponibile * aliquota);
  const totaleDaPagare = arrotonda(imposta + contributi.totale);
  const nettoAnnuo = arrotonda(incassi - totaleDaPagare);
  const nettoMensile = arrotonda(nettoAnnuo / 12);

  const percentualeAccantonamento = incassi > 0 ? totaleDaPagare / incassi : null;
  const percentualeAccantonamentoArrotondata =
    percentualeAccantonamento === null ? null : Math.ceil(arrotonda(percentualeAccantonamento * 100 * 100) / 100);

  const soglia = verificaSoglie(params, incassi, mensili);
  const risultatoAffidabile = soglia.stato !== "oltre-uscita";

  if (input.requisitiStartup && aliquota !== params.imposta.aliquotaStartup) {
    avvisi.push(
      `L'aliquota del 5% vale solo per i primi ${params.imposta.anniStartup} anni di attività: applichiamo il 15%.`,
    );
  }
  if (
    (input.gestione === "artigiani" || input.gestione === "commercianti") &&
    incassi > 0 &&
    redditoForfettario < params.inps[input.gestione].minimale
  ) {
    avvisi.push(
      "Il tuo reddito è sotto il minimale INPS: i contributi fissi pesano molto, quindi la percentuale da accantonare è alta.",
    );
  }
  if (nettoAnnuo < 0) {
    avvisi.push("Con questi incassi i contributi fissi superano quanto incassi: il netto è negativo.");
  }

  return {
    incassi,
    coefficiente,
    redditoForfettario,
    contributi,
    redditoImponibile,
    aliquotaImposta: aliquota,
    imposta,
    totaleDaPagare,
    nettoAnnuo,
    nettoMensile,
    percentualeAccantonamento,
    percentualeAccantonamentoArrotondata,
    soglia,
    risultatoAffidabile,
    avvisi,
  };
}

/** Quanto mettere da parte per una singola fattura incassata. */
export function quantoAccantonare(importoFattura: number, percentuale: number | null): number {
  const imp = importoValido(importoFattura).valore;
  if (percentuale === null || !Number.isFinite(percentuale) || percentuale <= 0) return 0;
  return arrotonda(imp * percentuale);
}

/* ------------------------------------------------------------------ */
/* Calendario scadenze                                                 */
/* ------------------------------------------------------------------ */

export interface VoceScadenza {
  descrizione: string;
  importo: number;
}

export interface Scadenza {
  data: string; // ISO yyyy-mm-dd
  titolo: string;
  voci: VoceScadenza[];
  totale: number;
}

/** Divide un acconto dell'imposta nelle due rate, applicando le soglie minime. */
export function rateAccontoImposta(
  params: ParametriFiscali,
  imposta: number,
): { prima: number; seconda: number } {
  const r = params.acconti.imposta;
  if (imposta < r.sogliaMinimaDovuto) return { prima: 0, seconda: 0 };
  const totale = arrotonda(imposta * r.percentualeTotale);
  const prima = arrotonda(totale * r.quotaPrimaRata);
  if (prima <= r.primaRataMinima) return { prima: 0, seconda: totale };
  return { prima, seconda: arrotonda(totale - prima) };
}

function rateAccontoContributi(
  params: ParametriFiscali,
  gestione: Gestione,
  contributiVariabili: number,
): { prima: number; seconda: number; totale: number } {
  let regola;
  if (gestione === "separata") regola = params.acconti.gestioneSeparata;
  else if (gestione === "artigiani" || gestione === "commercianti") regola = params.acconti.eccedenzaMinimale;
  else return { prima: 0, seconda: 0, totale: 0 }; // casse professionali: scadenze proprie
  const totale = arrotonda(contributiVariabili * regola.percentualeTotale);
  const prima = arrotonda(totale * regola.quotaPrimaRata);
  return { prima, seconda: arrotonda(totale - prima), totale };
}

function annoDi(iso: string): string {
  return iso.slice(0, 4);
}

function crea(data: string, titolo: string, voci: VoceScadenza[]): Scadenza {
  const filtrate = voci.filter((v) => v.importo > 0);
  return { data, titolo, voci: filtrate, totale: arrotonda(filtrate.reduce((a, v) => a + v.importo, 0)) };
}

/**
 * Calendario dei versamenti stimati.
 *
 * - Primo anno di attività: durante l'anno non si versano acconti. A giugno dell'anno
 *   dopo si paga il saldo (100%) più il primo acconto dell'anno successivo: è il
 *   classico "salasso" del secondo anno.
 * - Anni successivi: ipotizziamo incassi stabili, quindi gli acconti versati nell'anno
 *   (metodo storico) coincidono con l'imposta dell'anno e il saldo d'imposta è circa zero.
 */
export function calcolaScadenze(
  risultato: RisultatoSimulazione,
  input: Pick<InputSimulazione, "gestione" | "annoDiAttivita">,
  params: ParametriFiscali,
): Scadenza[] {
  const s = params.scadenze;
  const anno = params.anno;
  const primoAnno = Math.floor(input.annoDiAttivita) <= 1;
  const imp = rateAccontoImposta(params, risultato.imposta);
  const contr = rateAccontoContributi(params, input.gestione, risultato.contributi.variabili);
  const lista: Scadenza[] = [];

  // Contributi fissi artigiani/commercianti: 4 rate uguali
  if (input.gestione === "artigiani" || input.gestione === "commercianti") {
    const rata = arrotonda(risultato.contributi.fissi / 4);
    s.rateMinimale.forEach((data, i) => {
      const importo = i === 3 ? arrotonda(risultato.contributi.fissi - rata * 3) : rata;
      lista.push(crea(data, `Contributi fissi INPS (rata ${i + 1} di 4)`, [
        { descrizione: `Contributi sul minimale ${anno}`, importo },
      ]));
    });
  }

  const etichettaContributi = input.gestione === "separata" ? "contributi Gestione Separata" : "contributi INPS sull'eccedenza";

  if (primoAnno) {
    const saldoContributi = risultato.contributi.variabili;
    lista.push(
      crea(s.saldoAnnoSuccessivo, `Saldo ${anno} e 1° acconto ${anno + 1}`, [
        { descrizione: `Saldo imposta sostitutiva ${anno}`, importo: risultato.imposta },
        { descrizione: `1° acconto imposta ${anno + 1}`, importo: imp.prima },
        ...(contr.totale > 0
          ? [
              { descrizione: `Saldo ${etichettaContributi} ${anno}`, importo: saldoContributi },
              { descrizione: `1° acconto ${etichettaContributi} ${anno + 1}`, importo: contr.prima },
            ]
          : []),
      ]),
      crea(s.secondoAccontoAnnoSuccessivo, `2° acconto ${anno + 1}`, [
        { descrizione: `2° acconto imposta ${anno + 1}`, importo: imp.seconda },
        { descrizione: `2° acconto ${etichettaContributi} ${anno + 1}`, importo: contr.seconda },
      ]),
    );
  } else {
    const saldoContributi = arrotonda(risultato.contributi.variabili - contr.totale);
    const saldoImposta = arrotonda(risultato.imposta - imp.prima - imp.seconda);
    lista.push(
      crea(s.primoAcconto, `1° acconto ${anno}`, [
        { descrizione: `1° acconto imposta ${anno}`, importo: imp.prima },
        { descrizione: `1° acconto ${etichettaContributi} ${anno}`, importo: contr.prima },
      ]),
      crea(s.secondoAcconto, `2° acconto ${anno}`, [
        { descrizione: `2° acconto imposta ${anno}`, importo: imp.seconda },
        { descrizione: `2° acconto ${etichettaContributi} ${anno}`, importo: contr.seconda },
      ]),
      crea(s.saldoAnnoSuccessivo, `Saldo ${anno} (${annoDi(s.saldoAnnoSuccessivo)})`, [
        { descrizione: `Saldo imposta ${anno}`, importo: saldoImposta },
        { descrizione: `Saldo ${etichettaContributi} ${anno}`, importo: saldoContributi },
      ]),
    );
  }

  return lista.filter((x) => x.voci.length > 0).sort((a, b) => a.data.localeCompare(b.data));
}
