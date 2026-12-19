const fmtEuro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });
const fmtEuroCent = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });
const fmtNumero = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2 });

/** 12345.6 → "12.346 €" */
export function euro(n: number): string {
  return fmtEuro.format(n);
}

/** 12345.6 → "12.345,60 €" */
export function euroCent(n: number): string {
  return fmtEuroCent.format(n);
}

/** 0.2607 → "26,07%" */
export function percentuale(frazione: number, decimali = 2): string {
  return `${new Intl.NumberFormat("it-IT", { maximumFractionDigits: decimali }).format(frazione * 100)}%`;
}

export function numero(n: number): string {
  return fmtNumero.format(n);
}

/** "2026-06-30" → "30 giugno 2026" */
export function dataLunga(iso: string): string {
  const [a, m, g] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(a, m - 1, g)),
  );
}

/**
 * Legge un importo scritto all'italiana: "30.000", "30000,50", "€ 1.234,5", "30000".
 * Restituisce NaN se il testo non è un numero. Una stringa vuota vale 0.
 */
export function leggiImporto(testo: string): number {
  let t = testo.replace(/[€\s]/g, "");
  if (t === "") return 0;
  if (t.includes(",")) {
    t = t.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\./g, "");
  }
  return /^-?\d*\.?\d+$/.test(t) ? Number(t) : Number.NaN;
}
