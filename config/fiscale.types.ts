/**
 * Schema dei parametri fiscali di un anno.
 * Ogni anno ha il suo file (fiscale-2026.ts, fiscale-2027.ts, …) che esporta
 * un oggetto di questo tipo. Il codice di calcolo non contiene numeri fiscali.
 */

export type IdGruppoAteco =
  | "alimentari"
  | "commercio"
  | "ambulante-alimentari"
  | "ambulante-altro"
  | "costruzioni-immobiliari"
  | "intermediari"
  | "alloggio-ristorazione"
  | "professionali"
  | "altre";

export interface GruppoAteco {
  id: IdGruppoAteco;
  /** Nome breve mostrato nel menu a tendina */
  nome: string;
  /** Esempi di attività, per aiutare l'utente a scegliere */
  esempi: string;
  /** Divisioni/codici ATECO 2007 del gruppo (Allegato 4, L. 190/2014) */
  codiciAteco2007: string;
  /** Quota degli incassi che diventa reddito (es. 0.78 = 78%) */
  coefficiente: number;
}

export interface ParametriGestioneSpeciale {
  /** Aliquota IVS fino alla prima fascia di reddito */
  aliquota: number;
  /** Aliquota IVS oltre la prima fascia (aliquota + 1 punto) */
  aliquotaOltreFascia: number;
  /** Reddito minimale annuo su cui il contributo è dovuto comunque */
  minimale: number;
  /** Contributo IVS annuo sul minimale (minimale × aliquota), maternità esclusa */
  contributoIvsMinimale: number;
  /** Contributo maternità annuo (non soggetto alla riduzione del 35%) */
  maternitaAnnua: number;
  /** Limite della prima fascia di retribuzione pensionabile */
  primaFascia: number;
  /** Massimale di reddito imponibile */
  massimale: number;
}

export interface RegoleAcconto {
  /** Quota del dovuto dell'anno che va versata come acconto (1 = 100%) */
  percentualeTotale: number;
  /** Ripartizione dell'acconto totale tra prima e seconda rata (somma = 1) */
  quotaPrimaRata: number;
  quotaSecondaRata: number;
}

export interface ParametriFiscali {
  anno: number;
  /** Data (ISO) dell'ultima verifica complessiva del file */
  verificatoIl: string;

  gruppiAteco: GruppoAteco[];

  imposta: {
    aliquotaOrdinaria: number;
    aliquotaStartup: number;
    /** Numero di anni (incluso quello di inizio) in cui vale l'aliquota ridotta */
    anniStartup: number;
  };

  soglie: {
    /** Limite di ricavi/compensi dell'anno precedente per restare nel regime */
    ricaviAccesso: number;
    /** Oltre questa soglia l'uscita è immediata, con IVA dall'operazione che sfora */
    ricaviUscitaImmediata: number;
    /** Limite redditi di lavoro dipendente/pensione dell'anno precedente */
    redditoLavoroDipendente: number;
    /** Limite spese per dipendenti e collaboratori dell'anno precedente */
    speseLavoroDipendente: number;
  };

  inps: {
    gestioneSeparata: {
      aliquota: number;
      massimale: number;
      /** Reddito minimo per l'accredito di 12 mesi (non è un contributo dovuto) */
      minimaleAccredito: number;
    };
    artigiani: ParametriGestioneSpeciale;
    commercianti: ParametriGestioneSpeciale;
    /** Riduzione contributiva opzionale per artigiani/commercianti forfettari */
    riduzioneForfettari: number;
  };

  acconti: {
    imposta: RegoleAcconto & {
      /** L'acconto è dovuto solo se l'imposta è pari o superiore a questo importo */
      sogliaMinimaDovuto: number;
      /** Se la prima rata non supera questo importo, l'acconto si paga in un'unica rata a novembre */
      primaRataMinima: number;
    };
    gestioneSeparata: RegoleAcconto;
    /** Contributi sul reddito eccedente il minimale (artigiani/commercianti) */
    eccedenzaMinimale: RegoleAcconto;
  };

  scadenze: {
    /** Saldo anno precedente + 1° acconto anno corrente */
    primoAcconto: string;
    /** 2° acconto anno corrente */
    secondoAcconto: string;
    /** Saldo di questo anno + 1° acconto anno successivo */
    saldoAnnoSuccessivo: string;
    /** 2° acconto anno successivo */
    secondoAccontoAnnoSuccessivo: string;
    /** Quattro rate dei contributi fissi sul minimale (artigiani/commercianti) */
    rateMinimale: [string, string, string, string];
  };
}
