import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Simulatore } from "@/components/Simulatore";
import { GUIDE, trovaGuida } from "@/lib/guide";
import { dataLunga } from "@/lib/format";
import { OG_IMAGE, SITO } from "@/config/sito";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDE.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = trovaGuida((await params).slug);
  if (!g) return {};
  const url = `/guide/${g.slug}/`;
  return {
    title: g.titolo,
    description: g.descrizione,
    alternates: { canonical: url },
    openGraph: { type: "article", title: g.titolo, description: g.descrizione, url, publishedTime: g.pubblicata, modifiedTime: g.aggiornata, images: [OG_IMAGE] },
  };
}

export default async function PaginaGuida({ params }: { params: Promise<{ slug: string }> }) {
  const g = trovaGuida((await params).slug);
  if (!g) notFound();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: g.faq.map((f) => ({
        "@type": "Question",
        name: f.domanda,
        acceptedAnswer: { "@type": "Answer", text: f.risposta },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: g.titolo,
      description: g.descrizione,
      datePublished: g.pubblicata,
      dateModified: g.aggiornata,
      inLanguage: "it-IT",
      mainEntityOfPage: `${SITO.url}/guide/${g.slug}/`,
      publisher: { "@type": "Organization", name: SITO.nome },
    },
  ];

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Percorso" className="mb-4 text-base">
        <Link href="/guide/" className="underline">
          Guide
        </Link>{" "}
        › <span aria-current="page">{g.titolo}</span>
      </nav>
      <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">{g.titolo}</h1>
      <p className="mt-2 text-base text-slate-700">
        Aggiornata il <time dateTime={g.aggiornata}>{dataLunga(g.aggiornata)}</time>
      </p>

      <div className="prosa mt-6 text-lg">
        {g.sezioni.map((s) => (
          <section key={s.titolo}>
            <h2>{s.titolo}</h2>
            {s.paragrafi.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {s.elenco && (
              <ul>
                {s.elenco.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <section aria-labelledby="sim-guida" className="mt-10">
        <h2 id="sim-guida" className="mb-4 text-2xl font-bold">
          Simulatore con i numeri dell&apos;articolo
        </h2>
        <Simulatore iniziale={g.simulatore} titolo="Cambia i valori dell'esempio" />
      </section>

      <section aria-labelledby="faq" className="prosa mt-12 text-lg">
        <h2 id="faq">Domande frequenti</h2>
        {g.faq.map((f) => (
          <div key={f.domanda}>
            <h3>{f.domanda}</h3>
            <p>{f.risposta}</p>
          </div>
        ))}
      </section>
    </article>
  );
}
