import { describe, expect, it } from 'vitest';

// NR30 P3 (Bauplan docs/bauplaene/NR25-29-30.md, Abschnitt 6 P3, Nachträge N1–N3, N9): Verlust je Rohrgröße im Kern.
// Orakel: Tabellenwerte ENERPIPE Technische Information 10/26, S. 15 (docs/recherche/verluste-enerpipe-gegenpruefung.md 1.2/1.3)
// und Katalogzahlen – von Hand hergeleitet, nie über die neuen Funktionen gerechnet.
import { LEITUNGEN, SPIELJAHR_MS, VORLAUF, type TypId } from '../src/core/katalog';
import { berechneNetz } from '../src/core/netz';
import type { Netz, Objekt } from '../src/core/typen';
import { freieLeistung_kw, quelleReicht, verlustAnteile, verlustLeistung_kw } from '../src/core/verlust-anzeige';
import { dorf, neu, quelle } from './hilfen';
import {
  ERDREICH_C, U_TRASSE_W_JE_MK, VERLUST_FREIGEGEBEN, VERLUST_ZEITSKALA, mittlereTemperatur_c, verlustFeld_kw, verlustProzent,
} from '../src/core/verlust';

describe('NR30 Formel und Tabelle (verlust.ts)', () => {
  it('test_nr30_ohne_freigabe_schalter_aus', () => {
    expect(VERLUST_FREIGEGEBEN).toBe(false);
  });

  it('test_nr30_formel_25er: 0,1395 W/(m·K) × (60 − 10) K × 10 m = 69,75 W', () => {
    expect(verlustFeld_kw('d25', 60)).toBeCloseTo(0.06975, 6);
  });

  it('test_nr30_formel_linear: doppelte Übertemperatur, doppelter Verlust; Erdreich 10 °C', () => {
    expect(ERDREICH_C).toBe(10);
    // 90er: 0,2781 × 25 K × 10 m = 69,525 W; × 2 bei 50 K
    expect(verlustFeld_kw('d90', 35)).toBeCloseTo(0.069525, 6);
    expect(verlustFeld_kw('d90', 60)).toBeCloseTo(0.13905, 6);
  });

  it('test_nr30_formel_grenze: T_mittel ≤ 10 °C verliert nichts (nie negativ)', () => {
    expect(verlustFeld_kw('d63', 10)).toBe(0);
    expect(verlustFeld_kw('d63', 5)).toBe(0);
    // knapp darüber: 0,2116 × 0,5 K × 10 m = 1,058 W
    expect(verlustFeld_kw('d63', 10.5)).toBeCloseTo(0.001058, 6);
  });

  it('test_nr30_tabelle_vollstaendig: jede Leitung hat ihren Wert aus 10/26 (Einzelrohre × 2 je Trasse)', () => {
    const erwartet: Record<string, number> = {
      d25: 0.1395, d32: 0.1599, d40: 0.1788, d50: 0.1866, d63: 0.2116, d75: 0.2353, d90: 0.2781,
      d110: 2 * 0.2001, d125: 2 * 0.2103, d140: 2 * 0.246, d160: 2 * 0.255,
    };
    expect(Object.keys(U_TRASSE_W_JE_MK).sort()).toEqual([...LEITUNGEN].sort());
    for (const typ of LEITUNGEN) expect(U_TRASSE_W_JE_MK[typ], typ).toBeCloseTo(erwartet[typ], 10);
  });

  it('test_nr30_formel_fremder_typ_wirft: Verlust nur für Leitungen', () => {
    expect(() => verlustFeld_kw('efh', 60)).toThrow(/keine Leitung/);
  });

  it('test_nr30_mittlere_temperatur: Vorlauf − Spreizung/2', () => {
    expect(mittlereTemperatur_c(75, 20)).toBe(65);
    expect(mittlereTemperatur_c(55, 15)).toBe(47.5);
  });

  it('test_nr30_zeitskala: 8760 h / 1500 h = 5,84 (nur Kosten)', () => {
    expect(VERLUST_ZEITSKALA).toBeCloseTo(5.84, 10);
  });

  it('test_nr30_prozent: 100 × V / (A + V); 0 bei V = 0', () => {
    expect(verlustProzent(190, 600)).toBeCloseTo(24.0506, 4);
    expect(verlustProzent(0, 0)).toBe(0);
    expect(verlustProzent(0, 500)).toBe(0);
    expect(verlustProzent(50, 0)).toBe(100);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// berechneNetz mit Verlust (Bauplan P3 netz.ts, Schritte 1–4). Heizzentrale (10|10)–(11|11), Leitungen ab (12|10) nach Osten.
// Einfamilienhaus = 15.000 kWh/a ÷ 1.500 h = 10 kW; Reihenhaus 24.000 ÷ 1.500 = 16 kW. Hackschnitzelkessel 0,4 €/(kW·min),
// Stufe 1 60 kW, Stufe 5 240 kW; Pelletkessel 0,55 €/(kW·min), Stufe 1 40 kW (Katalog).
// Verlust je Feld bei T_mittel 65 °C (Vorlauf 75, Spreizung 20 K): U × 55 K × 10 m / 1000.
const mitV = { mit_verlust: true as const };
/** n Leitungsfelder von (12|10) nach Osten. */
const strang = (typ: TypId, n: number, extra: Partial<Objekt> = mitV): Objekt[] =>
  Array.from({ length: n }, (_, i) => neu(typ, 12 + i, 10, extra));
const SPIELJAHR_MIN = SPIELJAHR_MS / 60_000;

describe('NR30 Verlust im Netz (netz.ts)', () => {
  it('test_nr30_ohne_option_kein_verlust: Standard = VERLUST_FREIGEGEBEN (aus) und verlust: false → genau 0', () => {
    const objekte = dorf(...strang('d63', 10), neu('efh', 22, 10));
    for (const n of [berechneNetz(objekte, [quelle('kessel', 5)], 2), berechneNetz(objekte, [quelle('kessel', 5)], 2, 75, undefined, { verlust: false })]) {
      expect(n.verlust_kw).toBe(0);
      expect(n.verlust_zuschlag_kw).toBe(0);
      expect(n.betriebskosten_eur_min).toBe(4); // 10 kW × 0,4 €
    }
  });

  it('test_nr30_nur_mit_merkmal: Leitungen ohne mit_verlust (Altleitungen) verlieren nichts', () => {
    const objekte = dorf(...strang('d63', 4, {}), ...strang('d63', 10).slice(4), neu('efh', 22, 10));
    const n = berechneNetz(objekte, [quelle('kessel', 5)], 2, 75, undefined, { verlust: true });
    expect(n.spreizung_faktor).toBe(1);
    expect(n.verlust_kw).toBeCloseTo(6 * 0.2116 * 55 * 10 / 1000, 6);
    expect([...(n.verlust_kw_feld as ReadonlyMap<number, number>).keys()].sort((a, b) => a - b)).toEqual([16, 17, 18, 19, 20, 21].map((x) => 10 * 24 + x));
  });

  it('test_nr30_unverbunden_kein_verlust: Leitung mit Merkmal ohne Verbindung zur Heizzentrale', () => {
    const objekte = dorf(neu('d63', 14, 10, mitV), neu('d63', 15, 10, mitV), neu('efh', 16, 10));
    const n = berechneNetz(objekte, [quelle('kessel', 5)], 2, 75, undefined, { verlust: true });
    expect(n.verlust_kw).toBe(0);
    expect(n.verlust_kw_feld?.size).toBe(0);
  });

  it('test_nr30_kosten_energie: 10 Felder 125er gegen 40er, Kostendifferenz aus der Tabelle (Vorlauf = Start)', () => {
    const lauf = (typ: TypId) => berechneNetz(dorf(...strang(typ, 10), neu('efh', 22, 10)), [quelle('kessel', 5)], 2, VORLAUF.start_c, undefined, { verlust: true });
    const a = lauf('d125'), b = lauf('d40');
    expect(a.warm.size).toBe(1); expect(b.warm.size).toBe(1);
    const t = VORLAUF.start_c - a.spreizung_faktor * 20 / 2;
    expect(t).toBe(65);
    // (0,4206 − 0,1788) W/(m·K) × 55 K × 100 m = 1,3299 kW; × 8760/1500 × 0,4 €
    expect(a.betriebskosten_eur_min - b.betriebskosten_eur_min).toBeCloseTo((0.4206 - 0.1788) * (t - 10) * 100 / 1000 * 8760 / 1500 * 0.4, 6);
    expect(a.betriebskosten_eur_min - b.betriebskosten_eur_min).toBeCloseTo(3.1066464, 6);
  });

  it('test_nr30_kosten_probe_339_euro: Mehrverlust 125er gegen 40er bei T_mittel 60 °C ≈ 339 € je Spieljahr (N9, ENERPIPE 10/26)', () => {
    // ohne Kunden: Kosten = nur Verlust. Vorlauf 70, Spreizung 20 K → 60 °C. 0,2418 × 50 K × 100 m = 1,209 kW;
    // × 5,84 = 7,06056 kW × 0,4 €/(kW·min) = 2,824224 €/min × 120 min = 338,90688 €.
    const lauf = (typ: TypId) => berechneNetz(dorf(...strang(typ, 10)), [quelle('kessel')], 2, 70, undefined, { verlust: true });
    const a = lauf('d125'), b = lauf('d40');
    expect(70 - a.spreizung_faktor * 10).toBe(60);
    expect(SPIELJAHR_MIN).toBe(120);
    expect((a.betriebskosten_eur_min - b.betriebskosten_eur_min) * SPIELJAHR_MIN).toBeCloseTo(338.90688, 4);
  });

  it('test_nr30_teuerste_quelle_bei_ueberlauf: Zuschlag über die Restleistung → Rest zum höheren Preis', () => {
    // 10 × 160er: 0,51 × 55 × 10 / 1000 = 0,2805 kW je Feld → 2,805 kW; Zuschlag × 5,84 = 16,3812 kW.
    // Quellen 60 + 40 = 100 kW, 9 Häuser = 90 kW (alle warm, 90 ≤ 100 − 2,805). Kunden: 60 × 0,4 + 30 × 0,55 = 40,5 €.
    // Verlust: Rest Pellet 10 kW × 0,55 + Überlauf 6,3812 kW × 0,55 (höchster Preis) = 9,00966 €.
    const haeuser = Array.from({ length: 9 }, (_, i) => neu('efh', 12 + i, 9));
    const objekte = dorf(...strang('d160', 10), ...haeuser);
    const quellen = [quelle('kessel'), quelle('pellet')];
    const mit = berechneNetz(objekte, quellen, 2, 75, undefined, { verlust: true });
    const ohne = berechneNetz(objekte, quellen, 2, 75, undefined, { verlust: false });
    expect(mit.warm.size).toBe(9);
    expect(mit.verlust_kw).toBeCloseTo(2.805, 6);
    expect(mit.verlust_zuschlag_kw).toBeCloseTo(16.3812, 6);
    expect(ohne.betriebskosten_eur_min).toBeCloseTo(40.5, 10);
    expect(mit.betriebskosten_eur_min - ohne.betriebskosten_eur_min).toBeCloseTo(9.00966, 6);
    // Der Zuschlag ist Energie: Absatz und Laufleistung der Quellen bleiben die der Kunden.
    expect(mit.genutzt_kw).toBe(90);
    expect([...mit.laeuft_mit_kw.values()]).toEqual([60, 30]);
  });

  it('test_nr30_verlust_folgt_vorlauf: Verlust mit der eingestellten mittleren Temperatur (Spreizung aus dem Ergebnis)', () => {
    const objekte = dorf(...strang('d63', 10), neu('efh', 22, 10));
    const lauf = (vl: number) => berechneNetz(objekte, [quelle('kessel', 5)], 2, vl, undefined, { verlust: true });
    const erwartet = (n: { spreizung_faktor: number }, vl: number) => 10 * 0.2116 * (vl - n.spreizung_faktor * 10 - 10) * 10 / 1000;
    const n55 = lauf(55), n65 = lauf(65), n75 = lauf(75);
    expect(n55.spreizung_faktor).toBe(0.75); // 55 − 40 °C Mindest-Rücklauf = 15 K
    for (const [n, vl] of [[n55, 55], [n65, 65], [n75, 75]] as const) expect(n.verlust_kw).toBeCloseTo(erwartet(n, vl), 6);
    expect(n75.verlust_kw).toBeCloseTo(1.1638, 6);
    expect(n65.verlust_kw).toBeCloseTo(0.9522, 6);
    expect(n55.verlust_kw).toBeCloseTo(0.7935, 6);
    expect(n65.verlust_kw as number).toBeLessThan(n75.verlust_kw as number);
  });

  it('test_nr30_vorlauf_nicht_doppelt: Vorlauf-Faktor nur auf den Kundenteil, nicht auf den Verlustteil', () => {
    const objekte = dorf(...strang('d63', 10), neu('efh', 22, 10));
    const lauf = (vl: number, verlust: boolean) => berechneNetz(objekte, [quelle('kessel', 5)], 2, vl, undefined, { verlust });
    expect(lauf(75, false).betriebskosten_eur_min).toBe(4);
    expect(lauf(65, false).betriebskosten_eur_min).toBeCloseTo(4 * (1 - 10 * 0.012), 10);
    const mit = lauf(65, true), t = 65 - mit.spreizung_faktor * 10;
    // Verlustteil bei 65 °C: 0,2116 × (55 − 10) × 100 / 1000 × 5,84 × 0,4 = 2,2243392 € – ohne × 0,88
    const teil = mit.betriebskosten_eur_min - lauf(65, false).betriebskosten_eur_min;
    expect(teil).toBeCloseTo(0.2116 * (t - 10) * 100 / 1000 * 8760 / 1500 * 0.4, 6);
    expect(teil).toBeCloseTo(2.2243392, 6);
  });

  it('test_nr30_quelle_traegt_verlust: knappe Quelle – mit Verlust wird der letzte Kunde kalt (Wärme), ohne warm', () => {
    // Kessel 60 kW, 6 Häuser = 60 kW; Verlust 10 × 63er = 1,1638 kW → für Kunden 58,8362 kW.
    const fern = neu('efh', 22, 10);
    const objekte = dorf(...strang('d63', 10), ...Array.from({ length: 5 }, (_, i) => neu('efh', 12 + i, 9)), fern);
    const mit = berechneNetz(objekte, [quelle('kessel')], 2, 75, undefined, { verlust: true });
    const ohne = berechneNetz(objekte, [quelle('kessel')], 2, 75, undefined, { verlust: false });
    expect(ohne.warm.size).toBe(6);
    expect(mit.warm.size).toBe(5);
    expect(mit.kalt.get(fern.id)).toBe('waerme');
    expect(mit.genutzt_kw).toBe(50);
    expect(mit.verfuegbar_kw).toBe(60);
    expect(ohne.verfuegbar_kw).toBe(60);
    expect(mit.bedarf_kw).toBe(60);
  });

  it('test_nr30_quelle_echte_kw_ohne_jahresfaktor: Spielraum zwischen verlust_kw und verlust_kw × 5,84 → alle warm', () => {
    // Reihenhaus 16 + 4 Einfamilienhäuser 40 = 56 kW, Spielraum 4 kW: > 1,1638 (echte kW), < 6,797 (× 5,84).
    const haeuser = [neu('rh', 12, 9), ...Array.from({ length: 4 }, (_, i) => neu('efh', 13 + i, 9))];
    const n = berechneNetz(dorf(...strang('d63', 10), ...haeuser), [quelle('kessel')], 2, 75, undefined, { verlust: true });
    expect(n.bedarf_kw).toBe(56);
    expect(n.verlust_kw).toBeCloseTo(1.1638, 6);
    expect(n.warm.size).toBe(5);
    expect(n.genutzt_kw).toBe(56);
  });

  it('test_nr30_verlust_groesser_als_quelle: keine Quelle → für Kunden 0, alle kalt (Wärme), Verlust kostet 0 €', () => {
    const haus = neu('efh', 22, 10);
    const n = berechneNetz(dorf(...strang('d63', 10), haus), [], 2, 75, undefined, { verlust: true });
    expect(n.verfuegbar_kw).toBe(0);
    expect(n.kalt.get(haus.id)).toBe('waerme');
    expect(n.genutzt_kw).toBe(0);
    expect(n.betriebskosten_eur_min).toBe(0);
  });

  it('test_nr30_nur_aussenquellen: freie Außenquelle trägt den Zuschlag für 0 €, auch beim Überlauf ohne Innenquelle', () => {
    // Solarthermie Stufe 1 25 kW. Ein Haus (10 kW): Rest 15 kW ≥ Zuschlag 6,797 kW → 0 €.
    // Zwei Häuser (20 kW): Rest 5 kW < Zuschlag → Überlauf, aber keine Innenquelle → 0 €.
    const solar = neu('solar', 14, 8);
    const eins = berechneNetz(dorf(...strang('d63', 10), solar, neu('efh', 22, 10)), [], 2, 75, undefined, { verlust: true });
    expect(eins.verfuegbar_kw).toBe(25);
    expect(eins.warm.size).toBe(1);
    expect(eins.betriebskosten_eur_min).toBe(0);
    const zwei = berechneNetz(dorf(...strang('d63', 10), solar, neu('efh', 22, 10), neu('efh', 12, 9)), [], 2, 75, undefined, { verlust: true });
    expect(zwei.warm.size).toBe(2);
    expect(zwei.verlust_zuschlag_kw as number).toBeGreaterThan(5);
    expect(zwei.betriebskosten_eur_min).toBe(0);
  });

  it('test_nr30_abwaerme_vor_innenquelle: Zuschlag nimmt erst die freie Abwärme (0,1 €), dann den Kessel', () => {
    // Sägewerk mit Vertrag (60 kW Abwärme) an (14|8)–(15|9); Haus 10 kW nimmt 10 kW Abwärme = 1 €.
    // Zuschlag 1,1638 × 5,84 = 6,7966 kW passt in die restliche Abwärme 50 kW → × 0,1 € = 0,67966 €.
    const saege = neu('gewerbe', 14, 8, { zustand: 'vertrag' });
    const objekte = dorf(...strang('d63', 10), saege, neu('efh', 22, 10));
    const mit = berechneNetz(objekte, [quelle('kessel')], 2, 75, undefined, { verlust: true });
    const ohne = berechneNetz(objekte, [quelle('kessel')], 2, 75, undefined, { verlust: false });
    expect(ohne.betriebskosten_eur_min).toBeCloseTo(1, 10);
    expect(mit.betriebskosten_eur_min - ohne.betriebskosten_eur_min).toBeCloseTo(0.6796592, 6);
  });

  it('test_nr30_abwaerme_von_kunden_belegt: Zuschlag nimmt nur die Abwärme, die die Kunden übrig lassen', () => {
    // Sechs Häuser = 60 kW nehmen die ganze Abwärme (60 kW). Der Zuschlag 6,796592 kW geht deshalb ganz an den Kessel:
    // 6,796592 × 0,4 € = 2,7186368 € (nicht × 0,1 € Abwärme).
    const saege = neu('gewerbe', 14, 8, { zustand: 'vertrag' });
    const haeuser = [...Array.from({ length: 5 }, (_, i) => neu('efh', 12 + i, 11)), neu('efh', 22, 10)];
    const objekte = dorf(...strang('d63', 10), saege, ...haeuser);
    const mit = berechneNetz(objekte, [quelle('kessel')], 2, 75, undefined, { verlust: true });
    const ohne = berechneNetz(objekte, [quelle('kessel')], 2, 75, undefined, { verlust: false });
    expect(mit.warm.size).toBe(6);
    expect(ohne.betriebskosten_eur_min).toBeCloseTo(6, 10);
    expect(mit.betriebskosten_eur_min - ohne.betriebskosten_eur_min).toBeCloseTo(2.7186368, 6);
  });

  it('test_nr30_aussenrest_vor_innenquelle: freie Außenleistung trägt den Zuschlag, nur der Rest kostet', () => {
    // Solarthermie 25 kW, Kessel 60 kW. Ein Haus (10 kW): 15 kW frei ≥ Zuschlag 6,796592 kW → 0 €.
    // Zwei Häuser (20 kW): 5 kW frei → Kessel trägt 1,796592 kW × 0,4 € = 0,7186368 €.
    const solar = neu('solar', 14, 8);
    const lauf = (haeuser: Objekt[], verlust: boolean) =>
      berechneNetz(dorf(...strang('d63', 10), solar, ...haeuser), [quelle('kessel')], 2, 75, undefined, { verlust });
    const eins = [neu('efh', 22, 10)], zwei = [neu('efh', 22, 10), neu('efh', 12, 9)];
    expect(lauf(eins, false).betriebskosten_eur_min).toBe(0);
    expect(lauf(eins, true).betriebskosten_eur_min).toBe(0);
    expect(lauf(zwei, false).betriebskosten_eur_min).toBe(0);
    expect(lauf(zwei, true).warm.size).toBe(2);
    expect(lauf(zwei, true).betriebskosten_eur_min).toBeCloseTo(0.7186368, 6);
  });

  it('test_nr30_kundenteil_bitgleich_summenfolge: Kundenkosten in der alten Reihenfolge Abwärme → Quellen nach Preis', () => {
    // Bitgleichheit der Altstände hängt daran, dass der Kundenteil wie vor NR30 summiert wird (Bauplan P3).
    // Abwärme 60 kW × 0,1 €, Pelletkessel Stufe 3 90 kW × 0,55 €, Power-to-Heat 15,5 kW × 0,9 € (ohne PV-Strom Faktor 1).
    // Kunden: 8 Reihenhäuser (128 kW) + 3 Einfamilienhäuser (30 kW) + 1 Einfamilienhaus mit Pufferspeicher (15.000 ÷ 2.000 = 7,5 kW) = 165,5 kW.
    const saege = neu('gewerbe', 14, 8, { zustand: 'vertrag' });
    const rh = [12, 13, 16, 17, 18, 19, 20, 21].map((x) => neu('rh', x, 9));
    const efh = [neu('efh', 12, 11), neu('efh', 13, 11), neu('efh', 14, 11), neu('efh', 15, 11, { hauspuffer: true })];
    const objekte = dorf(...strang('d90', 10, {}), saege, ...rh, ...efh);
    const alteFolge = 60 * 0.1 + 90 * 0.55 + 15.5 * 0.9;
    // Die Zahlen sind so gewählt, dass eine andere Summenfolge ein anderes Gleitkomma-Ergebnis gibt.
    expect(15.5 * 0.9 + 90 * 0.55 + 60 * 0.1).not.toBe(alteFolge);
    for (const verlust of [true, false]) {
      const n = berechneNetz(objekte, [quelle('pellet', 3), quelle('ptk')], 2, 75, undefined, { verlust });
      expect(n.genutzt_kw).toBe(165.5);
      expect(n.verlust_kw).toBe(0);
      expect(n.betriebskosten_eur_min).toBe(alteFolge);
    }
  });
});

// ---------------------------------------------------------------------------------------------------------------
// verlust-anzeige.ts: freie Leistung, „Reicht die Quelle?“, Prozent je Haus/Stück/Netz.
describe('NR30 Anzeige-Rechnung (verlust-anzeige.ts)', () => {
  const knapp = () => {
    const fern = neu('efh', 22, 10);
    const objekte = dorf(...strang('d63', 10), ...Array.from({ length: 5 }, (_, i) => neu('efh', 12 + i, 9)), fern);
    return berechneNetz(objekte, [quelle('kessel')], 2, 75, undefined, { verlust: true });
  };

  it('test_nr30_freie_leistung: verfügbar − genutzt − Verlust, nicht begrenzt', () => {
    const n = knapp();
    expect(verlustLeistung_kw(n)).toBeCloseTo(1.1638, 6);
    expect(freieLeistung_kw(n)).toBeCloseTo(60 - 50 - 1.1638, 6);
    // ohne Verlustfeld (Netz-Literal alter Tests) = 0; negativ bleibt negativ
    expect(verlustLeistung_kw({ verfuegbar_kw: 10, genutzt_kw: 10 } as Netz)).toBe(0);
    expect(freieLeistung_kw({ verfuegbar_kw: 10, genutzt_kw: 10, verlust_kw: 0.5 } as Netz)).toBe(-0.5);
  });

  it('test_nr30_quelle_reicht: false, sobald Bedarf + Verlust > verfügbar + 0,01', () => {
    expect(quelleReicht(knapp())).toBe(false); // 60 + 1,1638 > 60,01
    expect(quelleReicht({ verfuegbar_kw: 60, bedarf_kw: 60, verlust_kw: 0 } as Netz)).toBe(true);
    // Grenze exakt darstellbar: 99,5 + 0,5 = 100 ≤ 100,01; 99,5 + 0,515625 = 100,015625 > 100,01
    expect(quelleReicht({ verfuegbar_kw: 100, bedarf_kw: 99.5, verlust_kw: 0.5 } as Netz)).toBe(true);
    expect(quelleReicht({ verfuegbar_kw: 100, bedarf_kw: 99.5, verlust_kw: 0.515625 } as Netz)).toBe(false);
  });

  // 10 × 63er bei 65 °C: je Feld 0,11638 kW × 8760 h = 1.019,4888 kWh/a. Einfamilienhaus gibt 15.000 kWh/a ab.
  const FELD_KWH = 0.2116 * 55 * 10 / 1000 * 8760;
  const pct = (v: number, a: number) => 100 * v / (a + v);
  const f = (x: number) => 10 * 24 + x;

  it('test_nr30_anteile_haus_stueck_netz: Feldverlust auf die warmen Kunden dahinter nach ihrer Abgabe', () => {
    // Haus A an (13|10) (Tiefe 2), Haus B am Ende (22|10). Felder 12, 13 tragen A und B (je Hälfte), 14–21 nur B.
    const a = neu('efh', 13, 9), b = neu('efh', 22, 10);
    const objekte = dorf(...strang('d63', 10), a, b);
    const n = berechneNetz(objekte, [quelle('kessel', 5)], 2, 75, undefined, { verlust: true });
    const v = verlustAnteile(n, objekte);
    expect(v.haus_pct.get(a.id)).toBeCloseTo(pct(FELD_KWH, 15000), 6); // 2 × halbes Feld
    expect(v.haus_pct.get(b.id)).toBeCloseTo(pct(9 * FELD_KWH, 15000), 6); // 2 × halb + 8 ganz
    expect(v.netz_pct).toBeCloseTo(pct(10 * FELD_KWH, 30000), 6);
    expect(v.stueck_pct([14, 15, 16, 17, 18, 19, 20, 21].map(f))).toBeCloseTo(pct(8 * FELD_KWH, 15000), 6);
    expect(v.stueck_pct([f(12), f(13)])).toBeCloseTo(pct(2 * FELD_KWH, 30000), 6);
    expect(v.haus_pct.get(b.id)).toBeCloseTo(37.9535, 3);
  });

  it('test_nr30_quelle_reicht_genau_auf_der_grenze: Bedarf + Verlust = verfügbar + 0,01 reicht noch', () => {
    // 0 + 0,01 und 0 + 0,01 sind in Gleitkomma exakt gleich
    expect(quelleReicht({ verfuegbar_kw: 0, bedarf_kw: 0, verlust_kw: 0.01 } as Netz)).toBe(true);
  });

  it('test_nr30_stueck_abgabe_hinter_dem_ersten_feld: Haus mitten im Stück zählt mit', () => {
    // Stück (12|10)…(21|10): hinter dem ersten Feld liegen A (an 13) und B (am Ende) = 30.000 kWh/a, am letzten nur B.
    const a = neu('efh', 13, 9), b = neu('efh', 22, 10);
    const objekte = dorf(...strang('d63', 10), a, b);
    const v = verlustAnteile(berechneNetz(objekte, [quelle('kessel', 5)], 2, 75, undefined, { verlust: true }), objekte);
    expect(v.stueck_pct([12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map(f))).toBeCloseTo(pct(10 * FELD_KWH, 30000), 6);
  });

  it('test_nr30_anteile_ohne_kunden_dahinter: Verlust zählt dann nur im Netz', () => {
    const a = neu('efh', 13, 9);
    const objekte = dorf(...strang('d63', 10), a);
    const n = berechneNetz(objekte, [quelle('kessel', 5)], 2, 75, undefined, { verlust: true });
    const v = verlustAnteile(n, objekte);
    expect(v.haus_pct.get(a.id)).toBeCloseTo(pct(2 * FELD_KWH, 15000), 6);
    expect(v.stueck_pct([14, 15, 16].map(f))).toBe(0);
    expect(v.netz_pct).toBeCloseTo(pct(10 * FELD_KWH, 15000), 6);
  });

  it('test_nr30_anteile_kalte_kunden_zaehlen_nicht: kaltes Haus bekommt keinen Anteil, Rohr verliert trotzdem', () => {
    // Solarthermie 25 kW, Verlust 1,1638 kW: Haus A (10 kW) warm, Reihenhaus B (16 kW) dahinter kalt (26 > 23,84)
    const a = neu('efh', 13, 9), b = neu('rh', 22, 10);
    const objekte = dorf(...strang('d63', 10), a, b, neu('solar', 14, 8));
    const n = berechneNetz(objekte, [], 2, 75, undefined, { verlust: true });
    expect(n.warm.has(a.id)).toBe(true);
    expect(n.kalt.get(b.id)).toBe('waerme');
    const v = verlustAnteile(n, objekte);
    expect(v.haus_pct.has(b.id)).toBe(false);
    expect(v.haus_pct.get(a.id)).toBeCloseTo(pct(2 * FELD_KWH, 15000), 6);
    expect(v.netz_pct).toBeCloseTo(pct(10 * FELD_KWH, 15000), 6);
  });

  it('test_nr30_anteile_ohne_verlust_null', () => {
    const a = neu('efh', 13, 9);
    const objekte = dorf(...strang('d63', 10, {}), a);
    const v = verlustAnteile(berechneNetz(objekte, [quelle('kessel', 5)], 2, 75, undefined, { verlust: true }), objekte);
    expect(v.netz_pct).toBe(0);
    expect(v.haus_pct.get(a.id)).toBe(0);
    expect(v.stueck_pct([f(12)])).toBe(0);
  });
});
