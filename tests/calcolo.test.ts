import { describe, expect, it } from "vitest";
import { fiscale2026 as P } from "@/config/fiscale-2026";
import {
  aliquotaImposta,
  calcolaContributi,
  calcolaScadenze,
  quantoAccantonare,
  rateAccontoImposta,
  simula,
  type InputSimulazione,
} from "@/lib/calcolo";

const base: InputSimulazione = {
  incassiAnnui: 30_000,
  gruppoAteco: "professionali",
  annoDiAttivita: 3,
  requisitiStartup: true,
  gestione: "separata",
};

describe("Gestione Separata", () => {
  it("30.000 € professionista al 5% (startup)", () => {
    const r = simula(base, P);
    expect(r.redditoForfettario).toBe(23_400);
    expect(r.contributi.totale).toBe(6_100.38); // 23.400 × 26,07%
    expect(r.redditoImponibile).toBe(17_299.62);
    expect(r.aliquotaImposta).toBe(0.05);
    expect(r.imposta).toBe(864.98);
    expect(r.totaleDaPagare).toBe(6_965.36);
    expect(r.nettoAnnuo).toBe(23_034.64);
    expect(r.nettoMensile).toBe(1_919.55);
    expect(r.percentualeAccantonamento!).toBeCloseTo(0.23218, 4);
    expect(r.percentualeAccantonamentoArrotondata).toBe(24);
    expect(r.soglia.stato).toBe("ok");
    expect(r.risultatoAffidabile).toBe(true);
  });

  it("30.000 € professionista al 15% (oltre i 5 anni)", () => {
    const r = simula({ ...base, annoDiAttivita: 7 }, P);
    expect(r.aliquotaImposta).toBe(0.15);
    expect(r.imposta).toBe(2_594.94);
    expect(r.totaleDaPagare).toBe(8_695.32);
    expect(r.nettoAnnuo).toBe(21_304.68);
    expect(r.avvisi.some((a) => a.includes("5%"))).toBe(true);
  });

  it("senza requisiti si applica il 15% anche al primo anno", () => {
    expect(aliquotaImposta(P, 1, false)).toBe(0.15);
    expect(aliquotaImposta(P, 1, true)).toBe(0.05);
    expect(aliquotaImposta(P, 5, true)).toBe(0.05);
    expect(aliquotaImposta(P, 6, true)).toBe(0.15);
  });

  it("ricavi bassi: 5.000 € con coefficiente 67%", () => {
    const r = simula({ ...base, incassiAnnui: 5_000, gruppoAteco: "altre" }, P);
    expect(r.redditoForfettario).toBe(3_350);
    expect(r.contributi.totale).toBe(873.35); // 3.350 × 26,07% = 873,345
    expect(r.contributi.fissi).toBe(0);
    expect(r.imposta).toBe(123.83); // (3.350 − 873,35) × 5% = 123,8325
  });
});

describe("Artigiani e commercianti", () => {
  it("artigiano 40.000 € (67%), 15%, senza riduzione", () => {
    const r = simula(
      { incassiAnnui: 40_000, gruppoAteco: "altre", annoDiAttivita: 6, requisitiStartup: false, gestione: "artigiani" },
      P,
    );
    expect(r.redditoForfettario).toBe(26_800);
    expect(r.contributi.fissi).toBe(4_521.36);
    expect(r.contributi.variabili).toBe(1_918.08); // (26.800 − 18.808) × 24%
    expect(r.contributi.totale).toBe(6_439.44);
    expect(r.imposta).toBe(3_054.08);
    expect(r.nettoAnnuo).toBe(30_506.48);
  });

  it("artigiano con riduzione del 35% (maternità non ridotta)", () => {
    const r = simula(
      {
        incassiAnnui: 40_000,
        gruppoAteco: "altre",
        annoDiAttivita: 6,
        requisitiStartup: false,
        gestione: "artigiani",
        riduzione: "forfettari",
      },
      P,
    );
    expect(r.contributi.fissi).toBe(2_941.49); // 4.513,92 × 65% + 7,44
    expect(r.contributi.variabili).toBe(1_246.75);
    expect(r.contributi.totale).toBe(4_188.24);
    expect(r.imposta).toBe(3_391.76);
  });

  it("la riduzione del 35% è ignorata per la Gestione Separata", () => {
    const a = simula(base, P);
    const b = simula({ ...base, riduzione: "forfettari" }, P);
    expect(b.contributi.totale).toBe(a.contributi.totale);
  });

  it("commerciante 50.000 € (40%) al 5%", () => {
    const r = simula(
      { incassiAnnui: 50_000, gruppoAteco: "commercio", annoDiAttivita: 2, requisitiStartup: true, gestione: "commercianti" },
      P,
    );
    expect(r.redditoForfettario).toBe(20_000);
    expect(r.contributi.variabili).toBe(291.8); // 1.192 × 24,48%
    expect(r.contributi.fissi).toBe(4_611.64);
    expect(r.imposta).toBe(754.83);
  });

  it("artigiano oltre la prima fascia: aliquota +1 punto", () => {
    const c = calcolaContributi(P, 68_800, "artigiani");
    // (56.224 − 18.808) × 24% + (68.800 − 56.224) × 25%
    expect(c.variabili).toBe(12_123.84);
  });

  it("incassi zero: artigiano paga comunque i contributi fissi", () => {
    const r = simula(
      { incassiAnnui: 0, gruppoAteco: "altre", annoDiAttivita: 2, requisitiStartup: true, gestione: "artigiani" },
      P,
    );
    expect(r.contributi.totale).toBe(4_521.36);
    expect(r.imposta).toBe(0);
    expect(r.nettoAnnuo).toBe(-4_521.36);
    expect(r.percentualeAccantonamento).toBeNull();
    expect(r.avvisi.some((a) => a.includes("negativo"))).toBe(true);
  });
});

describe("Riduzione del 50% per i nuovi iscritti 2025", () => {
  const nuovo: InputSimulazione = {
    incassiAnnui: 40_000,
    gruppoAteco: "altre",
    annoDiAttivita: 2,
    requisitiStartup: true,
    gestione: "artigiani",
    riduzione: "nuoviIscritti",
  };

  it("artigiano: metà dell'aliquota IVS su minimale ed eccedenza, maternità piena", () => {
    const r = simula(nuovo, P);
    // reddito 26.800; minimale 4.513,92 − 2.256,96 + 7,44
    expect(r.contributi.fissi).toBe(2_264.4);
    expect(r.contributi.variabili).toBe(959.04); // 7.992 × 12%
    expect(r.contributi.totale).toBe(3_223.44);
    expect(r.avvisi.some((a) => a.includes("2025"))).toBe(false);
  });

  it("commerciante: lo 0,48% dell'indennizzo resta pieno", () => {
    const r = simula({ ...nuovo, gestione: "commercianti" }, P);
    expect(r.contributi.fissi).toBe(2_354.68); // 4.604,20 − 2.256,96 + 7,44
    expect(r.contributi.variabili).toBe(997.4); // 7.992 × (12% + 0,48%)
    expect(r.contributi.totale).toBe(3_352.08);
  });

  it("commerciante oltre la prima fascia", () => {
    const r = calcolaContributi(P, 68_800, "commercianti", { riduzione: "nuoviIscritti" });
    // 37.416 × 12,48% + 12.576 × (25% × 50% + 0,48%)
    expect(r.variabili).toBe(6_301.88);
  });

  it("costa meno della riduzione del 35% e non si somma", () => {
    const r35 = simula({ ...nuovo, riduzione: "forfettari" }, P);
    const r50 = simula(nuovo, P);
    expect(r50.contributi.totale).toBeLessThan(r35.contributi.totale);
  });

  it("ignorata per Gestione Separata e cassa", () => {
    const a = simula(base, P);
    const b = simula({ ...base, riduzione: "nuoviIscritti" }, P);
    expect(b.contributi.totale).toBe(a.contributi.totale);
  });

  it("avviso se l'anno di attività non corrisponde all'iscrizione nel 2025", () => {
    const r = simula({ ...nuovo, annoDiAttivita: 1 }, P);
    expect(r.avvisi.some((a) => a.includes("2025") && a.includes("2° anno"))).toBe(true);
  });

  it("se il config non la prevede non viene applicata", () => {
    const senza = { ...P, inps: { ...P.inps, riduzioneNuoviIscritti: undefined } };
    const r = simula(nuovo, senza);
    const pieno = simula({ ...nuovo, riduzione: "nessuna" }, P);
    expect(r.contributi.totale).toBe(pieno.contributi.totale);
    expect(r.avvisi.some((a) => a.includes("non è prevista"))).toBe(true);
  });
});

describe("Cassa professionale", () => {
  it("aliquota inserita a mano (14%)", () => {
    const r = simula({ ...base, gestione: "cassa", aliquotaCassa: 0.14, annoDiAttivita: 8 }, P);
    expect(r.contributi.totale).toBe(3_276);
    expect(r.redditoImponibile).toBe(20_124);
    expect(r.imposta).toBe(3_018.6);
  });

  it("aliquota mancante o fuori intervallo: avviso e valore corretto", () => {
    const r = simula({ ...base, gestione: "cassa", aliquotaCassa: 1.5 }, P);
    expect(r.avvisi.some((a) => a.includes("cassa"))).toBe(true);
    expect(r.contributi.totale).toBe(23_400); // limitata al 100%
  });
});

describe("Soglie 85.000 € e 100.000 €", () => {
  it("vicino alla soglia (oltre l'80%)", () => {
    expect(simula({ ...base, incassiAnnui: 70_000 }, P).soglia.stato).toBe("vicino");
  });

  it("oltre 85.000 €: uscita dall'anno successivo, risultato ancora valido", () => {
    const r = simula({ ...base, incassiAnnui: 90_000 }, P);
    expect(r.soglia.stato).toBe("oltre-accesso");
    expect(r.risultatoAffidabile).toBe(true);
    expect(r.soglia.percentualeAccesso).toBeCloseTo(105.88, 1);
  });

  it("esattamente 85.000 € non supera la soglia", () => {
    expect(simula({ ...base, incassiAnnui: 85_000 }, P).soglia.stato).toBe("vicino");
  });

  it("oltre 100.000 €: uscita immediata e mese dello sforamento", () => {
    const r = simula({ ...base, incassiMensili: Array(12).fill(10_000) }, P);
    expect(r.incassi).toBe(120_000);
    expect(r.soglia.stato).toBe("oltre-uscita");
    expect(r.risultatoAffidabile).toBe(false);
    expect(r.soglia.meseSforamentoUscita).toBe(10); // novembre: 110.000 €
  });
});

describe("Input non validi e inserimento mensile", () => {
  it("incassi zero in Gestione Separata: tutto a zero", () => {
    const r = simula({ ...base, incassiAnnui: 0 }, P);
    expect(r.totaleDaPagare).toBe(0);
    expect(r.nettoAnnuo).toBe(0);
    expect(r.percentualeAccantonamentoArrotondata).toBeNull();
  });

  it("incassi negativi o NaN diventano 0 con un avviso", () => {
    const r = simula({ ...base, incassiAnnui: -5_000 }, P);
    expect(r.incassi).toBe(0);
    expect(r.avvisi.length).toBeGreaterThan(0);
    const n = simula({ ...base, incassiAnnui: Number.NaN }, P);
    expect(n.incassi).toBe(0);
  });

  it("mesi negativi ignorati nella somma mensile", () => {
    const mesi = [3_000, -1_000, 2_000, 0, 0, 0, 0, 0, 0, 0, 0, 5_000];
    const r = simula({ ...base, incassiMensili: mesi }, P);
    expect(r.incassi).toBe(10_000);
    expect(r.avvisi.some((a) => a.includes("0 €"))).toBe(true);
  });

  it("quanto accantonare per una fattura", () => {
    expect(quantoAccantonare(1_000, 0.2322)).toBe(232.2);
    expect(quantoAccantonare(-50, 0.3)).toBe(0);
    expect(quantoAccantonare(1_000, null)).toBe(0);
  });
});

describe("Acconti e scadenze", () => {
  it("soglie dell'acconto d'imposta (Istruzioni Redditi PF 2026)", () => {
    expect(rateAccontoImposta(P, 50)).toEqual({ prima: 0, seconda: 0 });
    expect(rateAccontoImposta(P, 51.99)).toEqual({ prima: 0, seconda: 0 }); // sotto 52 € non dovuto
    expect(rateAccontoImposta(P, 52)).toEqual({ prima: 0, seconda: 52 }); // dovuto, rata unica
    expect(rateAccontoImposta(P, 150)).toEqual({ prima: 0, seconda: 150 });
    expect(rateAccontoImposta(P, 206)).toEqual({ prima: 0, seconda: 206 }); // prima rata 103 €: unica
    expect(rateAccontoImposta(P, 208)).toEqual({ prima: 104, seconda: 104 }); // prima rata oltre 103 €
    expect(rateAccontoImposta(P, 1_000)).toEqual({ prima: 500, seconda: 500 });
  });

  it("primo anno: saldo + 1° acconto a giugno dell'anno dopo", () => {
    const input = { ...base, annoDiAttivita: 1 };
    const r = simula(input, P);
    const sc = calcolaScadenze(r, input, P);
    expect(sc.map((s) => s.data)).toEqual(["2027-06-30", "2027-11-30"]);
    // 864,98 + 432,49 + 6.100,38 + 2.440,15
    expect(sc[0].totale).toBe(9_838);
    expect(sc[1].totale).toBe(2_872.64); // 432,49 + 2.440,15
  });

  it("anni successivi: acconti nell'anno, artigiani con 4 rate fisse", () => {
    const input: InputSimulazione = {
      incassiAnnui: 40_000,
      gruppoAteco: "altre",
      annoDiAttivita: 6,
      requisitiStartup: false,
      gestione: "artigiani",
    };
    const r = simula(input, P);
    const sc = calcolaScadenze(r, input, P);
    const fisse = sc.filter((s) => s.titolo.startsWith("Contributi fissi"));
    expect(fisse).toHaveLength(4);
    expect(fisse.reduce((a, s) => a + s.totale, 0)).toBeCloseTo(4_521.36, 2);
    const giugno = sc.find((s) => s.data === "2026-06-30")!;
    expect(giugno.totale).toBe(2_486.08); // 1.527,04 (50% imposta) + 959,04 (50% eccedenza)
  });
});
