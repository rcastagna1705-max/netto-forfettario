import type { Scadenza } from "@/lib/calcolo";
import { dataLunga, euro } from "@/lib/format";

export function Scadenze({ scadenze, primoAnno, cassa }: { scadenze: Scadenza[]; primoAnno: boolean; cassa: boolean }) {
  return (
    <div>
      {scadenze.length === 0 ? (
        <p className="text-base text-slate-700">Con questi importi non risultano versamenti d&apos;imposta.</p>
      ) : (
        <ol className="space-y-4">
          {scadenze.map((s) => (
            <li key={s.data + s.titolo} className="rounded-lg border border-slate-300 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-lg font-bold">
                  <time dateTime={s.data}>{dataLunga(s.data)}</time>
                </p>
                <p className="text-xl font-bold tabular-nums">{euro(s.totale)}</p>
              </div>
              <p className="text-base text-slate-700">{s.titolo}</p>
              {s.voci.length > 1 && (
                <ul className="mt-2 space-y-1 text-base">
                  {s.voci.map((v) => (
                    <li key={v.descrizione} className="flex justify-between gap-4">
                      <span>{v.descrizione}</span>
                      <span className="tabular-nums">{euro(v.importo)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4 text-base text-slate-700">
        {primoAnno
          ? "Primo anno: non versi acconti durante l'anno, ma a giugno dell'anno dopo paghi il saldo più il primo acconto. Per questo accantonare è fondamentale."
          : "Ipotesi: incassi simili all'anno precedente, quindi gli acconti coprono quasi tutto e il saldo è piccolo."}
        {cassa && " I contributi della cassa professionale seguono le scadenze della tua cassa e non sono in calendario."}
      </p>
    </div>
  );
}
