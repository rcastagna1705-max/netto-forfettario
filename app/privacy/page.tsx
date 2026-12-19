import type { Metadata } from "next";
import { AFFILIATI_ATTIVI } from "@/config/affiliati";
import { NEWSLETTER, SITO } from "@/config/sito";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Informativa privacy: quali dati trattiamo, statistiche senza cookie, iscrizione agli avvisi.",
  alternates: { canonical: "/privacy/" },
};

export default function Privacy() {
  return (
    <article className="prosa text-lg">
      <h1 className="mb-4 text-3xl font-extrabold sm:text-4xl">Informativa privacy</h1>
      <p className="rounded-lg bg-slate-100 p-4">
        Testo base da completare con i dati del titolare e da far verificare a un consulente privacy prima della
        pubblicazione.
      </p>

      <h2>Titolare del trattamento</h2>
      <p>[Nome e cognome o ragione sociale, indirizzo, codice fiscale/P. IVA]. Contatto: {SITO.emailContatto}.</p>

      <h2>Il simulatore non salva i tuoi dati</h2>
      <p>
        I numeri che inserisci nel simulatore restano nel tuo browser: i calcoli avvengono sul tuo dispositivo e non
        vengono inviati né salvati sui nostri server.
      </p>

      <h2>Statistiche senza cookie</h2>
      <p>
        Usiamo Vercel Web Analytics per contare le visite in forma aggregata. Il servizio non usa cookie e non
        identifica i singoli visitatori. Non usiamo cookie di profilazione né di tracciamento, quindi non mostriamo un
        banner dei cookie.
      </p>

      <h2>Avvisi delle scadenze via email</h2>
      <p>
        Se ti iscrivi, la tua email viene inviata direttamente a {NEWSLETTER.servizio}, che la tratta per nostro conto
        come responsabile del trattamento, solo per inviarti gli avvisi delle scadenze fiscali. Base giuridica: il tuo
        consenso (art. 6.1.a GDPR). Conserviamo l&apos;indirizzo finché resti iscritto; puoi cancellarti in ogni momento
        dal link presente in ogni email.
      </p>

      {AFFILIATI_ATTIVI && (
        <>
          <h2>Link di affiliazione</h2>
          <p>
            Alcuni link portano a siti di terzi e sono affiliati. Cliccandoli lasci questo sito: si applica
            l&apos;informativa privacy del sito di destinazione.
          </p>
        </>
      )}

      <h2>I tuoi diritti</h2>
      <p>
        Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità e opposizione scrivendo a{" "}
        {SITO.emailContatto}. Puoi anche presentare reclamo al Garante per la protezione dei dati personali
        (www.garanteprivacy.it).
      </p>
    </article>
  );
}
