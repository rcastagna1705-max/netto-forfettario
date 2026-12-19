import type { Metadata, Viewport } from "next";
import { AFFILIATI_ATTIVI } from "@/config/affiliati";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { OG_IMAGE, SITO } from "@/config/sito";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITO.url),
  title: {
    default: `${SITO.nome} Simulatore netto partita IVA forfettaria 2026`,
    template: `%s | ${SITO.nome}`,
  },
  description: SITO.descrizione,
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: SITO.nome,
    title: SITO.nome,
    description: SITO.descrizione,
    url: "/",
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: SITO.nome, description: SITO.descrizione, images: [OG_IMAGE.url] },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f172a" };

const linkNav = "rounded px-2 py-1 font-semibold underline-offset-4 hover:underline";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it">
      <body className="min-h-screen antialiased">
        <a
          href="#contenuto"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-3"
        >
          Vai al contenuto
        </a>
        <header className="border-b border-slate-200">
          <nav aria-label="Principale" className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3">
            <Link href="/" className="text-xl font-extrabold">
              {SITO.nome}
            </Link>
            <ul className="flex flex-wrap gap-1 text-base">
              <li>
                <Link href="/" className={linkNav}>
                  Simulatore
                </Link>
              </li>
              <li>
                <Link href="/come-calcoliamo/" className={linkNav}>
                  Come calcoliamo
                </Link>
              </li>
              <li>
                <Link href="/guide/" className={linkNav}>
                  Guide
                </Link>
              </li>
            </ul>
          </nav>
        </header>
        <main id="contenuto" className="mx-auto max-w-4xl px-4 py-8">
          {children}
        </main>
        <footer className="mt-16 border-t border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-4xl space-y-3 px-4 py-8 text-base text-slate-700">
            <p>
              Stima indicativa, non è consulenza fiscale. Verifica sempre con un commercialista.
              {AFFILIATI_ATTIVI && " Alcuni link sono affiliati."}
            </p>
            <ul className="flex flex-wrap gap-4">
              <li><Link href="/come-calcoliamo/" className="underline">Come calcoliamo</Link></li>
              <li><Link href="/guide/" className="underline">Guide</Link></li>
              <li><Link href="/privacy/" className="underline">Privacy</Link></li>
              <li><Link href="/disclaimer/" className="underline">Disclaimer</Link></li>
            </ul>
            <p>Nessun cookie di tracciamento: statistiche anonime senza cookie.</p>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
