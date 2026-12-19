import { euro } from "@/lib/format";

interface Fetta {
  etichetta: string;
  valore: number;
  colore: string;
}

/** Grafico a ciambella in SVG, con legenda testuale (il colore non è l'unica informazione). */
export function GraficoTorta({ netto, imposta, contributi }: { netto: number; imposta: number; contributi: number }) {
  const fette: Fetta[] = [
    { etichetta: "Netto", valore: Math.max(0, netto), colore: "#15803d" },
    { etichetta: "Imposta", valore: Math.max(0, imposta), colore: "#b91c1c" },
    { etichetta: "Contributi", valore: Math.max(0, contributi), colore: "#1d4ed8" },
  ];
  const totale = fette.reduce((a, f) => a + f.valore, 0);

  if (totale <= 0 || netto < 0) {
    return (
      <p className="text-base text-slate-700">
        {netto < 0 ? "Il netto è negativo: il grafico non è significativo." : "Inserisci gli incassi per vedere il grafico."}
      </p>
    );
  }

  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const descrizione = fette
    .map((f) => `${f.etichetta} ${Math.round((f.valore / totale) * 100)}% (${euro(f.valore)})`)
    .join(", ");

  return (
    <figure className="flex flex-col items-center gap-6 sm:flex-row">
      <svg viewBox="0 0 200 200" className="h-48 w-48 shrink-0" role="img" aria-label={`Ripartizione degli incassi: ${descrizione}`}>
        {fette.map((f) => {
          const lunghezza = (f.valore / totale) * c;
          const el = (
            <circle
              key={f.etichetta}
              cx="100"
              cy="100"
              r={r}
              fill="none"
              stroke={f.colore}
              strokeWidth="40"
              strokeDasharray={`${lunghezza} ${c - lunghezza}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 100 100)"
            />
          );
          offset += lunghezza;
          return el;
        })}
      </svg>
      <figcaption>
        <ul className="space-y-2 text-lg">
          {fette.map((f) => (
            <li key={f.etichetta} className="flex items-center gap-3">
              <span aria-hidden className="inline-block h-4 w-4 rounded-sm" style={{ background: f.colore }} />
              <span className="font-semibold">{f.etichetta}</span>
              <span className="tabular-nums">
                {Math.round((f.valore / totale) * 100)}% · {euro(f.valore)}
              </span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
