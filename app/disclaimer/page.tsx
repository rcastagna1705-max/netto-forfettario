import type { Metadata } from "next";
import { AFFILIATI_ATTIVI } from "@/config/affiliati";
import { parametriAnno } from "@/config/fiscale";
import { dataLunga } from "@/lib/format";

const P = parametriAnno();

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Limiti del simulatore: stima indicativa, non è consulenza fiscale.",
  alternates: { canonical: "/disclaimer/" },
};

export default function Disclaimer() {
  return (
    <article className="prosa text-lg">
      <h1 className="mb-4 text-3xl font-extrabold sm:text-4xl">Disclaimer</h1>
      <p className="rounded-lg border-2 border-amber-700 bg-amber-50 p-4 text-amber-950">
        <strong>Stima indicativa, non è consulenza fiscale.</strong> Verifica sempre con un commercialista.
      </p>
      <h2>Cosa fa il simulatore</h2>
      <p>
        Il simulatore stima imposta sostitutiva, contributi previdenziali e netto per una persona fisica in regime
        forfettario, con i parametri dell&apos;anno {P.anno} verificati il {dataLunga(P.verificatoIl)} e le
        semplificazioni descritte nella pagina &quot;Come calcoliamo&quot;.
      </p>
      <h2>Cosa non fa</h2>
      <ul>
        <li>Non verifica se hai i requisiti per accedere o restare nel regime forfettario o per l&apos;aliquota al 5%.</li>
        <li>Non considera la tua situazione personale completa (altri redditi, collaboratori, crediti, rateizzazioni).</li>
        <li>Non sostituisce la dichiarazione dei redditi né il parere di un professionista abilitato.</li>
      </ul>
      <h2>Responsabilità</h2>
      <p>
        Le norme e i valori cambiano spesso. Pur aggiornando i parametri con cura, non garantiamo che siano completi,
        esatti o aggiornati, e non rispondiamo di decisioni prese sulla base dei risultati.
      </p>
      {AFFILIATI_ATTIVI && (
        <>
          <h2>Link affiliati</h2>
          <p>
            Alcuni link a servizi di commercialisti online sono affiliati: possiamo ricevere una commissione se
            acquisti un servizio. I risultati del simulatore non dipendono da questi accordi.
          </p>
        </>
      )}
    </article>
  );
}
