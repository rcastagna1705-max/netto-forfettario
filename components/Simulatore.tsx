"use client";

import { useId, useMemo, useState } from "react";
import type { IdGruppoAteco } from "@/config/fiscale.types";
import { parametriAnno } from "@/config/fiscale";
import {
  calcolaScadenze,
  quantoAccantonare,
  simula,
  type Gestione,
  type InputSimulazione,
  type Riduzione,
} from "@/lib/calcolo";
import { euro, leggiImporto, percentuale } from "@/lib/format";
import { Tooltip } from "./Tooltip";
import { GraficoTorta } from "./GraficoTorta";
import { BarraSoglia } from "./BarraSoglia";
import { Scadenze } from "./Scadenze";
import { Disclaimer } from "./Disclaimer";
import { BoxAffiliati } from "./BoxAffiliati";
import { BoxEmail } from "./BoxEmail";

const P = parametriAnno();

const MESI = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"];

export interface StatoSimulatore {
  modalita: "annuo" | "mensile";
  incassiAnnui: string;
  mensili: string[];
  gruppo: IdGruppoAteco;
  anno: string;
  requisiti: boolean;
  gestione: Gestione;
  aliquotaCassa: string;
  riduzione: Riduzione;
}

export const STATO_INIZIALE: StatoSimulatore = {
  modalita: "annuo",
  incassiAnnui: "30.000",
  mensili: Array(12).fill(""),
  gruppo: "professionali",
  anno: "1",
  requisiti: true,
  gestione: "separata",
  aliquotaCassa: "14",
  riduzione: "nessuna",
};

const GESTIONI: { id: Gestione; nome: string }[] = [
  { id: "separata", nome: "Gestione Separata INPS (professionisti senza cassa)" },
  { id: "artigiani", nome: "INPS Artigiani" },
  { id: "commercianti", nome: "INPS Commercianti" },
  { id: "cassa", nome: "Cassa professionale (es. Inarcassa, ENPAP…)" },
];

const NUOVI = P.inps.riduzioneNuoviIscritti;

const OPZIONI_RIDUZIONE: { id: Riduzione; nome: string; aiuto?: string }[] = [
  { id: "nessuna", nome: "Nessuna riduzione" },
  {
    id: "forfettari",
    nome: `Riduzione del ${percentuale(P.inps.riduzioneForfettari, 0)} per i forfettari`,
    aiuto:
      "Riservata agli artigiani e commercianti forfettari, su domanda all'INPS (entro il 28 febbraio se sei già in attività). Paghi meno contributi ma maturi anche meno pensione.",
  },
  ...(NUOVI
    ? [
        {
          id: "nuoviIscritti" as const,
          nome: `Riduzione del ${percentuale(NUOVI.percentuale, 0)} per chi ha iniziato nel ${NUOVI.annoIscrizione}`,
          aiuto: `Solo se hai avviato l'attività e ti sei iscritto per la prima volta ad artigiani o commercianti nel ${NUOVI.annoIscrizione}. Dura ${NUOVI.mesi} mesi dall'iscrizione, su domanda all'INPS, e non si somma all'altra riduzione. Dimezza i contributi pensionistici; maternità e, per i commercianti, lo ${percentuale(P.inps.commercianti.aliquotaNonRiducibileNuoviIscritti)} per l'indennizzo restano pieni. Con contributi più bassi ti vengono accreditati meno mesi di pensione.`,
        },
      ]
    : []),
];

function versoInput(s: StatoSimulatore): InputSimulazione {
  return {
    incassiAnnui: s.modalita === "annuo" ? leggiImporto(s.incassiAnnui) : undefined,
    incassiMensili: s.modalita === "mensile" ? s.mensili.map(leggiImporto) : undefined,
    gruppoAteco: s.gruppo,
    annoDiAttivita: Math.max(1, Math.floor(Number(s.anno) || 1)),
    requisitiStartup: s.requisiti,
    gestione: s.gestione,
    aliquotaCassa: leggiImporto(s.aliquotaCassa) / 100,
    riduzione: s.riduzione,
  };
}

const campo = "mt-1 w-full rounded-lg border-2 border-slate-500 bg-white px-4 py-3 text-lg focus:border-blue-800";
const etichetta = "flex items-center text-lg font-semibold";

export function Simulatore({
  iniziale,
  mostraExtra = true,
  titolo = "Calcola il tuo netto",
}: {
  iniziale?: Partial<StatoSimulatore>;
  mostraExtra?: boolean;
  titolo?: string;
}) {
  const [s, setS] = useState<StatoSimulatore>({ ...STATO_INIZIALE, ...iniziale });
  const [fattura, setFattura] = useState("1.000");
  const id = useId();
  const set = <K extends keyof StatoSimulatore>(k: K, v: StatoSimulatore[K]) => setS((x) => ({ ...x, [k]: v }));

  const input = useMemo(() => versoInput(s), [s]);
  const r = useMemo(() => simula(input, P), [input]);
  const scadenze = useMemo(() => calcolaScadenze(r, input, P), [r, input]);
  const gruppo = P.gruppiAteco.find((g) => g.id === s.gruppo)!;
  const annoNum = input.annoDiAttivita;
  const speciale = s.gestione === "artigiani" || s.gestione === "commercianti";
  const percentualeTesto = r.percentualeAccantonamentoArrotondata === null ? "—" : `${r.percentualeAccantonamentoArrotondata}%`;
  const accantonaFattura = quantoAccantonare(
    leggiImporto(fattura),
    r.percentualeAccantonamentoArrotondata === null ? null : r.percentualeAccantonamentoArrotondata / 100,
  );

  return (
    <div className="space-y-10">
      {/* ---------- RISULTATO PRINCIPALE (in cima) ---------- */}
      <section aria-labelledby={`${id}-ris`} className="rounded-2xl bg-slate-900 p-5 text-white sm:p-8">
        <h2 id={`${id}-ris`} className="sr-only">
          Il tuo risultato
        </h2>
        <p aria-live="polite" className="sr-only">
          Netto annuo {euro(r.nettoAnnuo)}. Accantona il {percentualeTesto} di ogni fattura.
        </p>
        {!r.risultatoAffidabile && (
          <div role="alert" className="mb-6 rounded-xl border-2 border-white bg-red-700 p-4 text-lg text-white">
            <strong>Oltre {euro(P.soglie.ricaviUscitaImmediata)} esci subito dal forfettario.</strong> Dalla fattura
            che supera la soglia si applica l&apos;IVA e il regime ordinario: i numeri qui sotto sono solo indicativi.
          </div>
        )}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl bg-yellow-300 p-5 text-slate-950">
            <p className="flex items-center text-lg font-semibold">
              Accantona di ogni fattura incassata
              <Tooltip etichetta="percentuale da accantonare">
                È la parte di ogni incasso che dovrai versare tra imposta e contributi. Mettila da parte su un conto
                separato appena incassi. È arrotondata per eccesso.
              </Tooltip>
            </p>
            <p className="mt-1 text-6xl font-extrabold tabular-nums sm:text-7xl">{percentualeTesto}</p>
            {r.percentualeAccantonamentoArrotondata !== null && (
              <p className="mt-2 text-lg">
                Su una fattura da {euro(leggiImporto(fattura) || 0)} metti da parte <strong>{euro(accantonaFattura)}</strong>.
              </p>
            )}
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-lg text-slate-200">Netto annuo</p>
            <p className="text-5xl font-extrabold tabular-nums sm:text-6xl">{euro(r.nettoAnnuo)}</p>
            <p className="mt-2 text-xl text-slate-100">
              circa <strong className="tabular-nums">{euro(r.nettoMensile)}</strong> al mese
            </p>
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-800 p-4">
            <dt className="flex items-center text-base text-slate-200">
              Imposta sostitutiva ({percentuale(r.aliquotaImposta, 0)})
            </dt>
            <dd className="text-2xl font-bold tabular-nums">{euro(r.imposta)}</dd>
          </div>
          <div className="rounded-xl bg-slate-800 p-4">
            <dt className="text-base text-slate-200">Contributi previdenziali</dt>
            <dd className="text-2xl font-bold tabular-nums">{euro(r.contributi.totale)}</dd>
          </div>
          <div className="rounded-xl bg-slate-800 p-4">
            <dt className="text-base text-slate-200">Totale da pagare</dt>
            <dd className="text-2xl font-bold tabular-nums">{euro(r.totaleDaPagare)}</dd>
          </div>
        </dl>
        {r.avvisi.length > 0 && (
          <ul className="mt-4 space-y-1 text-base text-yellow-200">
            {r.avvisi.map((a) => (
              <li key={a}>⚠ {a}</li>
            ))}
          </ul>
        )}
      </section>

      <Disclaimer />

      {/* ---------- DATI ---------- */}
      <section aria-labelledby={`${id}-dati`} className="space-y-6">
        <h2 id={`${id}-dati`} className="text-2xl font-bold">
          {titolo}
        </h2>

        <fieldset>
          <legend className={etichetta}>
            Incassi previsti nell&apos;anno
            <Tooltip etichetta="incassi">
              Conta solo quello che incassi davvero nell&apos;anno (principio di cassa), non le fatture emesse e non
              ancora pagate.
            </Tooltip>
          </legend>
          <div className="mt-2 flex flex-wrap gap-4 text-lg">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name={`${id}-modalita`}
                className="h-5 w-5"
                checked={s.modalita === "annuo"}
                onChange={() => set("modalita", "annuo")}
              />
              Totale annuo
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name={`${id}-modalita`}
                className="h-5 w-5"
                checked={s.modalita === "mensile"}
                onChange={() => set("modalita", "mensile")}
              />
              Mese per mese
            </label>
          </div>
          {s.modalita === "annuo" ? (
            <div className="mt-3">
              <label htmlFor={`${id}-annui`} className="sr-only">
                Incassi annui in euro
              </label>
              <div className="relative">
                <input
                  id={`${id}-annui`}
                  inputMode="decimal"
                  autoComplete="off"
                  value={s.incassiAnnui}
                  onChange={(e) => set("incassiAnnui", e.target.value)}
                  className={`${campo} pr-12 text-2xl font-semibold`}
                />
                <span aria-hidden className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-slate-600">
                  €
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {MESI.map((m, i) => (
                <div key={m}>
                  <label htmlFor={`${id}-mese-${i}`} className="text-base font-medium">
                    {m}
                  </label>
                  <input
                    id={`${id}-mese-${i}`}
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0"
                    value={s.mensili[i]}
                    onChange={(e) => {
                      const nuovi = [...s.mensili];
                      nuovi[i] = e.target.value;
                      set("mensili", nuovi);
                    }}
                    className={campo}
                  />
                </div>
              ))}
              <p className="col-span-full text-lg">
                Totale: <strong className="tabular-nums">{euro(r.incassi)}</strong>
              </p>
            </div>
          )}
        </fieldset>

        <div>
          <label htmlFor={`${id}-gruppo`} className={etichetta}>
            Tipo di attività
            <Tooltip etichetta="tipo di attività">
              Determina il coefficiente di redditività: la parte degli incassi considerata reddito. I gruppi seguono i
              codici ATECO 2007; se hai un codice ATECO 2025, vale il codice 2007 corrispondente.
            </Tooltip>
          </label>
          <select
            id={`${id}-gruppo`}
            value={s.gruppo}
            onChange={(e) => set("gruppo", e.target.value as IdGruppoAteco)}
            className={campo}
          >
            {P.gruppiAteco.map((g) => (
              <option key={g.id} value={g.id}>
                {g.nome} — {Math.round(g.coefficiente * 100)}%
              </option>
            ))}
          </select>
          <p className="mt-1 text-base text-slate-700">
            Esempi: {gruppo.esempi}. Codici ATECO 2007: {gruppo.codiciAteco2007}.
          </p>
        </div>

        <div>
          <label htmlFor={`${id}-anno`} className={etichetta}>
            Anno di attività
            <Tooltip etichetta="anno di attività">
              1 se hai aperto la partita IVA quest&apos;anno, 2 se l&apos;anno scorso, e così via. Serve per
              l&apos;aliquota al 5% e per gli acconti.
            </Tooltip>
          </label>
          <input
            id={`${id}-anno`}
            type="number"
            min={1}
            max={60}
            inputMode="numeric"
            value={s.anno}
            onChange={(e) => set("anno", e.target.value)}
            className={`${campo} max-w-40`}
          />
          {annoNum <= P.imposta.anniStartup ? (
            <div className="mt-3 flex items-start gap-3">
              <input
                id={`${id}-req`}
                type="checkbox"
                className="mt-1 h-6 w-6 shrink-0"
                checked={s.requisiti}
                onChange={(e) => set("requisiti", e.target.checked)}
              />
              <label htmlFor={`${id}-req`} className="flex flex-wrap items-center text-lg">
                Rispetto i requisiti per l&apos;aliquota al 5%
                <Tooltip etichetta="requisiti per il 5%">
                  Vale per i primi 5 anni se: 1) nei 3 anni precedenti non hai svolto attività d&apos;impresa,
                  artistica o professionale, anche in forma associata; 2) la nuova attività non prosegue un tuo
                  precedente lavoro dipendente o autonomo (esclusa la pratica obbligatoria); 3) se rilevi
                  l&apos;attività di un altro, i suoi ricavi dell&apos;anno prima non superano 85.000 €.
                </Tooltip>
              </label>
            </div>
          ) : (
            <p className="mt-2 text-base text-slate-700">Dal 6° anno di attività si applica l&apos;aliquota del 15%.</p>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-gestione`} className={etichetta}>
            Gestione previdenziale
            <Tooltip etichetta="gestione previdenziale">
              Professionisti senza albo: Gestione Separata. Artigiani e commercianti iscritti in Camera di Commercio:
              gestioni INPS con contributi fissi minimi. Professionisti iscritti a un albo: la loro cassa.
            </Tooltip>
          </label>
          <select
            id={`${id}-gestione`}
            value={s.gestione}
            onChange={(e) => set("gestione", e.target.value as Gestione)}
            className={campo}
          >
            {GESTIONI.map((g) => (
              <option key={g.id} value={g.id}>
                {g.nome}
              </option>
            ))}
          </select>
          {s.gestione === "separata" && (
            <p className="mt-1 text-base text-slate-700">
              Aliquota {percentuale(P.inps.gestioneSeparata.aliquota)} sul reddito forfettario.
            </p>
          )}
          {s.gestione === "cassa" && (
            <div className="mt-3">
              <label htmlFor={`${id}-cassa`} className={etichetta}>
                Aliquota della tua cassa (%)
                <Tooltip etichetta="aliquota cassa">
                  Inserisci l&apos;aliquota del contributo soggettivo della tua cassa. Il simulatore la applica al
                  reddito forfettario e non considera minimi fissi o contributo integrativo.
                </Tooltip>
              </label>
              <input
                id={`${id}-cassa`}
                inputMode="decimal"
                value={s.aliquotaCassa}
                onChange={(e) => set("aliquotaCassa", e.target.value)}
                className={`${campo} max-w-40`}
              />
            </div>
          )}
          {speciale && (
            <fieldset className="mt-3">
              <legend className="text-lg font-semibold">Riduzione dei contributi</legend>
              <div className="mt-1 space-y-2">
                {OPZIONI_RIDUZIONE.map((o) => (
                  <div key={o.id} className="flex items-start gap-3">
                    <input
                      id={`${id}-rid-${o.id}`}
                      type="radio"
                      name={`${id}-riduzione`}
                      value={o.id}
                      className="mt-1 h-6 w-6 shrink-0"
                      checked={s.riduzione === o.id}
                      onChange={() => set("riduzione", o.id)}
                    />
                    <label htmlFor={`${id}-rid-${o.id}`} className="flex flex-wrap items-center text-lg">
                      {o.nome}
                      {o.aiuto && <Tooltip etichetta={o.nome}>{o.aiuto}</Tooltip>}
                    </label>
                  </div>
                ))}
              </div>
            </fieldset>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-fattura`} className={etichetta}>
            Importo di una fattura (per calcolare quanto accantonare)
          </label>
          <input
            id={`${id}-fattura`}
            inputMode="decimal"
            value={fattura}
            onChange={(e) => setFattura(e.target.value)}
            className={`${campo} max-w-60`}
          />
        </div>
      </section>

      {/* ---------- DETTAGLI ---------- */}
      <section aria-labelledby={`${id}-soglia`} className="space-y-3">
        <h2 id={`${id}-soglia`} className="text-2xl font-bold">
          Soglie di 85.000 € e 100.000 €
        </h2>
        <BarraSoglia soglia={r.soglia} incassi={r.incassi} />
      </section>

      <section aria-labelledby={`${id}-torta`} className="space-y-4">
        <h2 id={`${id}-torta`} className="text-2xl font-bold">
          Dove vanno i tuoi incassi
        </h2>
        <GraficoTorta netto={r.nettoAnnuo} imposta={r.imposta} contributi={r.contributi.totale} />
        <details className="rounded-lg border border-slate-300 p-4 text-lg">
          <summary className="cursor-pointer font-semibold">Vedi il calcolo passo per passo</summary>
          <dl className="mt-3 space-y-2">
            {[
              ["Incassi", euro(r.incassi)],
              [`× coefficiente ${Math.round(r.coefficiente * 100)}% = reddito forfettario`, euro(r.redditoForfettario)],
              [
                speciale
                  ? `Contributi (fissi ${euro(r.contributi.fissi)} + eccedenza ${euro(r.contributi.variabili)})`
                  : "Contributi",
                `− ${euro(r.contributi.totale)}`,
              ],
              ["= Reddito imponibile", euro(r.redditoImponibile)],
              [`× aliquota ${percentuale(r.aliquotaImposta, 0)} = imposta sostitutiva`, euro(r.imposta)],
              ["Netto = incassi − imposta − contributi", euro(r.nettoAnnuo)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                <dt>{k}</dt>
                <dd className="whitespace-nowrap font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      </section>

      <section aria-labelledby={`${id}-scad`} className="space-y-4">
        <h2 id={`${id}-scad`} className="text-2xl font-bold">
          Calendario dei versamenti stimati
        </h2>
        <Scadenze scadenze={scadenze} primoAnno={annoNum <= 1} cassa={s.gestione === "cassa"} />
      </section>

      <Disclaimer />

      {mostraExtra && (
        <>
          <BoxAffiliati />
          <BoxEmail />
        </>
      )}
    </div>
  );
}
