# Quanto mi resta netto?

Simulatore per partite IVA in regime forfettario: imposta sostitutiva, contributi INPS, netto
e quota da accantonare per ogni fattura. Next.js (App Router) + TypeScript + Tailwind,
export statico, nessun backend.

## Struttura

```
config/fiscale-2026.ts   TUTTI i numeri fiscali 2026, ognuno con fonte e data di verifica
config/fiscale.types.ts  schema comune a tutti gli anni
config/fiscale.ts        registro degli anni (aggiungi qui fiscale-2027.ts)
config/affiliati.ts      link di affiliazione (segnaposto)
config/sito.ts           nome, URL, immagine OG, newsletter (segnaposto Brevo/Mailchimp)
lib/calcolo.ts           funzioni pure di calcolo
lib/guide.ts             contenuti delle guide (numeri calcolati dal config)
tests/                   test Vitest
components/              interfaccia
app/                     pagine, sitemap.xml, robots.txt
```

## Avvio in locale

Requisiti: Node.js 20 o successivo.

```bash
npm install
```

```bash
npm test
```

```bash
npm run dev
```

Apri http://localhost:3000. Per provare la build statica: `npm run build` genera la cartella `out/`.

## Pubblicazione su Vercel (piano free)

1. Pubblica il progetto su un repository GitHub.
2. Su vercel.com: **Add New → Project**, importa il repository (framework rilevato: Next.js).
3. In **Settings → Environment Variables** imposta:
   - `NEXT_PUBLIC_SITE_URL` = il dominio definitivo (es. `https://www.tuodominio.it`), usato da sitemap, canonical e Open Graph;
   - `NEXT_PUBLIC_NEWSLETTER_ACTION_URL` = l'URL "action" del modulo Brevo o Mailchimp (facoltativo: finché è vuoto il modulo non invia nulla).
4. **Deploy**.
5. In **Analytics** attiva Web Analytics: è senza cookie e il componente è già incluso.

## Aggiornare i parametri per il 2027

1. Copia `config/fiscale-2026.ts` in `config/fiscale-2027.ts` e aggiorna valori, fonti e date.
2. Registralo in `config/fiscale.ts` e cambia `ANNO_CORRENTE`.
3. Aggiorna i test e lancia `npm test`.
4. Dal 2027 la disciplina confluisce nel D.Lgs. 117/2026 (artt. 232-243): aggiorna i riferimenti normativi.

## Da completare prima del lancio

- URL reali di affiliazione in `config/affiliati.ts`, poi `MOSTRA_AFFILIATI = true` (ora il riquadro è nascosto).
- Dati del titolare e email in `app/privacy/page.tsx` e `config/sito.ts`.
- Valori marcati `// DA VERIFICARE` in `config/fiscale-2026.ts`.
