/** Configurazione generale del sito (non fiscale). */
export const SITO = {
  nome: "Quanto mi resta netto?",
  descrizione:
    "Simulatore gratuito per partite IVA in regime forfettario: tasse, contributi INPS, netto e quanto accantonare per ogni fattura.",
  // Imposta NEXT_PUBLIC_SITE_URL su Vercel con il dominio definitivo.
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://quanto-mi-resta-netto.vercel.app").replace(/\/$/, ""),
  emailContatto: "privacy@example.com", // SEGNAPOSTO
};

/** Immagine Open Graph statica (public/og.png, 1200×630). */
export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "Quanto mi resta netto? Simulatore per partite IVA forfettarie" };

/**
 * Newsletter "avvisi scadenze": SEGNAPOSTO per Brevo o Mailchimp.
 * - Brevo: crea un modulo di iscrizione, copia l'URL "action" del form HTML
 *   (es. https://xxxx.sibforms.com/serve/XXXX) e usa campoEmail "EMAIL".
 * - Mailchimp: Audience > Signup forms > Embedded forms, copia l'URL "action"
 *   (es. https://xxx.us1.list-manage.com/subscribe/post?u=...&id=...) e usa campoEmail "EMAIL".
 * Finché actionUrl è vuoto il modulo mostra un messaggio e non invia nulla.
 */
export const NEWSLETTER = {
  servizio: "Brevo" as "Brevo" | "Mailchimp",
  actionUrl: process.env.NEXT_PUBLIC_NEWSLETTER_ACTION_URL ?? "",
  campoEmail: "EMAIL",
};
