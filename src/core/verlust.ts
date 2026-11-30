/**
 * NR30: Wärmeverlust der Leitungen (AE-NR30-1, AE-NR30-5). Formel, U-Werte und der Schalter stehen nur hier.
 * Quelle: ENERPIPE Technische Information 10/26, S. 14 (Formel Q = U · (T_B − T_E), Erdreich 10 °C) und S. 15
 * (Tabellen „Wärmeverluste Q [W/m]“); Gegenprüfung in docs/recherche/verluste-enerpipe-gegenpruefung.md (1.2, 1.3, 2).
 * Echte Werte ohne Spielfaktor (Simon F2c). Importe nur katalog und typen, weil netz.ts diese Datei importiert.
 */
import { KONSTANTEN, VOLLLASTSTUNDEN, type TypId } from './katalog';

/** Nur mit Simons Zeile „NR30-Verluste“ in .claude/freigaben.md auf true (AE-NR30-1). */
export const VERLUST_FREIGEGEBEN: boolean = false;

/** Mittlere Erdreichtemperatur in °C, ENERPIPE TI 10/26 S. 14 (Berechnungsgrundlage der Tabellen). */
export const ERDREICH_C = 10;

/** Stunden eines Jahres: Dauerleistung in kW → Energie in kWh/a. */
export const JAHRESSTUNDEN_H = 8760;

/**
 * Rechnet eine Dauerleistung auf die Spiel-Zeitskala um, in der jeder Kunde Jahresverbrauch ÷ 1.500 h zieht.
 * Nur für Kosten (Energie), nie für Leistung (AE-NR30-5).
 */
export const VERLUST_ZEITSKALA = JAHRESSTUNDEN_H / VOLLLASTSTUNDEN.ohne_puffer_h;

/** U je Trassenmeter in W/(m·K), ENERPIPE Technische Information 10/26, S. 15 (Tab. Doppelrohr; Einzelrohr × 2 je Trasse).
 *  PLATZHALTER Dämmklasse: „kleinste Mantelgröße je Typ“ (gemischte Reihe), Fachfrage NR30-F1 an Simon offen.
 *  Gemischt heißt: 25/32/40 PLUS, 50–90 Standard, 110/125 PLUS, 140/160 Standard – der Anstieg mit der Größe gilt nur grob. */
export const U_TRASSE_W_JE_MK: Readonly<Partial<Record<TypId, number>>> = {
  d25: 0.1395, // 25+25/111 PLUS
  d32: 0.1599, // 32+32/126 PLUS
  d40: 0.1788, // 40+40/142 PLUS
  d50: 0.1866, // 50+50/162
  d63: 0.2116, // 63+63/182
  d75: 0.2353, // 75+75/202
  d90: 0.2781, // 90+90/225
  d110: 2 * 0.2001, // 2 × 110/182 PLUS
  d125: 2 * 0.2103, // 2 × 125/202 PLUS
  d140: 2 * 0.246, // 2 × 140/202
  d160: 2 * 0.255, // 2 × 160/225
};

/** Mittlere Betriebstemperatur in °C = Mittel aus Vor- und Rücklauf (Radius-Kelit 2023; ENERPIPE-Beispiel 80/60 → 70 °C). */
export function mittlereTemperatur_c(vorlauf_c: number, spreizung_k: number): number {
  return vorlauf_c - spreizung_k / 2;
}

/** Verlust eines Leitungsfelds in kW: U × max(0, T_mittel − Erdreich) × Feldlänge. Unter Erdreichtemperatur kein Verlust. */
export function verlustFeld_kw(typ: TypId, t_mittel_c: number): number {
  const u = U_TRASSE_W_JE_MK[typ];
  if (u === undefined) throw new Error(`NR30: ${typ} ist keine Leitung, hat keinen U-Wert`);
  return (u * Math.max(0, t_mittel_c - ERDREICH_C) * KONSTANTEN.feldlaenge_m) / 1000;
}

/** Verlust in % der erzeugten Wärme (Erzeugung = Abgabe + Verlust); 0 bei V = 0. */
export function verlustProzent(verlust_kwh_a: number, abgabe_kwh_a: number): number {
  return verlust_kwh_a === 0 ? 0 : (100 * verlust_kwh_a) / (abgabe_kwh_a + verlust_kwh_a);
}
