import type { Metadata } from "next";
import { parametriAnno } from "@/config/fiscale";
import { dataLunga, euroCent, percentuale } from "@/lib/format";

const P = parametriAnno();
const A = P.inps.artigiani;
const C = P.inps.commercianti;
const N = P.inps.riduzioneNuoviIscritti;

export const metadata: Metadata = {
  title: "Come calcoliamo",
  description: `La formula del simulatore forfettario ${P.anno}: coefficienti, imposta sostitutiva, contributi INPS, acconti e fonti ufficiali.`,
  alternates: { canonical: "/come-calcoliamo/" },
};

export default function ComeCalcoliamo() {
  return (
    <article className="prosa text-lg">
      <h1 className="mb-4 text-3xl font-extrabold sm:text-4xl">Come calcoliamo</h1>
      <p>
        Parametri dell&apos;anno <strong>{P.anno}</strong>, verificati il {dataLunga(P.verificatoIl)}. Tutti i valori
        sono raccolti in un unico file di configurazione, con la fonte di ciascuno.
      </p>

      <h2>La formula in 4 passi</h2>
      <ol>
        <li>
          <strong>Reddito forfettario</strong> = incassi × coefficiente di redditività del tuo gruppo di attività.
        </li>
        <li>
          <strong>Contributi previdenziali</strong>, calcolati sul reddito forfettario secondo la tua gestione (vedi
          sotto).
        </li>
        <li>
          <strong>Reddito imponibile</strong> = reddito forfettario − contributi.
        </li>
        <li>
          <strong>Imposta sostitutiva</strong> = reddito imponibile × {percentuale(P.imposta.aliquotaStartup, 0)} (primi{" "}
          {P.imposta.anniStartup} anni, se hai i requisiti) oppure × {percentuale(P.imposta.aliquotaOrdinaria, 0)}.
        </li>
      </ol>
      <p>
        <strong>Netto</strong> = incassi − imposta − contributi. <strong>Quota da accantonare</strong> = (imposta +
        contributi) ÷ incassi, arrotondata per eccesso all&apos;intero.
      </p>

      <h2>Coefficienti di redditività</h2>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th scope="col">Attività</th>
              <th scope="col">Codici ATECO 2007</th>
              <th scope="col">Coefficiente</th>
            </tr>
          </thead>
          <tbody>
            {P.gruppiAteco.map((g) => (
              <tr key={g.id}>
                <td>{g.nome}</td>
                <td>{g.codiciAteco2007}</td>
                <td>{percentuale(g.coefficiente, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <strong>ATECO 2025.</strong> Dal 2025 è in vigore la nuova classificazione ATECO 2025. Finché non saranno
        approvati nuovi coefficienti, si applica la percentuale corrispondente al codice ATECO 2007 dell&apos;attività
        effettivamente svolta (D.Lgs. 81/2025). Se hai un codice ATECO 2025, risali al codice 2007 corrispondente con la
        tabella di raccordo ISTAT.
      </p>

      <h2>Contributi previdenziali</h2>
      <h3>Gestione Separata INPS</h3>
      <p>
        {percentuale(P.inps.gestioneSeparata.aliquota)} del reddito forfettario, fino al massimale di{" "}
        {euroCent(P.inps.gestioneSeparata.massimale)}. Non ci sono minimi fissi.
      </p>
      <h3>Artigiani e commercianti</h3>
      <ul>
        <li>
          Contributo fisso sul minimale di {euroCent(A.minimale)}: {euroCent(A.contributoIvsMinimale + A.maternitaAnnua)}{" "}
          per gli artigiani e {euroCent(C.contributoIvsMinimale + C.maternitaAnnua)} per i commercianti (maternità
          inclusa). È dovuto anche con reddito zero.
        </li>
        <li>
          Sulla parte di reddito oltre il minimale: {percentuale(A.aliquota)} (artigiani) o {percentuale(C.aliquota)}{" "}
          (commercianti) fino a {euroCent(A.primaFascia)}; un punto in più oltre questa soglia.
        </li>
        <li>
          Riduzione facoltativa del {percentuale(P.inps.riduzioneForfettari, 0)} per i forfettari, su domanda. La
          applichiamo alla parte IVS, non al contributo di maternità.
        </li>
        {N && (
          <li>
            In alternativa, riduzione del {percentuale(N.percentuale, 0)} per chi si è iscritto per la prima volta ad
            artigiani o commercianti nel {N.annoIscrizione}, per {N.mesi} mesi dall&apos;iscrizione, su domanda. Vale
            solo sull&apos;aliquota pensionistica (IVS), sia sul minimale sia sull&apos;eccedenza: restano pieni il
            contributo di maternità e, per i commercianti, lo {percentuale(C.aliquotaNonRiducibileNuoviIscritti)} per
            l&apos;indennizzo di cessazione attività. Nel {P.anno} la applichiamo a tutto l&apos;anno, perché i{" "}
            {N.mesi} mesi lo coprono per chiunque si sia iscritto nel {N.annoIscrizione}. Non verifichiamo il limite
            degli aiuti de minimis.
          </li>
        )}
      </ul>
      <h3>Cassa professionale</h3>
      <p>
        Applichiamo al reddito forfettario l&apos;aliquota che inserisci. Non consideriamo minimi fissi, contributo
        integrativo o regole particolari della tua cassa.
      </p>

      <h2>Acconti e scadenze</h2>
      <ul>
        <li>
          Imposta sostitutiva: acconto pari al {percentuale(P.acconti.imposta.percentualeTotale, 0)} dell&apos;imposta
          dell&apos;anno precedente (metodo storico), in due rate del{" "}
          {percentuale(P.acconti.imposta.quotaPrimaRata, 0)}. Non dovuto se l&apos;imposta è inferiore a{" "}
          {euroCent(P.acconti.imposta.sogliaMinimaDovuto)}; in un&apos;unica rata a novembre se la prima rata non
          supera {euroCent(P.acconti.imposta.primaRataMinima)}.
        </li>
        <li>
          Gestione Separata: acconto calcolato sull&apos;
          {percentuale(P.acconti.gestioneSeparata.percentualeTotale, 0)} del reddito dell&apos;anno precedente, in
          due rate uguali.
        </li>
        <li>
          Artigiani e commercianti: contributi fissi in quattro rate (
          {P.scadenze.rateMinimale.map(dataLunga).join(", ")}); contributi sull&apos;eccedenza con acconti alle stesse
          scadenze delle imposte.
        </li>
        <li>
          Scadenze {P.anno}: {dataLunga(P.scadenze.primoAcconto)} (saldo anno precedente e 1° acconto) e{" "}
          {dataLunga(P.scadenze.secondoAcconto)} (2° acconto).
        </li>
      </ul>

      <h2>Soglie</h2>
      <ul>
        <li>
          Oltre {euroCent(P.soglie.ricaviAccesso)} di incassi esci dal forfettario dall&apos;anno successivo.
        </li>
        <li>
          Oltre {euroCent(P.soglie.ricaviUscitaImmediata)} l&apos;uscita è immediata: l&apos;IVA si applica dalla
          fattura che fa superare la soglia e il resto dell&apos;anno segue il regime ordinario. Il simulatore in quel
          caso mostra un allarme e il risultato non è attendibile.
        </li>
      </ul>

      <h2>Semplificazioni di questa versione</h2>
      <ul>
        <li>
          <strong>Principio di cassa:</strong> contano gli incassi dell&apos;anno, non le fatture emesse.
        </li>
        <li>
          <strong>Contributi dello stesso anno:</strong> nella realtà si deducono i contributi effettivamente versati
          nell&apos;anno (spesso in parte riferiti all&apos;anno prima). Per semplicità deduciamo i contributi calcolati
          sugli incassi dello stesso anno.
        </li>
        <li>Un solo titolare, senza collaboratori familiari; nessun altro reddito.</li>
        <li>
          Calendario: dal secondo anno ipotizziamo incassi stabili, quindi gli acconti coprono quasi tutto il dovuto.
        </li>
        <li>Non consideriamo marca da bollo, diritto camerale, crediti d&apos;imposta e compensazioni.</li>
      </ul>

      <h2>Fonti ufficiali</h2>
      <ul>
        <li>Legge 23 dicembre 2014, n. 190, art. 1, commi 54-89 e Allegato 4 (regime forfettario e coefficienti).</li>
        <li>Legge 28 dicembre 2015, n. 208 (aliquota 5% e revisione coefficienti).</li>
        <li>Legge 29 dicembre 2022, n. 197 (soglie di 85.000 € e 100.000 €).</li>
        <li>Legge n. 199/2025 — Legge di Bilancio 2026, art. 1, comma 27 (soglia redditi da lavoro dipendente).</li>
        <li>D.Lgs. 81/2025 (coefficienti e nuova classificazione ATECO 2025).</li>
        <li>
          <a href="https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.02.circolare-numero-8-del-03-02-2026_15153.html">
            Circolare INPS n. 8 del 3 febbraio 2026
          </a>{" "}
          (Gestione Separata).
        </li>
        <li>
          <a href="https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.02.circolare-numero-14-del-09-02-2026_15162.html">
            Circolare INPS n. 14 del 9 febbraio 2026
          </a>{" "}
          (artigiani e commercianti).
        </li>
        <li>
          <a href="https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.05.circolare-numero-62-del-27-05-2026_15271.html">
            Circolare INPS n. 62 del 27 maggio 2026
          </a>{" "}
          (scadenze dei versamenti).
        </li>
        <li>Art. 58 D.L. 124/2019 e Risoluzione Agenzia delle Entrate n. 93/E del 12 novembre 2019 (acconti al 50%).</li>
        <li>
          Istruzioni modello Redditi PF 2026 dell&apos;Agenzia delle Entrate: Fascicolo 1 (termini e soglie degli
          acconti) e Fascicolo 2 (acconti dei contributi INPS).
        </li>
        <li>Circolare INPS n. 35 del 19 febbraio 2016 (riduzione del 35% e contributo di maternità).</li>
        <li>
          Art. 1, comma 186, L. 207/2024 e Circolare INPS n. 83 del 24 aprile 2025 (riduzione del 50% per i nuovi
          iscritti 2025).
        </li>
      </ul>
      <p className="rounded-lg border-2 border-amber-700 bg-amber-50 p-4 text-amber-950">
        Stima indicativa, non è consulenza fiscale. Verifica sempre con un commercialista.
      </p>
    </article>
  );
}
