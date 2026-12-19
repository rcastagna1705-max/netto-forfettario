import Link from "next/link";

export function Disclaimer() {
  return (
    <p role="note" className="rounded-lg border-2 border-amber-700 bg-amber-50 p-4 text-base text-amber-950">
      <strong>Stima indicativa, non è consulenza fiscale.</strong> Verifica sempre con un commercialista.{" "}
      <Link href="/disclaimer/" className="underline">
        Leggi il disclaimer
      </Link>
      .
    </p>
  );
}
