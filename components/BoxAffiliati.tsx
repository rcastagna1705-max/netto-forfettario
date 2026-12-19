import { AFFILIATI, AFFILIATI_ATTIVI } from "@/config/affiliati";

export function BoxAffiliati() {
  if (!AFFILIATI_ATTIVI) return null;
  return (
    <section aria-labelledby="titolo-affiliati" className="rounded-2xl bg-slate-50 p-5 sm:p-8">
      <h2 id="titolo-affiliati" className="text-2xl font-bold">
        Vuoi che qualcuno lo faccia per te?
      </h2>
      <p className="mt-2 text-lg text-slate-700">Commercialisti online che seguono il regime forfettario.</p>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {AFFILIATI.map((a) => (
          <li key={a.id} className="flex flex-col rounded-xl border border-slate-300 bg-white p-5">
            <h3 className="text-xl font-bold">{a.nome}</h3>
            <p className="mt-1 text-base text-slate-700">{a.descrizione}</p>
            <ul className="mt-3 flex-1 list-disc space-y-1 pl-5 text-base">
              {a.punti.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <p className="mt-3 text-lg font-semibold">{a.prezzoIndicativo}</p>
            <a
              href={a.url}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="mt-4 inline-flex min-h-12 items-center justify-center rounded-lg bg-blue-800 px-4 text-lg font-semibold text-white hover:bg-blue-900"
            >
              Scopri {a.nome}
              <span className="sr-only"> (link affiliato, si apre in una nuova scheda)</span>
            </a>
            <p className="mt-2 text-sm text-slate-700" aria-hidden>
              Link affiliato
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-slate-700">
        I link sono affiliati: se acquisti un servizio potremmo ricevere una commissione, senza costi in più per te.
        Non influisce sui calcoli del simulatore.
      </p>
    </section>
  );
}
