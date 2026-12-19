import type { Metadata } from "next";
import Link from "next/link";
import { GUIDE } from "@/lib/guide";

export const metadata: Metadata = {
  title: "Guide al regime forfettario",
  description: "Guide pratiche sul regime forfettario: tasse, aliquota al 5%, quanto accantonare. Con esempi calcolati.",
  alternates: { canonical: "/guide/" },
};

export default function ElencoGuide() {
  return (
    <>
      <h1 className="text-3xl font-extrabold sm:text-4xl">Guide al regime forfettario</h1>
      <ul className="mt-8 space-y-6">
        {GUIDE.map((g) => (
          <li key={g.slug} className="rounded-xl border border-slate-300 p-5">
            <h2 className="text-xl font-bold">
              <Link href={`/guide/${g.slug}/`} className="underline-offset-4 hover:underline">
                {g.titolo}
              </Link>
            </h2>
            <p className="mt-2 text-lg text-slate-700">{g.descrizione}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
