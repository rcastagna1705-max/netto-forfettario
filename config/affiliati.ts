/**
 * Link di affiliazione (SEGNAPOSTO: URL fittizi da sostituire con quelli reali).
 * Ogni link viene mostrato con rel="sponsored nofollow" e la dicitura "link affiliato".
 */
/**
 * Interruttore del riquadro "Vuoi che qualcuno lo faccia per te?".
 * false = riquadro nascosto e nessun riferimento agli affiliati nel sito.
 * Mettilo a true dopo aver sostituito gli URL qui sotto con i link affiliati reali.
 */
export const MOSTRA_AFFILIATI = false;

export interface Affiliato {
  id: string;
  nome: string;
  descrizione: string;
  punti: string[];
  prezzoIndicativo: string;
  url: string;
}

export const AFFILIATI: Affiliato[] = [
  {
    id: "commercialista-a",
    nome: "Commercialista Online A",
    descrizione: "Apertura partita IVA e gestione completa del forfettario.",
    punti: ["Dichiarazione dei redditi inclusa", "F24 preparati per te", "Consulente dedicato"],
    prezzoIndicativo: "da 29 €/mese",
    url: "https://example.com/affiliato/commercialista-a?ref=nettoforfettario",
  },
  {
    id: "commercialista-b",
    nome: "Commercialista Online B",
    descrizione: "App per fatture elettroniche più commercialista.",
    punti: ["Fatturazione elettronica", "Calcolo tasse in tempo reale", "Supporto via chat"],
    prezzoIndicativo: "da 25 €/mese",
    url: "https://example.com/affiliato/commercialista-b?ref=nettoforfettario",
  },
  {
    id: "commercialista-c",
    nome: "Commercialista Online C",
    descrizione: "Pacchetto annuale per professionisti e artigiani.",
    punti: ["Prima consulenza gratuita", "Gestione INPS e scadenze", "Prezzo fisso annuale"],
    prezzoIndicativo: "da 299 €/anno",
    url: "https://example.com/affiliato/commercialista-c?ref=nettoforfettario",
  },
];

/** true solo se il riquadro è acceso e c'è almeno un affiliato. */
export const AFFILIATI_ATTIVI = MOSTRA_AFFILIATI && AFFILIATI.length > 0;
