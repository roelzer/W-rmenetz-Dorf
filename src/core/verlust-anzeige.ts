/**
 * NR30: Rechnungen auf dem fertigen Netz für Anzeige, Großabnehmer-Vertrag und HUD (AE-NR30-1, -4, -5).
 * Einziger Leser von netz.verlust_kw; freie Leistung wird nur hier gerechnet, damit niemand den Rohrverlust vergisst.
 */
import { KATALOG } from './katalog';
import { KEIN_FELD } from './feld';
import { nutzungsfaktor } from './netz';
import type { Netz, Objekt } from './typen';
import { JAHRESSTUNDEN_H, verlustProzent } from './verlust';

/** Rohrverlust in echten kW; Netze ohne Verlustrechnung (Literale älterer Tests) haben 0. */
export function verlustLeistung_kw(netz: Netz): number {
  return netz.verlust_kw ?? 0;
}

/** Freie Leistung der Quellen: verfügbar − Absatz − Rohrverlust. Nicht begrenzt (wie bisher „verfügbar − genutzt“). */
export function freieLeistung_kw(netz: Netz): number {
  return netz.verfuegbar_kw - netz.genutzt_kw - verlustLeistung_kw(netz);
}

/** Reicht die Quelle für alle Kunden samt Rohrverlust? Toleranz 0,01 kW wie die Warnfarbe im HUD. */
export function quelleReicht(netz: Netz): boolean {
  return netz.bedarf_kw + verlustLeistung_kw(netz) <= netz.verfuegbar_kw + 0.01;
}

export interface VerlustAnteile { netz_pct: number; haus_pct: Map<number, number>; stueck_pct(felder: readonly number[]): number }

/**
 * Verlust in % je warmem Kunden, je Trassenstück und fürs ganze Netz. Der Jahresverlust eines Felds wird auf die warmen
 * Kunden hinter dem Feld nach ihrer Jahresabgabe verteilt. Verlust ohne warmen Kunden dahinter zählt nur im Netz.
 */
export function verlustAnteile(netz: Netz, objekte: readonly Objekt[]): VerlustAnteile {
  const feld_kw = netz.verlust_kw_feld ?? new Map<number, number>();
  const verlust_kwh = (k: number): number => (feld_kw.get(k) ?? 0) * JAHRESSTUNDEN_H;
  const abgabe = new Map<number, number>();
  for (const o of objekte) {
    if (netz.warm.has(o.id)) abgabe.set(o.id, (KATALOG[o.typ].verbrauch_kwh_a ?? 0) * nutzungsfaktor(o));
  }
  // Abgabe aller warmen Kunden hinter jedem Feld: eigene Anschlüsse, dann rückwärts über die Reihenfolge zum Elternfeld
  const dahinter = new Map<number, number>();
  for (const k of netz.reihenfolge) dahinter.set(k, 0);
  for (const [id, a] of abgabe) {
    const f = (netz.anschluss.get(id) as { feld: number }).feld;
    if (f !== KEIN_FELD) dahinter.set(f, (dahinter.get(f) as number) + a);
  }
  for (let i = netz.reihenfolge.length - 1; i >= 0; i--) {
    const k = netz.reihenfolge[i], p = netz.eltern.get(k) as number;
    if (p !== KEIN_FELD) dahinter.set(p, (dahinter.get(p) as number) + (dahinter.get(k) as number));
  }
  // Verlust je kWh Abgabe auf dem Weg von der Heizzentrale bis zum Feld (vorwärts, Eltern vor Kindern)
  const je_kwh = new Map<number, number>();
  for (const k of netz.reihenfolge) {
    const p = netz.eltern.get(k) as number, d = dahinter.get(k) as number;
    je_kwh.set(k, (p === KEIN_FELD ? 0 : (je_kwh.get(p) as number)) + (d > 0 ? verlust_kwh(k) / d : 0));
  }
  const haus_pct = new Map<number, number>();
  for (const [id, a] of abgabe) {
    const f = (netz.anschluss.get(id) as { feld: number }).feld;
    haus_pct.set(id, verlustProzent(f === KEIN_FELD ? 0 : (je_kwh.get(f) as number) * a, a));
  }
  let summe_verlust = 0, summe_abgabe = 0;
  for (const k of feld_kw.keys()) summe_verlust += verlust_kwh(k);
  for (const a of abgabe.values()) summe_abgabe += a;
  return {
    netz_pct: verlustProzent(summe_verlust, summe_abgabe),
    haus_pct,
    stueck_pct(felder: readonly number[]): number {
      const d = felder.length ? dahinter.get(felder[0]) ?? 0 : 0;
      if (d === 0) return 0;
      return verlustProzent(felder.reduce((s, k) => s + verlust_kwh(k), 0), d);
    },
  };
}
