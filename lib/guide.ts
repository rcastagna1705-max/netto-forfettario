/**
 * Contenuti delle guide SEO.
 * I numeri NON sono scritti a mano: sono calcolati con simula() e i parametri dell'anno,
 * così testo e simulatore precompilato restano sempre coerenti con config/fiscale-AAAA.ts.
 */
import { parametriAnno } from "@/config/fiscale";
import type { StatoSimulatore } from "@/components/Simulatore";
import { calcolaScadenze, simula, type InputSimulazione } from "@/lib/calcolo";
import { euro, percentuale } from "@/lib/format";

const P = parametriAnno();

export interface Sezione {
  titolo: string;
  paragrafi: string[];
  elenco?: string[];
}

export interface Faq {
  domanda: string;
  risposta: string;
}

export interface Guida {
  slug: string;
  titolo: string;
  descrizione: string;
  pubblicata: string;
  aggiornata: string;
  /** Valori con cui il simulatore della guida parte già compilato */
  simulatore: Partial<StatoSimulatore>;
  sezioni: Sezione[];
  faq: Faq[];
}

const DATA = "2026-12-19";

function gs(incassi: number, anno: number, requisiti: boolean): InputSimulazione {
  return { incassiAnnui: incassi, gruppoAteco: "professionali", annoDiAttivita: anno, requisitiStartup: requisiti, gestione: "separata" };
}

/* ------------------------------------------------------------------ */
function guida30000(): Guida {
  const g5 = simula(gs(30_000, 1, true), P);
  const g15 = simula(gs(30_000, 6, false), P);
  const art = simula(
    { incassiAnnui: 30_000, gruppoAteco: "altre", annoDiAttivita: 6, requisitiStartup: false, gestione: "artigiani" },
    P,
  );
  const artRid = simula(
    { incassiAnnui: 30_000, gruppoAteco: "altre", annoDiAttivita: 6, requisitiStartup: false, gestione: "artigiani", riduzione: "forfettari" },
    P,
  );
  const coeffProf = percentuale(g5.coefficiente, 0);

  return {
    slug: "quante-tasse-paga-forfettario-30000-euro",
    titolo: `Quante tasse paga un forfettario con 30.000 € di incassi (${P.anno})`,
    descrizione: `Esempi di calcolo ${P.anno} per un forfettario con 30.000 € di incassi: imposta sostitutiva al 5% e al 15%, contributi INPS e netto mensile.`,
    pubblicata: DATA,
    aggiornata: DATA,
    simulatore: { incassiAnnui: "30.000", gruppo: "professionali", anno: "6", requisiti: false, gestione: "separata" },
    sezioni: [
      {
        titolo: "La risposta breve",
        paragrafi: [
          `Un professionista in Gestione Separata con 30.000 € di incassi paga in tutto circa ${euro(g15.totaleDaPagare)} all'anno tra tasse e contributi con l'aliquota al 15%, e circa ${euro(g5.totaleDaPagare)} se ha diritto all'aliquota al 5%.`,
          `Il netto è quindi tra ${euro(g15.nettoAnnuo)} e ${euro(g5.nettoAnnuo)} all'anno, cioè tra ${euro(g15.nettoMensile)} e ${euro(g5.nettoMensile)} al mese.`,
        ],
      },
      {
        titolo: "Il calcolo passo per passo (professionista, 15%)",
        paragrafi: [`Ecco come si arriva al risultato per un consulente con coefficiente di redditività del ${coeffProf}.`],
        elenco: [
          `Reddito forfettario: 30.000 € × ${coeffProf} = ${euro(g15.redditoForfettario)}`,
          `Contributi Gestione Separata: ${euro(g15.redditoForfettario)} × ${percentuale(P.inps.gestioneSeparata.aliquota)} = ${euro(g15.contributi.totale)}`,
          `Reddito imponibile: ${euro(g15.redditoForfettario)} − ${euro(g15.contributi.totale)} = ${euro(g15.redditoImponibile)}`,
          `Imposta sostitutiva: ${euro(g15.redditoImponibile)} × 15% = ${euro(g15.imposta)}`,
          `Netto: 30.000 € − ${euro(g15.totaleDaPagare)} = ${euro(g15.nettoAnnuo)}`,
        ],
      },
      {
        titolo: "E se sono un artigiano?",
        paragrafi: [
          `Con 30.000 € di incassi e coefficiente del ${percentuale(art.coefficiente, 0)}, un artigiano paga ${euro(art.contributi.totale)} di contributi INPS, di cui ${euro(art.contributi.fissi)} fissi anche se non incassa nulla. Imposta al 15%: ${euro(art.imposta)}. Netto: ${euro(art.nettoAnnuo)}.`,
          `Con la riduzione contributiva del 35% i contributi scendono a ${euro(artRid.contributi.totale)} e il netto sale a ${euro(artRid.nettoAnnuo)}, ma si matura meno pensione.`,
        ],
      },
      {
        titolo: "Quanto accantonare",
        paragrafi: [
          `Nel caso del professionista al 15% conviene mettere da parte il ${g15.percentualeAccantonamentoArrotondata}% di ogni fattura incassata. Prova a cambiare i valori nel simulatore qui sotto, è già compilato con questo esempio.`,
        ],
      },
    ],
    faq: [
      {
        domanda: "Quante tasse paga un forfettario con 30.000 euro?",
        risposta: `Un professionista in Gestione Separata paga circa ${euro(g15.imposta)} di imposta sostitutiva al 15% (${euro(g5.imposta)} al 5%) più ${euro(g15.contributi.totale)} di contributi INPS, per un netto di circa ${euro(g15.nettoAnnuo)} all'anno.`,
      },
      {
        domanda: "Quanto resta al mese a un forfettario con 30.000 euro?",
        risposta: `Circa ${euro(g15.nettoMensile)} al mese con l'aliquota al 15% e circa ${euro(g5.nettoMensile)} con l'aliquota al 5%, per un professionista in Gestione Separata.`,
      },
      {
        domanda: "I contributi INPS si deducono nel forfettario?",
        risposta: "Sì: i contributi previdenziali obbligatori versati si sottraggono dal reddito forfettario prima di calcolare l'imposta sostitutiva.",
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
function guida5o15(): Guida {
  const a5 = simula(gs(30_000, 1, true), P);
  const a15 = simula(gs(30_000, 1, false), P);
  const risparmioAnno = a15.imposta - a5.imposta;

  return {
    slug: "forfettario-5-o-15-requisiti",
    titolo: "Forfettario al 5% o al 15%: requisiti e differenze",
    descrizione:
      "Chi ha diritto all'aliquota del 5% nel regime forfettario, per quanti anni vale e quanto si risparmia rispetto al 15%. Con simulatore.",
    pubblicata: DATA,
    aggiornata: DATA,
    simulatore: { incassiAnnui: "30.000", gruppo: "professionali", anno: "1", requisiti: true, gestione: "separata" },
    sezioni: [
      {
        titolo: "Le due aliquote",
        paragrafi: [
          `Nel regime forfettario l'imposta sostitutiva è del ${percentuale(P.imposta.aliquotaOrdinaria, 0)}. Per le nuove attività scende al ${percentuale(P.imposta.aliquotaStartup, 0)} per i primi ${P.imposta.anniStartup} anni (l'anno di apertura e i quattro successivi), se si rispettano i requisiti.`,
        ],
      },
      {
        titolo: "I requisiti per il 5%",
        paragrafi: ["Servono tutte e tre le condizioni previste dall'art. 1, comma 65, della Legge 190/2014:"],
        elenco: [
          "nei tre anni precedenti non hai esercitato attività artistica, professionale o d'impresa, anche in forma associata o familiare;",
          "la nuova attività non è la mera prosecuzione di un'attività svolta prima come lavoro dipendente o autonomo (non conta la pratica obbligatoria per esercitare una professione);",
          `se prosegui un'attività svolta da un altro soggetto, i suoi ricavi dell'anno precedente non superano ${euro(P.soglie.ricaviAccesso)}.`,
        ],
      },
      {
        titolo: "Quanto si risparmia",
        paragrafi: [
          `Con 30.000 € di incassi da professionista, l'imposta è ${euro(a5.imposta)} al 5% contro ${euro(a15.imposta)} al 15%: circa ${euro(risparmioAnno)} in meno ogni anno, cioè circa ${euro(risparmioAnno * P.imposta.anniStartup)} in cinque anni a parità di incassi.`,
          "I contributi INPS non cambiano: l'aliquota ridotta riguarda solo l'imposta.",
        ],
      },
      {
        titolo: "Attenzione ai casi dubbi",
        paragrafi: [
          "Il caso più frequente di esclusione è chi lascia un lavoro dipendente e apre la partita IVA per fare la stessa attività, magari per lo stesso datore di lavoro. Nel dubbio, chiedi a un commercialista prima di applicare il 5%: in caso di errore si pagano la differenza, sanzioni e interessi.",
        ],
      },
    ],
    faq: [
      {
        domanda: "Per quanti anni vale l'aliquota al 5% nel forfettario?",
        risposta: `Per l'anno di inizio attività e i quattro successivi, quindi ${P.imposta.anniStartup} anni in totale, se si rispettano i requisiti.`,
      },
      {
        domanda: "Chi ha lavorato come dipendente può avere il 5%?",
        risposta:
          "Sì, purché la nuova attività non sia la mera prosecuzione del lavoro dipendente precedente e nei tre anni precedenti non sia stata esercitata un'attività d'impresa, artistica o professionale.",
      },
      {
        domanda: "Il 5% riduce anche i contributi INPS?",
        risposta: "No. L'aliquota ridotta riguarda solo l'imposta sostitutiva; i contributi previdenziali restano gli stessi.",
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
function guidaAccantonare(): Guida {
  const esempio = simula(gs(24_000, 1, true), P);
  const esempio15 = simula(gs(24_000, 6, false), P);
  const art = simula(
    { incassiAnnui: 24_000, gruppoAteco: "altre", annoDiAttivita: 6, requisitiStartup: false, gestione: "artigiani" },
    P,
  );
  const art60 = simula(
    { incassiAnnui: 60_000, gruppoAteco: "altre", annoDiAttivita: 6, requisitiStartup: false, gestione: "artigiani" },
    P,
  );
  // Primo anno: la prima scadenza è giugno dell'anno dopo (saldo + 1° acconto)
  const primoAnnoGiugno = calcolaScadenze(esempio, { gestione: "separata", annoDiAttivita: 1 }, P)[0]?.totale ?? 0;

  return {
    slug: "quanto-accantonare-tasse-partita-iva",
    titolo: "Quanto accantonare per le tasse con la partita IVA forfettaria",
    descrizione:
      "Che percentuale di ogni fattura mettere da parte nel regime forfettario: esempi per professionisti e artigiani e il problema del primo anno.",
    pubblicata: DATA,
    aggiornata: DATA,
    simulatore: { incassiAnnui: "24.000", gruppo: "professionali", anno: "1", requisiti: true, gestione: "separata" },
    sezioni: [
      {
        titolo: "La regola pratica",
        paragrafi: [
          "Ogni volta che incassi una fattura, sposta subito una percentuale fissa su un conto separato. Quella cifra non è tua: servirà per imposta sostitutiva e contributi.",
          `Per un professionista in Gestione Separata la percentuale è di solito tra il ${esempio.percentualeAccantonamentoArrotondata}% (aliquota 5%) e il ${esempio15.percentualeAccantonamentoArrotondata}% (aliquota 15%).`,
        ],
      },
      {
        titolo: "Perché per gli artigiani cambia con il reddito",
        paragrafi: [
          `Artigiani e commercianti pagano ${euro(art.contributi.fissi)} di contributi fissi anche con reddito basso. Così con 24.000 € di incassi serve accantonare il ${art.percentualeAccantonamentoArrotondata}%, mentre con 60.000 € basta il ${art60.percentualeAccantonamentoArrotondata}%.`,
        ],
      },
      {
        titolo: "Il primo anno: occhio a giugno",
        paragrafi: [
          `Nel primo anno non paghi acconti. Ma a giugno dell'anno dopo arrivano insieme il saldo del primo anno e il primo acconto del secondo. Con 24.000 € di incassi da professionista al 5% significa circa ${euro(primoAnnoGiugno)} in un colpo solo.`,
          "Per questo accantonare dal primo giorno è fondamentale: il simulatore mostra il calendario stimato dei versamenti.",
        ],
      },
      {
        titolo: "Come organizzarsi",
        paragrafi: [],
        elenco: [
          "apri un secondo conto (anche online, a costo zero) solo per le tasse;",
          "a ogni incasso sposta la percentuale indicata dal simulatore;",
          "ricalcola la percentuale quando cambiano molto i tuoi incassi previsti;",
          "a fine anno verifica con il commercialista se l'accantonamento basta.",
        ],
      },
    ],
    faq: [
      {
        domanda: "Quanto devo accantonare per le tasse in regime forfettario?",
        risposta: `Per un professionista in Gestione Separata circa il ${esempio.percentualeAccantonamentoArrotondata}% di ogni incasso con l'aliquota al 5% e circa il ${esempio15.percentualeAccantonamentoArrotondata}% con l'aliquota al 15%. Per artigiani e commercianti dipende molto dal reddito per via dei contributi fissi.`,
      },
      {
        domanda: "Perché il secondo anno di partita IVA si pagano tante tasse?",
        risposta:
          "Perché a giugno del secondo anno si paga il saldo del primo anno più il primo acconto dell'anno in corso, calcolato sull'imposta dell'anno prima.",
      },
      {
        domanda: "Devo accantonare anche per l'IVA?",
        risposta:
          "No: nel regime forfettario non si addebita l'IVA in fattura. Cambia se superi 100.000 € di incassi, perché esci subito dal regime.",
      },
    ],
  };
}

export const GUIDE: Guida[] = [guida30000(), guida5o15(), guidaAccantonare()];

export function trovaGuida(slug: string): Guida | undefined {
  return GUIDE.find((g) => g.slug === slug);
}
