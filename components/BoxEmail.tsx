"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { NEWSLETTER } from "@/config/sito";

/**
 * Iscrizione agli avvisi delle scadenze. I dati vanno direttamente al servizio esterno
 * (Brevo o Mailchimp): questo sito non salva nulla. Vedi NEWSLETTER in config/sito.ts.
 */
export function BoxEmail() {
  const idEmail = useId();
  const idConsenso = useId();
  const [messaggio, setMessaggio] = useState<string | null>(null);
  const configurato = NEWSLETTER.actionUrl !== "";

  return (
    <section aria-labelledby="titolo-email" className="rounded-2xl border-2 border-blue-800 p-5 sm:p-8">
      <h2 id="titolo-email" className="text-2xl font-bold">
        Ricevi un avviso prima di ogni scadenza
      </h2>
      <p className="mt-2 text-lg text-slate-700">Una email qualche giorno prima di acconti, saldo e contributi. Gratis.</p>
      <form
        action={configurato ? NEWSLETTER.actionUrl : undefined}
        method="post"
        target="_blank"
        onSubmit={(e) => {
          if (!configurato) {
            e.preventDefault();
            setMessaggio(`Iscrizione non ancora attiva: collega ${NEWSLETTER.servizio} in config/sito.ts.`);
          } else {
            setMessaggio("Grazie! Controlla la tua email per confermare l'iscrizione.");
          }
        }}
        className="mt-5 space-y-4"
      >
        <div>
          <label htmlFor={idEmail} className="block text-lg font-semibold">
            La tua email
          </label>
          <input
            id={idEmail}
            name={NEWSLETTER.campoEmail}
            type="email"
            required
            autoComplete="email"
            className="mt-1 w-full rounded-lg border-2 border-slate-500 px-4 py-3 text-lg"
          />
        </div>
        <div className="flex items-start gap-3">
          <input id={idConsenso} type="checkbox" required className="mt-1 h-6 w-6 shrink-0" name="OPT_IN" value="1" />
          <label htmlFor={idConsenso} className="text-base">
            Acconsento a ricevere email sulle scadenze fiscali. Ho letto l&apos;
            <Link href="/privacy/" className="underline">
              informativa privacy
            </Link>
            . Posso cancellarmi quando voglio.
          </label>
        </div>
        <button
          type="submit"
          className="min-h-12 rounded-lg bg-blue-800 px-6 text-lg font-semibold text-white hover:bg-blue-900"
        >
          Avvisami
        </button>
        <p aria-live="polite" className="text-base font-medium">
          {messaggio}
        </p>
      </form>
    </section>
  );
}
