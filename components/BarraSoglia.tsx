import type { InfoSoglia } from "@/lib/calcolo";
import { euro } from "@/lib/format";

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

export function BarraSoglia({ soglia, incassi }: { soglia: InfoSoglia; incassi: number }) {
  // La barra arriva fino a 100.000 €; il segno indica gli 85.000 €.
  const scala = soglia.sogliaUscita;
  const larghezza = Math.min(100, (incassi / scala) * 100);
  const posAccesso = (soglia.sogliaAccesso / scala) * 100;
  const colore =
    soglia.stato === "oltre-uscita"
      ? "bg-red-700"
      : soglia.stato === "oltre-accesso"
        ? "bg-orange-600"
        : soglia.stato === "vicino"
          ? "bg-amber-500"
          : "bg-green-700";

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2 text-base">
        <span className="font-semibold">Soglia del forfettario</span>
        <span className="tabular-nums">
          {euro(incassi)} su {euro(soglia.sogliaAccesso)}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Avanzamento verso la soglia di 85.000 €"
        aria-valuemin={0}
        aria-valuemax={soglia.sogliaAccesso}
        aria-valuenow={Math.round(incassi)}
        aria-valuetext={`${Math.round(soglia.percentualeAccesso)}% della soglia di ${euro(soglia.sogliaAccesso)}`}
        className="relative h-5 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div className={`h-full ${colore} transition-all`} style={{ width: `${larghezza}%` }} />
        <div aria-hidden className="absolute top-0 h-full w-0.5 bg-slate-900" style={{ left: `${posAccesso}%` }} />
      </div>
      <div aria-hidden className="mt-1 flex justify-between text-sm text-slate-700">
        <span>0 €</span>
        <span>85.000 €</span>
        <span>100.000 €</span>
      </div>

      {soglia.stato === "vicino" && (
        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-base text-amber-950">
          Sei oltre l&apos;80% della soglia: tieni d&apos;occhio gli incassi di fine anno.
        </p>
      )}
      {soglia.stato === "oltre-accesso" && (
        <p className="mt-3 rounded-lg border-2 border-orange-700 bg-orange-50 p-3 text-base text-orange-950">
          <strong>Hai superato {euro(soglia.sogliaAccesso)}.</strong> Quest&apos;anno resti nel forfettario, ma
          dall&apos;anno prossimo passerai al regime ordinario (IVA e IRPEF). Parlane con un commercialista.
        </p>
      )}
      {soglia.stato === "oltre-uscita" && (
        <div role="alert" className="mt-3 rounded-lg border-2 border-red-800 bg-red-700 p-4 text-base text-white">
          <p className="text-lg font-bold">Attenzione: oltre {euro(soglia.sogliaUscita)} esci subito dal forfettario.</p>
          <p className="mt-1">
            L&apos;uscita è immediata nell&apos;anno: devi applicare l&apos;IVA dalla fattura che fa superare la soglia
            {soglia.meseSforamentoUscita !== null && <> (secondo i tuoi dati, a {MESI[soglia.meseSforamentoUscita]})</>}.
            I numeri qui sotto non sono più attendibili.
          </p>
        </div>
      )}
    </div>
  );
}
