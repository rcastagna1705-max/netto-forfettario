/**
 * Registro degli anni fiscali disponibili.
 * Per aggiungere il 2027: crea fiscale-2027.ts, importalo qui e aggiungilo a ANNI.
 */
import type { ParametriFiscali } from "./fiscale.types";
import { fiscale2026 } from "./fiscale-2026";

export const ANNI: Record<number, ParametriFiscali> = {
  2026: fiscale2026,
};

export const ANNO_CORRENTE = 2026;

export function parametriAnno(anno: number = ANNO_CORRENTE): ParametriFiscali {
  const p = ANNI[anno];
  if (!p) throw new Error(`Parametri fiscali non disponibili per l'anno ${anno}`);
  return p;
}

export type { ParametriFiscali } from "./fiscale.types";
