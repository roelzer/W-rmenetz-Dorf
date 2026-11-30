import { describe, expect, it } from 'vitest';
import { LEITUNGEN, START_PREISSTUFE } from '../src/core/katalog';
import { belegungskarte, berechneNetz, randFelder } from '../src/core/netz';
import { KARTE_OBEN_Y } from '../src/core/feld';
import { kleinsteLeitung, zaehltFuerVorschau } from '../src/core/rohrvorschau';
import { bauVorschlag, type BauVorschlag } from '../src/core/bauvorschlag';
import type { Netz, Objekt } from '../src/core/typen';
import { dorf, neu, quelle } from './hilfen';

// NR29 (Bauplan docs/bauplaene/NR25-29-30.md, P2): Bauvorschlag für die nächste Leitung.
// Katalogwerte von Hand: d25 15 kW, d32 25 kW, d40 40 kW, d50 60 kW, d63 120 kW, d160 900 kW; EFH 15.000 kWh/a ÷ 1.500 h = 10 kW.
// Netze mit tests/hilfen.ts: Heizzentrale bei (10|10) belegt x 10–11, y 10–11. Feldnummer = y·24 + x.
const netzAus = (objekte: Objekt[]): Netz => berechneNetz(objekte, [quelle('kessel')], START_PREISSTUFE);
const f = (x: number, y: number): number => y * 24 + x;

describe('NR29 rohrvorschau: gemeinsame Regeln mit NR24', () => {
  it('kleinsteLeitung: kleinste Größe, die die Last × Spreizungsfaktor trägt; genau auf der Grenze reicht sie', () => {
    const netz = netzAus(dorf());
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 1 }, 15)).toBe('d25');
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 1 }, 15.5)).toBe('d32');
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 1 }, 0)).toBe('d25');
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 2 }, 30)).toBe('d25');
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 1 }, 900)).toBe('d160');
    expect(kleinsteLeitung({ ...netz, spreizung_faktor: 1 }, 900.5)).toBeNull();
  });

  it('zaehltFuerVorschau: Kunde und Haus ohne Station ja; gekündigt, im Neubau nein', () => {
    expect(zaehltFuerVorschau(neu('efh', 1, 1))).toBe(true);
    expect(zaehltFuerVorschau(neu('efh', 1, 1, { ohne_station: true }))).toBe(true);
    expect(zaehltFuerVorschau(neu('efh', 1, 1, { gekuendigt: true }))).toBe(false);
    expect(zaehltFuerVorschau(neu('efh', 1, 1, { ohne_station: true, gekuendigt: true }))).toBe(false);
    expect(zaehltFuerVorschau(neu('efh', 1, 1, { ohne_station: true, bau: { art: 'neu', start_ms: 0, ende_ms: 1 } }))).toBe(false);
  });
});

// ───────────── Kern: bauVorschlag mit eigener Kostenkarte ─────────────
// Kostenkarte wie die Eingabe aus spiel.ts: Index = Feldnummer − KARTE_OBEN_Y·24 (wie belegtId), belegte Felder unbegehbar.
// Grundpreis 10 € je Feld (KATALOG.d25.kosten_eur[0]), Knick 0,25 × 10 € = 2,5 €. Ohne Kunden im Netz und mit Kunden ohne
// Spreizungs-Upgrade ist der Spreizungsfaktor 1 (20 K bei Vorlauf 75 °C).
const OBEN = KARTE_OBEN_Y * 24;
function kostenKarte(objekte: Objekt[], feld: (k: number) => number = () => 10): Float64Array {
  const bel = belegungskarte(objekte);
  const kosten = new Float64Array(bel.length);
  for (let i = 0; i < bel.length; i++) kosten[i] = bel[i] ? Infinity : feld(i + OBEN);
  return kosten;
}
const keineBahn = (): boolean => false;
function vorschlagFuer(objekte: Objekt[], start: number, feld?: (k: number) => number): BauVorschlag | null {
  return bauVorschlag({ netz: netzAus(objekte), objekte, start, kosten: kostenKarte(objekte, feld), bahn: keineBahn });
}

describe('NR29 Kern: bauVorschlag', () => {
  it('ein Haus zwei Felder östlich: Weg (13|10), (14|10), 25er, 10 kW; Zuleitung reicht', () => {
    const efh = neu('efh', 15, 10);
    const v = vorschlagFuer(dorf(neu('d63', 12, 10), efh), f(12, 10));
    expect(v).toEqual({
      felder: [
        { feld: f(13, 10), typ: 'd25', last_kw: 10, bahn: false },
        { feld: f(14, 10), typ: 'd25', last_kw: 10, bahn: false },
      ],
      haeuser: [efh.id],
      zuleitung_reicht: true,
    });
  });

  it('Start nicht mit der Heizzentrale verbunden oder kein Haus erreichbar → null', () => {
    expect(vorschlagFuer(dorf(neu('d63', 20, 20), neu('efh', 22, 20)), f(20, 20))).toBeNull();
    expect(vorschlagFuer(dorf(neu('d63', 12, 10)), f(12, 10))).toBeNull();
  });

  it('Lückengrenze: Haus genau 8 Wegfelder weiter → enthalten', () => {
    const efh = neu('efh', 21, 10);
    const v = vorschlagFuer(dorf(neu('d63', 12, 10), efh), f(12, 10));
    expect(v?.haeuser).toEqual([efh.id]);
    expect(v?.felder.map((x) => x.feld)).toEqual([13, 14, 15, 16, 17, 18, 19, 20].map((x) => f(x, 10)));
  });

  it('Lückengrenze: Haus 9 Wegfelder weiter → nicht enthalten (kein Vorschlag)', () => {
    expect(vorschlagFuer(dorf(neu('d63', 12, 10), neu('efh', 22, 10)), f(12, 10))).toBeNull();
  });

  it('nah vor billig: Haus A über 10 Straßenfelder (je 10 €), Haus B über 6 Wiesenfelder (je 1.510 €) → nur B', () => {
    const a = neu('efh', 23, 10), b = neu('efh', 12, 17);
    const strasse = new Set([13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((x) => f(x, 10)));
    const v = vorschlagFuer(dorf(neu('d63', 12, 10), a, b), f(12, 10), (k) => (strasse.has(k) ? 10 : 1510));
    expect(v?.haeuser).toEqual([b.id]);
    expect(v?.felder.map((x) => x.feld)).toEqual([11, 12, 13, 14, 15, 16].map((y) => f(12, y)));
  });

  it('Knick kostet: L-Weg (1 Knick, 40 € + 2,5 €) schlägt den Zickzack (3 Knicke, 38 € + 7,5 €)', () => {
    const efh = neu('efh', 14, 13);
    const offen = new Map([[f(13, 10), 10], [f(14, 10), 10], [f(14, 11), 10], [f(14, 12), 10], [f(13, 11), 8]]);
    const v = vorschlagFuer(dorf(neu('d63', 12, 10), efh), f(12, 10), (k) => offen.get(k) ?? Infinity);
    expect(v?.felder.map((x) => x.feld)).toEqual([f(13, 10), f(14, 10), f(14, 11), f(14, 12)]);
  });

  it('Strang bis zum Ende: 5 Häuser im Abstand ≤ 3 → alle 5; Größe nimmt nur an Feldern mit Hausanschluss ab', () => {
    // Vier EFH oberhalb der Zeile 10, je 3 Felder auseinander, das fünfte unter dem Ende; nur Zeile 10 ist begehbar.
    const efhs = [14, 17, 20, 23].map((x) => neu('efh', x, 9));
    const letztes = neu('efh', 23, 11);
    const objekte = dorf(neu('d63', 12, 10), ...efhs, letztes);
    const v = vorschlagFuer(objekte, f(12, 10), (k) => (k >= f(0, 10) && k < f(0, 11) ? 10 : Infinity));
    expect(v?.haeuser).toEqual([...efhs, letztes].map((h) => h.id));
    const felder = v!.felder;
    expect(felder.map((x) => x.feld)).toEqual([13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map((x) => f(x, 10)));
    // 50 kW am ersten Feld (5 × 10 kW) → 50er (60 kW); am Ende zwei Häuser, 20 kW → 32er.
    expect(felder.map((x) => x.last_kw)).toEqual([50, 50, 40, 40, 40, 30, 30, 30, 20, 20, 20]);
    expect(felder.map((x) => x.typ)).toEqual(['d50', 'd50', 'd40', 'd40', 'd40', 'd40', 'd40', 'd40', 'd32', 'd32', 'd32']);
    const ziel = [...efhs, letztes];
    const anHaus = (feld: number): boolean => ziel.some((h) => randFelder(h).some(([x, y]) => f(x, y) === feld));
    for (let i = 0; i + 1 < felder.length; i++) {
      if (LEITUNGEN.indexOf(felder[i + 1].typ) < LEITUNGEN.indexOf(felder[i].typ)) expect(anHaus(felder[i].feld), `Feld ${felder[i].feld}`).toBe(true);
    }
  });

  it('zwei Häuser an einem Feld: beide erreicht, 20 kW am Endfeld → 32er', () => {
    const oben = neu('efh', 14, 9), unten = neu('efh', 14, 11);
    const v = vorschlagFuer(dorf(neu('d63', 12, 10), oben, unten), f(12, 10));
    expect(v?.haeuser).toEqual([oben.id, unten.id]);
    expect(v?.felder).toEqual([
      { feld: f(13, 10), typ: 'd32', last_kw: 20, bahn: false },
      { feld: f(14, 10), typ: 'd32', last_kw: 20, bahn: false },
    ]);
  });

  it('Haus neben einem Wegfeld und dem Endfeld hängt am Endfeld (Hausanschluss vor vorbeilaufender Leitung, A57)', () => {
    // Weg (13|10), (14|10), (15|10), (15|11) zum Ziel (15|12); das Haus (14|11) grenzt an (14|10) und an das Ende (15|11).
    const ziel = neu('efh', 15, 12), nachbar = neu('efh', 14, 11);
    const offen = new Set([f(13, 10), f(14, 10), f(15, 10), f(15, 11)]);
    const v = vorschlagFuer(dorf(neu('d63', 12, 10), ziel, nachbar), f(12, 10), (k) => (offen.has(k) ? 10 : Infinity));
    expect(v?.felder.map((x) => [x.feld, x.last_kw])).toEqual([[f(13, 10), 20], [f(14, 10), 20], [f(15, 10), 20], [f(15, 11), 20]]);
  });

  it('Großabnehmer, Haus im Neubau und gekündigtes Haus zählen nicht', () => {
    const objekte = dorf(neu('d63', 12, 10), neu('bad', 14, 10, { zustand: 'vertrag' }),
      neu('efh', 13, 8, { ohne_station: true, bau: { art: 'neu', start_ms: 0, ende_ms: 1 } }), neu('efh', 12, 12, { gekuendigt: true }));
    expect(vorschlagFuer(objekte, f(12, 10))).toBeNull();
  });

  it('Haus ohne freies Randfeld wird übersprungen, das nächste genommen', () => {
    const eingesperrt = neu('efh', 14, 10), offen = neu('efh', 12, 14);
    const rand = new Set(randFelder(eingesperrt).map(([x, y]) => f(x, y)));
    const v = vorschlagFuer(dorf(neu('d63', 12, 10), eingesperrt, offen), f(12, 10), (k) => (rand.has(k) ? Infinity : 10));
    expect(v?.haeuser).toEqual([offen.id]);
  });

  it('Zuleitung zu dünn: 25er an der Heizzentrale trägt schon ein EFH (10 von 15 kW frei 5) → Vorschlag bleibt, zuleitung_reicht false', () => {
    const kunde = neu('efh', 12, 9), efh = neu('efh', 16, 10);
    const objekte = dorf(neu('d25', 12, 10), neu('d63', 13, 10), kunde, efh);
    const v = vorschlagFuer(objekte, f(13, 10));
    expect(v?.haeuser).toEqual([efh.id]);
    expect(v?.zuleitung_reicht).toBe(false);
    expect(v?.felder.map((x) => x.feld)).toEqual([f(14, 10), f(15, 10)]);
  });

  it('Zuleitung genau auf der Grenze: 15 − 7,5 kW frei, neues Haus 7,5 kW (Hauspuffer: 15.000 ÷ 2.000 h) → reicht', () => {
    const kunde = neu('efh', 12, 9, { hauspuffer: true }), efh = neu('efh', 16, 10, { hauspuffer: true });
    const v = vorschlagFuer(dorf(neu('d25', 12, 10), neu('d63', 13, 10), kunde, efh), f(13, 10));
    expect(v?.felder[0].last_kw).toBe(7.5);
    expect(v?.zuleitung_reicht).toBe(true);
  });

  it('Bahnfelder kommen aus der Eingabe', () => {
    const objekte = dorf(neu('d63', 12, 10), neu('efh', 15, 10));
    const v = bauVorschlag({ netz: netzAus(objekte), objekte, start: f(12, 10), kosten: kostenKarte(objekte), bahn: (k) => k === f(14, 10) });
    expect(v?.felder.map((x) => x.bahn)).toEqual([false, true]);
  });
});
