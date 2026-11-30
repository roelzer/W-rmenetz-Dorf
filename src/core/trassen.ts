import { KATALOG, istLeitung, type TypId } from './katalog';
import { KEIN_FELD } from './feld';
import { belegtId } from './netz';
import type { Netz } from './typen';

/**
 * NR25 (AE-NR25-1): „übertragen / möglich kW“ einer Leitung kommt nur von hier – Leitungsblatt und Kartenschild lesen
 * dieselbe Zahl. Rein (kein Spielstand, keine Darstellung); rechnet nur auf einem fertigen Netz.
 */

/** Mögliche Leistung eines Leitungstyps im Netz (A49: Katalog × Spreizungsfaktor), auf ganze kW gerundet wie im Blatt.
 *  Gilt für jede Leitung, auch geplante und unverbundene: der Faktor hängt nur am Netz, nicht am Feld. */
export function moeglichKw(netz: Netz, typ: TypId): number {
  return Math.round((KATALOG[typ].kapazitaet_kw ?? 0) * netz.spreizung_faktor);
}

export interface LeitungsLeistung { last_kw: number; moeglich_kw: number }

/** Leitungstyp auf dem Feld; null, wenn dort keine Leitung liegt. */
function leitungsTyp(netz: Netz, feld: number): TypId | null {
  const o = netz.nachId.get(belegtId(netz.belegung, feld));
  return o && istLeitung(o.typ) ? o.typ : null;
}

/** Last und mögliche Leistung am Leitungsfeld; null, wenn das Feld nicht im Netz liegt (geplant, unverbunden, keine Leitung). */
export function leitungsLeistung(netz: Netz, feld: number): LeitungsLeistung | null {
  if (!netz.tiefe.has(feld)) return null;
  return { last_kw: netz.last_kw.get(feld) as number, moeglich_kw: moeglichKw(netz, leitungsTyp(netz, feld) as TypId) };
}

export interface TrassenStueck { felder: number[]; typ: TypId; last_kw: number; moeglich_kw: number; mitte: number }

/**
 * Trassenstücke für das Leistungsschild: Ein neues Stück beginnt an Feld k, wenn k direkt an der Heizzentrale liegt, das
 * Elternfeld nicht genau ein Kind hat (Abzweig), der Typ wechselt oder die Last sich ändert. Die letzte Regel deckt jeden
 * Anschluss ab, der die Last ändert (Haus, Großabnehmer, Außenquelle), ohne nach der Objektart zu fragen; ein Anschluss mit
 * 0 kW teilt nicht. So ist die Last im Stück konstant. `mitte`: mittleres Feld, bei gerader Zahl das vordere.
 * Reihenfolge nach Tiefe des ersten Felds, dann Feldnummer.
 */
export function trassenStuecke(netz: Netz): TrassenStueck[] {
  const kinderZahl = new Map<number, number>();
  for (const p of netz.eltern.values()) if (p !== KEIN_FELD) kinderZahl.set(p, (kinderZahl.get(p) ?? 0) + 1);
  const stueckAn = new Map<number, number[]>();
  const anfaenge: number[] = [];
  // `reihenfolge` hat Elternfelder vor ihren Kindern (netz.ts), das Elternstück steht also schon fest.
  for (const k of netz.reihenfolge) {
    const p = netz.eltern.get(k) as number;
    const neu = p === KEIN_FELD || kinderZahl.get(p) !== 1 || leitungsTyp(netz, k) !== leitungsTyp(netz, p)
      || netz.last_kw.get(k) !== netz.last_kw.get(p);
    if (neu) { stueckAn.set(k, [k]); anfaenge.push(k); }
    else { const felder = stueckAn.get(p) as number[]; felder.push(k); stueckAn.set(k, felder); }
  }
  const tiefe = (k: number): number => netz.tiefe.get(k) as number;
  return anfaenge.sort((a, b) => tiefe(a) - tiefe(b) || a - b).map((erstes) => {
    const felder = stueckAn.get(erstes) as number[];
    const typ = leitungsTyp(netz, erstes) as TypId;
    return { felder, typ, last_kw: netz.last_kw.get(erstes) as number, moeglich_kw: moeglichKw(netz, typ), mitte: felder[Math.floor((felder.length - 1) / 2)] };
  });
}
