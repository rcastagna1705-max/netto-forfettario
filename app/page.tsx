import { Simulatore } from "@/components/Simulatore";
import { parametriAnno } from "@/config/fiscale";

const P = parametriAnno();

export default function Home() {
  return (
    <>
      <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">
        Quanto mi resta netto con la partita IVA forfettaria?
      </h1>
      <p className="mb-8 mt-3 text-xl text-slate-700">
        Inserisci quanto pensi di incassare: vedi subito tasse, contributi INPS, netto e quanto mettere da parte per ogni
        fattura. Parametri {P.anno}, aggiornati in tempo reale.
      </p>
      <Simulatore />
    </>
  );
}
