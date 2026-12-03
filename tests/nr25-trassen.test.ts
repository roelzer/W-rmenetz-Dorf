import { afterEach, describe, expect, it, vi } from 'vitest';
import { Spiel } from '../src/core/spiel';
import { KATALOG, KONSTANTEN, type TypId } from '../src/core/katalog';
import { berechneNetz } from '../src/core/netz';
import { leitungsLeistung, moeglichKw, trassenStuecke } from '../src/core/trassen';
import type { Objekt } from '../src/core/typen';
import { altesStartdorf } from './hilfen/altes-startdorf';
import { echteSteuerung, type EchteUmgebung } from './hilfen/echte-steuerung';
import { dorf, neu, quelle } from './hilfen';

// NR25 Kern (Bauplan docs/bauplaene/NR25-29-30.md, P1): Leistung je Leitung und Trassenstück, Leitungsblatt aus derselben Quelle.
// Erwartete Werte von Hand: Einfamilienhaus 10 kW, Katalog 25er 15 kW, 32er 25 kW, 40er 40 kW, 50er 60 kW, 63er 120 kW.

const T0 = 1_000_000_000_000;
const N = KONSTANTEN.feldanzahl;
const f = (x: number, y: number): number => y * N + x;
const norm = (t: string): string => t.replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

/** Netz aus der echten Netzrechnung; Heizzentrale (10|10) belegt x 10–11, y 10–11 (tests/hilfen.ts). */
const netzAus = (...objekte: Objekt[]) => berechneNetz(dorf(...objekte), [quelle('kessel', 5)], 2);
const strang = (typ: TypId, von_x: number, bis_x: number, y: number): Objekt[] =>
  Array.from({ length: bis_x - von_x + 1 }, (_, i) => neu(typ, von_x + i, y));
const kurz = (n: ReturnType<typeof netzAus>) => trassenStuecke(n).map((s) => ({ felder: s.felder, typ: s.typ, last_kw: s.last_kw }));

/** Altes Startdorf: 40er (10|10)…(10|14), 25er (11|14), Häuser mit Station an (9|13) und (12|14), Heizzentrale (11|10). */
const altesDorf = (): Spiel => {
  const s = new Spiel(altesStartdorf(T0), () => T0);
  s.ersteQuelleWaehlen('kessel');
  s.stand.geld_eur = 1_000_000;
  s.neuBerechnen();
  return s;
};
const bei = (s: Spiel, x: number, y: number): Objekt => s.stand.objekte.find((o) => o.x === x && o.y === y)!;
const leitungDazu = (s: Spiel, typ: TypId, x: number, y: number, extra: Partial<Objekt> = {}): Objekt => {
  const o: Objekt = { id: s.stand.naechste_id++, typ, x, y, stufe: 1, bau: null, kasse_eur: 0, ...extra };
  s.stand.objekte.push(o);
  return o;
};
const blattText = (u: EchteUmgebung): string => norm(u.dom.html.querySelectorAll('.blatt').filter((b) => b.isConnected).map((b) => b.textContent).join(' '));
/** Wert der Blattzeile „Last“ (z. B. „20 / 40 kW“) im gerade offenen Blatt. */
const lastZeile = (u: EchteUmgebung): string => {
  const zeilen = u.dom.html.querySelectorAll('.zeile').filter((z) => z.isConnected && norm(z.children[0]?.textContent ?? '') === 'Last');
  expect(zeilen, 'genau eine Blattzeile „Last“').toHaveLength(1);
  return norm(zeilen[0].children[1].textContent);
};

describe('NR25 moeglichKw: Katalogkapazität × Spreizungsfaktor, gerundet', () => {
  it('test_nr25_spreizung: Spreizungsfaktor 1,5 → 25er 23 kW (Math.round(22,5)), 40er 60 kW; Faktor 1 → 15 kW', () => {
    const n = netzAus(...strang('d25', 12, 13, 10));
    expect(moeglichKw({ ...n, spreizung_faktor: 1.5 }, 'd25')).toBe(23);
    expect(moeglichKw({ ...n, spreizung_faktor: 1.5 }, 'd40')).toBe(60);
    expect(moeglichKw({ ...n, spreizung_faktor: 1 }, 'd25')).toBe(15);
    expect(leitungsLeistung({ ...n, spreizung_faktor: 1.5 }, f(12, 10))).toEqual({ last_kw: 0, moeglich_kw: 23 });
  });
});

describe('NR25 leitungsLeistung: Last und mögliche Leistung je Leitungsfeld', () => {
  it('verbundenes Feld: Last aus der Netzrechnung, möglich aus dem Typ am Feld', () => {
    // 50er (12|10)–(14|10), 25er (15|10), Haus (16|10) am Ende: Last überall 10 kW
    const n = netzAus(...strang('d50', 12, 14, 10), neu('d25', 15, 10), neu('efh', 16, 10));
    expect(n.spreizung_faktor, 'Testaufbau: Faktor 1').toBe(1);
    expect(leitungsLeistung(n, f(12, 10))).toEqual({ last_kw: 10, moeglich_kw: 60 });
    expect(leitungsLeistung(n, f(15, 10))).toEqual({ last_kw: 10, moeglich_kw: 15 });
  });

  it('test_nr25_nicht_verbunden_null: unverbundene Leitung und Feld ohne Leitung → null; moeglichKw gilt trotzdem', () => {
    const n = netzAus(neu('d50', 12, 10), neu('d32', 16, 16));
    expect(leitungsLeistung(n, f(16, 16))).toBeNull();
    expect(leitungsLeistung(n, f(5, 5))).toBeNull();
    expect(leitungsLeistung(n, f(12, 10))).not.toBeNull();
    expect(moeglichKw(n, 'd32')).toBe(25);
  });
});

describe('NR25 trassenStuecke: Stücke mit gleicher Last und gleichem Typ', () => {
  it('Randfall: leeres Netz → keine Stücke', () => {
    expect(trassenStuecke(netzAus())).toEqual([]);
    expect(trassenStuecke(netzAus(neu('efh', 12, 10)))).toEqual([]);
  });

  it('test_nr25_stueck_grenzen: gerader 6-Felder-Strang ohne Anschluss = 1 Stück, Mitte = vorderes der beiden mittleren Felder', () => {
    const n = netzAus(...strang('d50', 12, 17, 10));
    expect(n.spreizung_faktor, 'Testaufbau: Faktor 1').toBe(1);
    expect(trassenStuecke(n)).toEqual([
      { felder: [f(12, 10), f(13, 10), f(14, 10), f(15, 10), f(16, 10), f(17, 10)], typ: 'd50', last_kw: 0, moeglich_kw: 60, mitte: f(14, 10) },
    ]);
  });

  it('test_nr25_stueck_grenzen: Hausanschluss beginnt ein neues Stück (Last ändert sich)', () => {
    // Haus (15|9) schließt an (15|10) an: davor 10 kW, dahinter 0 kW
    const n = netzAus(...strang('d50', 12, 17, 10), neu('efh', 15, 9));
    expect(kurz(n)).toEqual([
      { felder: [f(12, 10), f(13, 10), f(14, 10), f(15, 10)], typ: 'd50', last_kw: 10 },
      { felder: [f(16, 10), f(17, 10)], typ: 'd50', last_kw: 0 },
    ]);
  });

  it('test_nr25_stueck_grenzen: Typwechsel beginnt ein neues Stück, auch bei gleicher Last', () => {
    const n = netzAus(...strang('d50', 12, 13, 10), ...strang('d40', 14, 15, 10), neu('efh', 16, 10));
    expect(kurz(n)).toEqual([
      { felder: [f(12, 10), f(13, 10)], typ: 'd50', last_kw: 10 },
      { felder: [f(14, 10), f(15, 10)], typ: 'd40', last_kw: 10 },
    ]);
  });

  it('test_nr25_stueck_grenzen: Abzweig beginnt neue Stücke; Reihenfolge nach Tiefe, dann Feldnummer', () => {
    // T-Stück (13|10): Ast Ost (14|10) mit Haus (15|10), Ast Nord (13|9)–(13|8) mit Haus (13|7). Der Nordast hat Tiefe 3
    // wie der Ostast, aber die kleinere Feldnummer (229 < 254); beide stehen nach dem Stück ab der Heizzentrale (252, Tiefe 1).
    const n = netzAus(...strang('d50', 12, 14, 10), neu('d50', 13, 9), neu('d50', 13, 8), neu('efh', 15, 10), neu('efh', 13, 7));
    expect(kurz(n)).toEqual([
      { felder: [f(12, 10), f(13, 10)], typ: 'd50', last_kw: 20 },
      { felder: [f(13, 9), f(13, 8)], typ: 'd50', last_kw: 10 },
      { felder: [f(14, 10)], typ: 'd50', last_kw: 10 },
    ]);
  });

  it('test_nr25_stueck_grenzen: Abzweig teilt auch dann, wenn ein Ast dieselbe Last wie die Zuleitung trägt', () => {
    // T-Stück (13|10): Ast Ost (14|10) mit Haus (15|10) trägt 10 kW wie die Zuleitung, Stummel Nord (13|9) ohne Haus 0 kW
    const n = netzAus(...strang('d50', 12, 14, 10), neu('d50', 13, 9), neu('efh', 15, 10));
    expect(kurz(n)).toEqual([
      { felder: [f(12, 10), f(13, 10)], typ: 'd50', last_kw: 10 },
      { felder: [f(13, 9)], typ: 'd50', last_kw: 0 },
      { felder: [f(14, 10)], typ: 'd50', last_kw: 10 },
    ]);
  });

  it('test_nr25_stueck_grenzen: zwei Leitungen ab der Heizzentrale (Tiefe 1) sind zwei Stücke', () => {
    const n = netzAus(...strang('d50', 12, 13, 10), neu('d50', 9, 10), neu('d50', 8, 10));
    expect(kurz(n)).toEqual([
      { felder: [f(9, 10), f(8, 10)], typ: 'd50', last_kw: 0 },
      { felder: [f(12, 10), f(13, 10)], typ: 'd50', last_kw: 0 },
    ]);
  });

  it('test_nr25_stueck_last_konstant: Last im Stück überall gleich der Netzrechnung; mitte und moeglich_kw je Stück', () => {
    // 63er (12|10)–(18|10), Häuser an (14|10), (16|10) und am Ende (18|10): 30 → 20 → 10 kW
    const n = netzAus(...strang('d63', 12, 18, 10), neu('efh', 14, 9), neu('efh', 16, 11), neu('efh', 18, 9));
    expect(n.spreizung_faktor, 'Testaufbau: Faktor 1').toBe(1);
    const stuecke = trassenStuecke(n);
    expect(stuecke).toEqual([
      { felder: [f(12, 10), f(13, 10), f(14, 10)], typ: 'd63', last_kw: 30, moeglich_kw: 120, mitte: f(13, 10) },
      { felder: [f(15, 10), f(16, 10)], typ: 'd63', last_kw: 20, moeglich_kw: 120, mitte: f(15, 10) },
      { felder: [f(17, 10), f(18, 10)], typ: 'd63', last_kw: 10, moeglich_kw: 120, mitte: f(17, 10) },
    ]);
    for (const s of stuecke) for (const feld of s.felder) expect(n.last_kw.get(feld), `Feld ${feld}`).toBe(s.last_kw);
  });
});

describe('NR25 Leitungsblatt liest dieselbe Zahl wie der Kern', () => {
  it('test_nr25_leistung_gleich_blattwert: „Last x / y kW“ im Blatt = leitungsLeistung für drei Felder des Startnetzes', async () => {
    const s = altesDorf();
    expect(s.netz.spreizung_faktor, 'Testaufbau: Faktor 1').toBe(1);
    // Von Hand: zwei Häuser à 10 kW; (10|11) trägt beide, (10|14) und der 25er (11|14) nur das Haus (12|14).
    const erwartet: Array<[number, number, string]> = [[10, 11, '20 / 40 kW'], [10, 14, '10 / 40 kW'], [11, 14, '10 / 15 kW']];
    await echteSteuerung(s, (u) => {
      for (const [x, y, text] of erwartet) {
        u.st.kontext(bei(s, x, y).id);
        const l = leitungsLeistung(s.netz, f(x, y));
        expect(l, `(${x}|${y}) verbunden`).not.toBeNull();
        expect(lastZeile(u), `(${x}|${y})`).toBe(text);
        expect(lastZeile(u), `(${x}|${y}) aus dem Kern`).toBe(`${l!.last_kw} / ${l!.moeglich_kw} kW`);
      }
    });
  });

  it('test_nr25_blatt_geplant_wie_heute: geplante und unverbundene Leitung zeigen „0 / y kW“ mit Satz, kein Stück', async () => {
    const s = altesDorf();
    s.stand.abschnitt = { phase: 'offen', bau: null };
    // Stationen der Starthäuser auf Stufe 3: kälterer Rücklauf, Spreizungsfaktor deutlich über 1 (wie tests/anpassungen.test.ts A49)
    for (const o of s.stand.objekte) if (KATALOG[o.typ].kategorie === 'haus' && o.station) o.upgrade = 3;
    const geplant = leitungDazu(s, 'd63', 10, 15, { geplant: true });
    const lose = leitungDazu(s, 'd32', 14, 10);
    s.neuBerechnen();
    const faktor = s.netz.spreizung_faktor;
    expect(faktor, 'Testaufbau: Faktor über 1,5').toBeGreaterThan(1.5);
    const im_stueck = trassenStuecke(s.netz).flatMap((st) => st.felder);
    expect(im_stueck).not.toContain(f(10, 15));
    expect(im_stueck).not.toContain(f(14, 10));
    expect(leitungsLeistung(s.netz, f(10, 15))).toBeNull();
    expect(leitungsLeistung(s.netz, f(14, 10))).toBeNull();
    await echteSteuerung(s, (u) => {
      u.st.kontext(geplant.id);
      expect(lastZeile(u)).toBe(`0 / ${Math.round((KATALOG.d63.kapazitaet_kw as number) * faktor)} kW`);
      expect(blattText(u)).toContain('Geplante Leitung:');
      u.st.kontext(lose.id);
      expect(lastZeile(u)).toBe(`0 / ${Math.round((KATALOG.d32.kapazitaet_kw as number) * faktor)} kW`);
      expect(blattText(u)).toContain('Diese Leitung ist noch nicht mit der Heizzentrale verbunden.');
      expect(blattText(u)).not.toContain('Geplante Leitung:');
    });
  });
});
