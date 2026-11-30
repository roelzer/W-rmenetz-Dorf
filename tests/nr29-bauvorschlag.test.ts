import { describe, expect, it } from 'vitest';
import { KATALOG, LEITUNGEN, START_PREISSTUFE, istLeitung, type TypId } from '../src/core/katalog';
import { belegungskarte, berechneNetz, randFelder } from '../src/core/netz';
import { KARTE_OBEN_Y, feldVon } from '../src/core/feld';
import { Spiel } from '../src/core/spiel';
import { serialisieren } from '../src/core/speichern';
import { neuerSpielstand } from '../src/core/start';
import { BAHN_ZEILEN_Y, nordviertelAnlegen } from '../src/core/nordviertel';
import { neubaugebietAnlegen } from '../src/core/neubaugebiet';
import { kleinsteLeitung, zaehltFuerVorschau } from '../src/core/rohrvorschau';
import { bauVorschlag, type BauVorschlag } from '../src/core/bauvorschlag';
import type { Netz, Objekt, Spielstand } from '../src/core/typen';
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
/** Leitungsgrenze, die in den Kern-Tests nie greift (Stufe 6 erlaubt 360 Leitungen, katalog.ts). */
const OHNE_GRENZE = 360;
function vorschlagFuer(objekte: Objekt[], start: number, feld?: (k: number) => number, freie_leitungsfelder = OHNE_GRENZE): BauVorschlag | null {
  return bauVorschlag({ netz: netzAus(objekte), objekte, start, kosten: kostenKarte(objekte, feld), bahn: keineBahn, freie_leitungsfelder });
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
      gekuerzt: false,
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

  it('Zuleitung mit Spreizungsfaktor 2: 25er trägt 30 kW, 10 belegt, 20 frei ≥ 10 kW → reicht', () => {
    const kunde = neu('efh', 12, 9), efh = neu('efh', 16, 10);
    const objekte = dorf(neu('d25', 12, 10), neu('d63', 13, 10), kunde, efh);
    const netz = { ...netzAus(objekte), spreizung_faktor: 2 };
    const v = bauVorschlag({ netz, objekte, start: f(13, 10), kosten: kostenKarte(objekte), bahn: keineBahn, freie_leitungsfelder: OHNE_GRENZE });
    expect(v?.zuleitung_reicht).toBe(true);
  });

  // Aufbau für die beiden folgenden Tests: 32er (25 kW) an der Heizzentrale (12|10), Kunde H (13|11), offenes Haus O (15|11);
  // (15|10) ist gesperrt, also führt der Weg über (14|11), das an H und an O grenzt.
  const ohneOst = (k: number): number => (k === f(15, 10) ? Infinity : 10);

  it('Zuleitung zählt ein wechselndes Haus nicht doppelt: H hängt heute an (13|10) und wechselt an das neue Ende (14|11) → 20 von 25 kW, reicht', () => {
    // Heute: H (10 kW) an der vorbeilaufenden Leitung (13|10); auf dem 32er liegen 10 kW, frei 15 kW. Der Vorschlag bringt
    // 20 kW (H + O), aber H nimmt seine 10 kW von (13|10) mit: nach dem Bau fließen 20 kW durch den 32er.
    const h = neu('efh', 13, 11), o = neu('efh', 15, 11);
    const objekte = dorf(neu('d32', 12, 10), neu('d63', 13, 10), neu('d63', 14, 10), h, o);
    expect(netzAus(objekte).anschluss.get(h.id)?.feld).toBe(f(13, 10));
    const v = vorschlagFuer(objekte, f(14, 10), ohneOst);
    expect(v).toEqual({ felder: [{ feld: f(14, 11), typ: 'd32', last_kw: 20, bahn: false }], haeuser: [o.id], zuleitung_reicht: true, gekuerzt: false });
    // Gegenprobe mit der Netzrechnung nach dem Bau: 20 kW auf dem 32er, Kapazität ok.
    const danach = netzAus([...objekte, neu('d32', 14, 11)]);
    expect(danach.last_kw.get(f(12, 10))).toBe(20);
    expect(danach.kapazitaet_ok.get(f(12, 10))).toBe(true);
  });

  it('Zuleitung: ein wechselndes Haus ohne Station steckt heute nicht in der Netzlast und wird nicht abgezogen → reicht nicht', () => {
    // Wie oben, aber H hat noch keine Station (zählt für den Vorschlag, nicht in netz.last_kw) und Kunde K (12|9) hängt mit
    // 10 kW an (12|10): frei 25 − 10 = 15 < 20. Wer H abzöge, käme auf 25 − 0 = 25 ≥ 20.
    const h = neu('efh', 13, 11, { ohne_station: true }), o = neu('efh', 15, 11);
    const objekte = dorf(neu('d32', 12, 10), neu('d63', 13, 10), neu('d63', 14, 10), neu('efh', 12, 9), h, o);
    const netz = netzAus(objekte);
    expect([netz.anschluss.get(h.id)?.feld, netz.last_kw.get(f(12, 10))]).toEqual([f(13, 10), 10]);
    const v = vorschlagFuer(objekte, f(14, 10), ohneOst);
    expect(v?.felder).toEqual([{ feld: f(14, 11), typ: 'd32', last_kw: 20, bahn: false }]);
    expect(v?.zuleitung_reicht).toBe(false);
  });

  it('Zuleitung: ein wechselndes Haus wird nur auf seinem alten Weg abgezogen, nicht auf dem Strang des Starts → 25er reicht nicht', () => {
    // Abgang A: 63er (12|10), 25er (13|10), 25er (14|10) = Start, ohne Last. Abgang B: 25er (12|11), (12|12), (12|13); H (13|12)
    // hängt heute an der vorbeilaufenden (12|12) und wechselt an das neue Ende (14|12). Auf dem 25er (14|10) lägen nach dem Bau
    // H + O = 20 kW > 15 kW. Wer H überall abzöge, käme auf 15 − 0 + 10 = 25 ≥ 20 und meldete fälschlich „reicht“.
    const h = neu('efh', 13, 12), o = neu('efh', 15, 12);
    const objekte = dorf(neu('d63', 12, 10), neu('d25', 13, 10), neu('d25', 14, 10), neu('d25', 12, 11), neu('d25', 12, 12), neu('d25', 12, 13), h, o);
    expect(netzAus(objekte).anschluss.get(h.id)?.feld).toBe(f(12, 12));
    const v = vorschlagFuer(objekte, f(14, 10));
    expect(v?.haeuser).toEqual([o.id]);
    expect(v?.felder.map((x) => [x.feld, x.last_kw])).toEqual([[f(14, 11), 20], [f(14, 12), 20]]);
    expect(v?.zuleitung_reicht).toBe(false);
  });

  it('Start verliert sein Leitungsende: H hängt heute am Ende (13|10) und wechselt an das neue Ende (14|11) → 32er mit 20 kW', () => {
    const h = neu('efh', 13, 11), o = neu('efh', 15, 11);
    const objekte = dorf(neu('d32', 12, 10), neu('d63', 13, 10), h, o);
    expect(netzAus(objekte).anschluss.get(h.id)?.feld).toBe(f(13, 10));
    const v = vorschlagFuer(objekte, f(13, 10), ohneOst);
    expect(v?.felder).toEqual([
      { feld: f(14, 10), typ: 'd32', last_kw: 20, bahn: false },
      { feld: f(14, 11), typ: 'd32', last_kw: 20, bahn: false },
    ]);
    // Orakel Netzrechnung (wie NR24): nach dem Bau hängt H am neuen Ende, auf (14|10) liegen 20 kW.
    const danach = netzAus([...objekte, neu('d32', 14, 10), neu('d32', 14, 11)]);
    expect(danach.anschluss.get(h.id)?.feld).toBe(f(14, 11));
    expect(danach.last_kw.get(f(14, 10))).toBe(20);
    expect(kleinsteLeitung(danach, 20)).toBe('d32');
  });

  it('Abbruch, wenn die größte Leitung die Last nicht mehr trägt: Spreizungsfaktor 0,05 → 160er trägt 45 kW; das vierte Teilstück brächte 50 kW', () => {
    // Aufbau wie „Strang bis zum Ende“: das vierte Teilstück endet an (23|10) und erreicht dort zwei Häuser (30 + 20 = 50 kW).
    // Größen bei Faktor 0,05: 90er 13,5 kW, 110er 20 kW, 140er 35 kW.
    const efhs = [14, 17, 20, 23].map((x) => neu('efh', x, 9));
    const objekte = dorf(neu('d63', 12, 10), ...efhs, neu('efh', 23, 11));
    const netz = { ...netzAus(objekte), spreizung_faktor: 0.05 };
    const kosten = kostenKarte(objekte, (k) => (k >= f(0, 10) && k < f(0, 11) ? 10 : Infinity));
    const v = bauVorschlag({ netz, objekte, start: f(12, 10), kosten, bahn: keineBahn, freie_leitungsfelder: OHNE_GRENZE });
    expect(v?.haeuser).toEqual(efhs.slice(0, 3).map((h) => h.id));
    expect(v?.felder.map((x) => [x.feld, x.last_kw, x.typ])).toEqual([
      [f(13, 10), 30, 'd140'], [f(14, 10), 30, 'd140'], [f(15, 10), 20, 'd110'], [f(16, 10), 20, 'd110'],
      [f(17, 10), 20, 'd110'], [f(18, 10), 10, 'd90'], [f(19, 10), 10, 'd90'], [f(20, 10), 10, 'd90'],
    ]);
  });

  it('Gleichstand: zwei Häuser gleich teuer (je 1 Feld, 10 €) → das an der kleineren Feldnummer zuerst; das zweite läge neben dem Start (Ring) und fehlt', () => {
    const nord = neu('efh', 12, 8), sued = neu('efh', 12, 12);
    const offen = new Set([f(12, 9), f(12, 11)]);
    const v = vorschlagFuer(dorf(neu('d63', 12, 10), nord, sued), f(12, 10), (k) => (offen.has(k) ? 10 : Infinity));
    expect(v?.felder.map((x) => x.feld)).toEqual([f(12, 9)]);
    expect(v?.haeuser).toEqual([nord.id]);
  });

  it('Ring: das nächste Teilstück darf nicht neben das Startfeld zurückführen', () => {
    // Erstes Teilstück (13|10) zum Haus (14|10). Das zweite Haus (12|12) wäre nur über (13|11), (12|11) erreichbar;
    // (12|11) grenzt an den Start (12|10) → Ring (12|10)–(13|10)–(13|11)–(12|11).
    const erstes = neu('efh', 14, 10), zweites = neu('efh', 12, 12);
    const offen = new Set([f(13, 10), f(13, 11), f(12, 11)]);
    const v = vorschlagFuer(dorf(neu('d63', 12, 10), erstes, zweites), f(12, 10), (k) => (offen.has(k) ? 10 : Infinity));
    expect(v?.haeuser).toEqual([erstes.id]);
    expect(v?.felder.map((x) => x.feld)).toEqual([f(13, 10)]);
  });

  it('Knick zählt über das Teilstück hinaus: nach Ankunft nach Osten geht es erst geradeaus weiter (1 Knick statt 2)', () => {
    // Teilstück 1: (13|10), (14|10) nach Osten zum Haus (14|11). Teilstück 2 zum Randfeld (15|9) des Hauses (15|8):
    // über (15|10) = 20 € + 1 Knick = 22,5 €; über (14|9) = 20 € + 2 Knicke (Ost→Nord→Ost) = 25 €.
    const erstes = neu('efh', 14, 11), zweites = neu('efh', 15, 8);
    const offen = new Set([f(13, 10), f(14, 10), f(15, 10), f(15, 9), f(14, 9)]);
    const v = vorschlagFuer(dorf(neu('d63', 12, 10), erstes, zweites), f(12, 10), (k) => (offen.has(k) ? 10 : Infinity));
    expect(v?.haeuser).toEqual([erstes.id, zweites.id]);
    expect(v?.felder.map((x) => x.feld)).toEqual([f(13, 10), f(14, 10), f(15, 10), f(15, 9)]);
  });

  describe('Leitungsgrenze: nicht mehr Felder als noch Leitungen erlaubt sind', () => {
    // Haus (17|10): Weg (13|10)…(16|10), 4 Felder, 10 kW.
    const einHaus = (): { objekte: Objekt[]; efh: Objekt } => { const efh = neu('efh', 17, 10); return { objekte: dorf(neu('d63', 12, 10), efh), efh }; };

    it('genau so viele freie wie Wegfelder (4) → ganzer Weg, nicht gekürzt', () => {
      const { objekte, efh } = einHaus();
      const v = vorschlagFuer(objekte, f(12, 10), undefined, 4);
      expect(v?.felder.map((x) => [x.feld, x.last_kw])).toEqual([13, 14, 15, 16].map((x) => [f(x, 10), 10]));
      expect([v?.haeuser, v?.gekuerzt]).toEqual([[efh.id], false]);
    });

    it('3 freie → die ersten 3 Felder, das Haus ist nicht erreicht (0 kW, 25er), gekürzt', () => {
      const v = vorschlagFuer(einHaus().objekte, f(12, 10), undefined, 3);
      expect(v).toEqual({
        felder: [13, 14, 15].map((x) => ({ feld: f(x, 10), typ: 'd25', last_kw: 0, bahn: false })),
        haeuser: [], zuleitung_reicht: true, gekuerzt: true,
      });
    });

    it('0 freie (oder weniger) → kein Vorschlag', () => {
      expect(vorschlagFuer(einHaus().objekte, f(12, 10), undefined, 0)).toBeNull();
      expect(vorschlagFuer(einHaus().objekte, f(12, 10), undefined, -2)).toBeNull();
    });

    it('Kette über zwei Teilstücke, 4 freie: erstes Haus ganz, zweites Teilstück nach 2 Feldern gekürzt; Last nur vom ersten Haus', () => {
      // Aufbau wie „Strang bis zum Ende“: Teilstück 1 (13|10), (14|10) zum Haus (14|9); Teilstück 2 bis (17|10) zum Haus (17|9).
      const efhs = [14, 17].map((x) => neu('efh', x, 9));
      const objekte = dorf(neu('d63', 12, 10), ...efhs);
      const v = vorschlagFuer(objekte, f(12, 10), (k) => (k >= f(0, 10) && k < f(0, 11) ? 10 : Infinity), 4);
      expect(v?.felder.map((x) => [x.feld, x.last_kw, x.typ])).toEqual([
        [f(13, 10), 10, 'd25'], [f(14, 10), 10, 'd25'], [f(15, 10), 0, 'd25'], [f(16, 10), 0, 'd25'],
      ]);
      expect([v?.haeuser, v?.gekuerzt]).toEqual([[efhs[0].id], true]);
    });

    it('Kette endet genau an der Grenze (2 freie, erstes Teilstück 2 Felder): weiteres Haus erreichbar → gekürzt', () => {
      const efhs = [14, 17].map((x) => neu('efh', x, 9));
      const v = vorschlagFuer(dorf(neu('d63', 12, 10), ...efhs), f(12, 10), (k) => (k >= f(0, 10) && k < f(0, 11) ? 10 : Infinity), 2);
      expect(v?.felder.map((x) => x.feld)).toEqual([f(13, 10), f(14, 10)]);
      expect([v?.haeuser, v?.gekuerzt]).toEqual([[efhs[0].id], true]);
    });
  });

  it('Bahnfelder kommen aus der Eingabe', () => {
    const objekte = dorf(neu('d63', 12, 10), neu('efh', 15, 10));
    const v = bauVorschlag({ netz: netzAus(objekte), objekte, start: f(12, 10), kosten: kostenKarte(objekte), bahn: (k) => k === f(14, 10), freie_leitungsfelder: OHNE_GRENZE });
    expect(v?.felder.map((x) => x.bahn)).toEqual([false, true]);
  });
});

// ───────────── Spiel: Zugang, Kostenkarte, Nachzeichnen ─────────────
// Startkarte (orte.ts): Heizzentrale (11|10) 2×2 bis Stufe 2, Rand (10|10), (10|11), (13|10), (13|11), (11|9), (12|9), (11|12), (12|12).
// Ausbaureserve bei Stufe 1–2: 3×3 ab (11|9) (erste Fläche ohne Straße/Fluss). Straßen: Spalte x = 10, Zeilen 6 und 17;
// Fluss x = 19/20, Brücken in den Zeilen 6, 11, 17. Bahn y = −3/−2, Querung nur x = 10.
const T0 = 1_000_000_000_000;
type VorschlagSpiel = NonNullable<ReturnType<Spiel['bauVorschlag']>>;

/** Startdorf mit offenem Bauabschnitt, ohne Leitungen und Stationen; `nurHz`: alle übrigen Objekte entfernt. */
function spielMit(stufe: number, nurHz: boolean, vorher?: (st: Spielstand) => void): Spiel {
  const st = neuerSpielstand(T0);
  st.objekte = st.objekte.filter((o) => (nurHz ? o.typ === 'hz' : !istLeitung(o.typ)));
  for (const o of st.objekte) if (o.station) { delete o.station; o.ohne_station = true; }
  st.objekte.find((o) => o.typ === 'hz')!.stufe = stufe;
  st.geld_eur = 1_000_000;
  st.abschnitt = { phase: 'offen', bau: null };
  vorher?.(st);
  const s = new Spiel(st, () => T0);
  if (!s.stand.quelle_gewaehlt) s.ersteQuelleWaehlen('kessel');
  s.neuBerechnen();
  return s;
}
function hausDazu(s: Spiel, x: number, y: number, typ: TypId = 'efh'): Objekt {
  const o: Objekt = { id: s.stand.naechste_id++, typ, x, y, stufe: 1, bau: null, kasse_eur: 0, ohne_station: true };
  s.stand.objekte.push(o);
  s.neuBerechnen();
  return o;
}
function zeichne(s: Spiel, typ: TypId, weg: ReadonlyArray<[number, number]>): void {
  for (const [x, y] of weg) expect(s.platzieren(typ, x, y), `platzieren ${typ} (${x}|${y})`).toEqual({ ok: true });
}
const leitungBei = (s: Spiel, x: number, y: number): Objekt => s.stand.objekte.find((o) => istLeitung(o.typ) && o.x === x && o.y === y)!;
const xy = (v: VorschlagSpiel): Array<[number, number]> => v.felder.map((x) => feldVon(x.feld));

/** Legt jedes Vorschlagsfeld mit dem Finger-Weg (platzieren; am ersten Feld den Übergang zum Start wie beim Ziehen) und prüft
 *  danach jedes Feld gegen die NR24-Vorschau (unabhängiges Orakel) und die erreichten Häuser. */
function nachzeichnenUndPruefen(s: Spiel, v: VorschlagSpiel, start: [number, number]): void {
  let vorher = leitungBei(s, ...start);
  for (const f of v.felder) {
    const [x, y] = feldVon(f.feld);
    expect(s.platzieren(f.typ, x, y), `platzieren ${f.typ} (${x}|${y})`).toEqual({ ok: true });
    const neu = leitungBei(s, x, y);
    const v2 = s.trasseBeimZeichnenVerbinden(vorher, neu);
    expect(v2 === null || v2.ok, `Übergang (${x}|${y})`).toBe(true);
    vorher = neu;
  }
  for (const f of v.felder) expect(s.rohrVorschau(...feldVon(f.feld))?.noetig, `NR24 an ${feldVon(f.feld)}`).toBe(f.typ);
  const erreicht = new Set(s.erreichteHaeuser());
  for (const id of v.haeuser) expect(erreicht.has(id), `Haus ${id} erreicht`).toBe(true);
}

describe('NR29 Spiel: bauVorschlag', () => {
  it('test_nr29_vorschlag_ist_zeichenbar + test_nr29_groessen_wie_nr24 + test_nr29_nicht_ueberdimensioniert: Startdorf, Heizzentrale Stufe 5 (3×3), 63er an ihrem Ostrand, viermal weiter (dichtes Netz)', () => {
    const s = spielMit(5, false);
    zeichne(s, 'd63', [[14, 11]]);
    // Runde 1 ab der Heizzentrale; danach Abzweige ab dem ersten schon gezeichneten Feld, an dem es noch einen Vorschlag gibt.
    const gezeichnet: Array<[number, number]> = [[14, 11]];
    let runden = 0;
    for (; runden < 4; runden++) {
      const start = gezeichnet.find(([x, y]) => s.bauVorschlag(x, y) !== null);
      if (!start) break;
      const v = s.bauVorschlag(...start)!;
      expect(v.frei_ab_stufe.size, 'alle Größen frei ab Stufe 5').toBe(0);
      for (const f of v.felder) {
        const kleiner = LEITUNGEN[LEITUNGEN.indexOf(f.typ) - 1];
        if (kleiner) expect((KATALOG[kleiner].kapazitaet_kw as number) * s.netz.spreizung_faktor < f.last_kw, `${kleiner} trägt ${f.last_kw} kW nicht`).toBe(true);
      }
      nachzeichnenUndPruefen(s, v, start);
      gezeichnet.push(...xy(v));
    }
    expect(runden, 'mindestens zwei Runden nachgezeichnet').toBeGreaterThanOrEqual(2);
  });

  it('test_nr29_baut_nichts: Spielstand vor und nach 20 Aufrufen gleich', () => {
    const s = spielMit(2, false);
    zeichne(s, 'd63', [[12, 12]]);
    const vorher = serialisieren(s.stand);
    for (let i = 0; i < 20; i++) s.bauVorschlag(i % 2 ? 12 : null, i % 2 ? 12 : null);
    expect(s.bauVorschlag(12, 12)).not.toBeNull();
    expect(serialisieren(s.stand)).toBe(vorher);
  });

  it('test_nr29_tutorial_aus und test_nr29_kein_abschnitt_null', () => {
    const s = spielMit(2, false);
    zeichne(s, 'd63', [[12, 12]]);
    expect(s.bauVorschlag(12, 12)).not.toBeNull();
    s.stand.tutorial = { kapitel: 1 };
    expect(s.bauVorschlag(12, 12)).toBeNull();
    delete s.stand.tutorial;
    s.stand.abschnitt = { phase: 'bestellen', bau: null };
    expect(s.bauVorschlag(12, 12)).toBeNull();
    s.stand.abschnitt = undefined;
    expect(s.bauVorschlag(12, 12)).toBeNull();
  });

  it('test_nr29_cache_gleiches_objekt: gleicher Schlüssel → dasselbe Objekt; anderer Start oder neue Leitung → neu', () => {
    const s = spielMit(1, true);
    hausDazu(s, 12, 17);
    zeichne(s, 'd25', [[12, 12], [12, 13]]);
    const a = s.bauVorschlag(12, 13);
    expect(a).not.toBeNull();
    expect(s.bauVorschlag(12, 13)).toBe(a);
    expect(s.bauVorschlag(12, 12)).not.toBe(a);
    zeichne(s, 'd25', [[12, 14]]);
    expect(s.bauVorschlag(12, 13)).not.toBe(a);
  });

  it('Start: Feld ohne verbundene Leitung → höchste geplante ID; test_nr29_start_nach_zurueck', () => {
    const s = spielMit(1, true);
    hausDazu(s, 12, 16);
    zeichne(s, 'd25', [[12, 12], [12, 13]]);
    expect(s.bauVorschlag(5, 20)?.felder[0].feld).toBe(f(12, 14));
    expect(s.bauVorschlag(null, null)?.felder[0].feld).toBe(f(12, 14));
    expect(s.letzteLeitungZurueck().ok).toBe(true);
    expect(s.bauVorschlag(null, null)?.felder[0].feld).toBe(f(12, 13));
  });

  it('Start = gebaute Leitung: Vorschlag ab dort, erstes Feld über den Übergang verbunden', () => {
    const s = spielMit(1, true);
    s.stand.objekte.push({ id: s.stand.naechste_id++, typ: 'd25', x: 12, y: 12, stufe: 1, bau: null, kasse_eur: 0 });
    s.neuBerechnen();
    hausDazu(s, 12, 15);
    const v = s.bauVorschlag(12, 12)!;
    expect(xy(v)).toEqual([[12, 13], [12, 14]]);
    nachzeichnenUndPruefen(s, v, [12, 12]);
  });

  it('test_nr29_strasse_vor_gestattung: 6 Straßenfelder (6 × 10 €) statt 4 Wiesenfelder (4 × 10 € + 4 × 1.500 €)', () => {
    const s = spielMit(1, true);
    const h = hausDazu(s, 12, 16);
    zeichne(s, 'd25', [[10, 11], [10, 12], [10, 13]]);
    const v = s.bauVorschlag(10, 13)!;
    expect(v.haeuser).toEqual([h.id]);
    expect(xy(v)).toEqual([[10, 14], [10, 15], [10, 16], [10, 17], [11, 17], [12, 17]]);
  });

  it('test_nr29_ausbaureserve_gemieden: kein Vorschlagsfeld in der Reserve (11…13 | 9…11)', () => {
    const s = spielMit(1, true);
    // Stein (14|8) sperrt den Weg außen herum; der kürzeste Weg zum Haus (13|7) liefe über das Reservefeld (13|9).
    s.stand.objekte.push({ id: s.stand.naechste_id++, typ: 'stein', x: 14, y: 8, stufe: 1, bau: null, kasse_eur: 0 });
    const h = hausDazu(s, 13, 7);
    zeichne(s, 'd25', [[12, 12], [13, 12], [14, 12], [14, 11], [14, 10], [14, 9]]);
    const v = s.bauVorschlag(14, 9)!;
    expect(v.haeuser).toEqual([h.id]);
    expect(xy(v).filter(([x, y]) => x >= 11 && x <= 13 && y >= 9 && y <= 11)).toEqual([]);
  });

  it('Felder an der Heizzentrale bleiben frei (zweiter Abgang wäre ein Ring)', () => {
    const s = spielMit(1, true);
    const h = hausDazu(s, 11, 7);
    zeichne(s, 'd25', [[10, 11]]);
    const v = s.bauVorschlag(10, 11)!;
    expect(v.haeuser).toEqual([h.id]);
    const rand = [[10, 10], [10, 11], [13, 10], [13, 11], [11, 9], [12, 9], [11, 12], [12, 12]].map(([x, y]) => f(x, y));
    expect(v.felder.filter((x) => rand.includes(x.feld))).toEqual([]);
  });

  it('test_nr29_fluss_ohne_spuelbohrung: ohne Freischaltung kein Weg durch den Fluss, ab Stufe 2 schon', () => {
    const strang: Array<[number, number]> = [[12, 12], [13, 12], [14, 12], [15, 12], [16, 12], [17, 12], [18, 12], [18, 13], [18, 14]];
    const ohne = spielMit(1, true);
    hausDazu(ohne, 22, 14);
    zeichne(ohne, 'd25', strang);
    expect(ohne.bauVorschlag(18, 14)).toBeNull();
    const mit = spielMit(2, true);
    const h = hausDazu(mit, 22, 14);
    zeichne(mit, 'd25', strang);
    const v = mit.bauVorschlag(18, 14)!;
    expect(v.haeuser).toEqual([h.id]);
    expect(xy(v)).toEqual([[19, 14], [20, 14], [21, 14]]);
  });

  it('test_nr29_bahn_nur_querungsspalte: Gleise nur bei x = 10, dort bahn = true', () => {
    const s = spielMit(6, true);
    s.stand.nordviertel = true;
    const h = hausDazu(s, 12, -5);
    zeichne(s, 'd25', [9, 8, 7, 6, 5, 4, 3, 2, 1, 0, -1].map((y) => [12, y] as [number, number]));
    const v = s.bauVorschlag(12, -1)!;
    expect(v.haeuser).toEqual([h.id]);
    const gleise = v.felder.filter((x) => BAHN_ZEILEN_Y.includes(feldVon(x.feld)[1]));
    expect(gleise.map((x) => feldVon(x.feld))).toEqual([[10, -2], [10, -3]]);
    expect(gleise.every((x) => x.bahn)).toBe(true);
    expect(v.felder.filter((x) => x.bahn).length).toBe(2);
  });

  it('Sackgasse (Prüf-Schwerpunkt 1): Haus nur über Felder neben einer anderen geplanten Leitung erreichbar → fehlt, kein Ring', () => {
    const s = spielMit(1, true);
    // Leitung A senkrecht x = 12 von (12|12) bis (12|18); Leitung B auf der Hauptstraße x = 10 von (10|11) bis (10|13) = Start.
    zeichne(s, 'd25', [12, 13, 14, 15, 16, 17, 18].map((y) => [12, y] as [number, number]));
    zeichne(s, 'd25', [[10, 11], [10, 12], [10, 13]]);
    const erstes = hausDazu(s, 9, 16);
    // Das letzte Haus (11|19): Randfelder (12|19) und (11|18) grenzen an A, (10|19) und (11|20) sind mit Steinen belegt.
    for (const [x, y] of [[10, 19], [11, 20]]) s.stand.objekte.push({ id: s.stand.naechste_id++, typ: 'stein', x, y, stufe: 1, bau: null, kasse_eur: 0 });
    hausDazu(s, 11, 19);
    const v = s.bauVorschlag(10, 13)!;
    expect(v.haeuser).toEqual([erstes.id]);
    expect(xy(v)).toEqual([[10, 14], [10, 15], [10, 16]]);
  });

  it('Start-Rückfall nimmt nur geplante Leitungen: gebaute Leitung mit höherer ID zählt nicht', () => {
    const s = spielMit(1, true);
    zeichne(s, 'd25', [[12, 12]]);
    s.stand.objekte.push({ id: s.stand.naechste_id++, typ: 'd25', x: 13, y: 11, stufe: 1, bau: null, kasse_eur: 0 });
    s.neuBerechnen();
    hausDazu(s, 12, 15);
    expect(xy(s.bauVorschlag(null, null)!)).toEqual([[12, 13], [12, 14]]);
  });

  it('frei_ab_stufe: zwei Bäckereien (je 30.000 kWh ÷ 1.500 h = 20 kW) und ein EFH (10 kW) brauchen einen 50er, frei erst ab Stufe 2', () => {
    const s = spielMit(1, true);
    zeichne(s, 'd25', [[12, 12], [13, 12], [14, 12], [14, 13]]);
    // Alle drei grenzen an (14|15); geradeaus (14|14), (14|15) für 2 × 1.510 € ist billiger als jeder Weg mit Knick,
    // (13|13) grenzt an die geplante Leitung (13|12), und die Straßen x = 10 und x = 17 liegen zu weit weg.
    hausDazu(s, 13, 15, 'baeck'); hausDazu(s, 15, 15, 'baeck'); hausDazu(s, 14, 16);
    const v = s.bauVorschlag(14, 13)!;
    expect(v.felder.map((x) => [feldVon(x.feld), x.typ, x.last_kw])).toEqual([[[14, 14], 'd50', 50], [[14, 15], 'd50', 50]]);
    expect(v.frei_ab_stufe).toEqual(new Map([['d50', 2]]));
  });

  /** Legt gebaute 25er ab (0|23) zeilenweise nach oben ab, bis das Spiel `ziel` Leitungen hat (Stückzahl für die Leitungsgrenze). */
  function leitungenAuffuellen(s: Spiel, ziel: number): void {
    for (let i = 0; s.leitungsanzahl() < ziel; i++) {
      s.stand.objekte.push({ id: s.stand.naechste_id++, typ: 'd25', x: i % 24, y: 23 - Math.floor(i / 24), stufe: 1, bau: null, kasse_eur: 0 });
    }
    s.neuBerechnen();
  }

  it('Leitungsgrenze (Stufe 1: 60 Leitungen, katalog.ts): bei 59 Leitungen zeigt der Vorschlag nur noch 1 Feld, und genau das lässt sich legen', () => {
    const s = spielMit(1, true);
    hausDazu(s, 12, 16);
    zeichne(s, 'd25', [[12, 12], [12, 13]]);
    expect(xy(s.bauVorschlag(12, 13)!)).toEqual([[12, 14], [12, 15]]);
    leitungenAuffuellen(s, 59);
    const v = s.bauVorschlag(12, 13)!;
    expect(xy(v)).toEqual([[12, 14]]);
    expect([v.haeuser, v.gekuerzt]).toEqual([[], true]);
    // Orakel platzieren: das eine Feld geht, das nächste scheitert an der Leitungsgrenze.
    expect(s.platzieren('d25', 12, 14)).toEqual({ ok: true });
    expect(s.platzieren('d25', 12, 15).ok).toBe(false);
  });

  it('Zwischenspeicher merkt eine höhere Leitungsgrenze nach dem Ausbau der Heizzentrale (Stufe 3: 130, Stufe 4: 180)', () => {
    const s = spielMit(3, true);
    hausDazu(s, 15, 16);
    zeichne(s, 'd25', [[14, 11], [15, 11], [15, 12], [15, 13]]);
    leitungenAuffuellen(s, 129);
    const vorher = s.bauVorschlag(15, 13)!;
    expect([vorher.felder.length, vorher.gekuerzt]).toEqual([1, true]);
    s.stand.objekte.find((o) => o.typ === 'hz')!.stufe = 4;
    const nachher = s.bauVorschlag(15, 13)!;
    expect([xy(nachher), nachher.gekuerzt]).toEqual([[[15, 14], [15, 15]], false]);
  });

  it('geklärte Gestattung macht die Wiese günstig, und der Zwischenspeicher merkt die neue Gestattung', () => {
    const s = spielMit(1, true);
    hausDazu(s, 12, 16);
    zeichne(s, 'd25', [[10, 11], [10, 12], [10, 13]]);
    const vorher = s.bauVorschlag(10, 13)!;
    expect(xy(vorher)).toEqual([[10, 14], [10, 15], [10, 16], [10, 17], [11, 17], [12, 17]]);
    // Wiesenfeld (11|16) geklärt: 3 Straßenfelder + (11|16) = 40 € + 1 Knick 2,5 € < 6 Straßenfelder 60 € + 2,5 €.
    s.stand.gestattungen = [f(11, 16)];
    expect(xy(s.bauVorschlag(10, 13)!)).toEqual([[10, 14], [10, 15], [10, 16], [11, 16]]);
  });

  it('Zwischenspeicher merkt eine neue Freischaltung (Spülbohrung) auch ohne neues Netz', () => {
    const strang: Array<[number, number]> = [[12, 12], [13, 12], [14, 12], [15, 12], [16, 12], [17, 12], [18, 12], [18, 13], [18, 14]];
    const s = spielMit(1, true);
    hausDazu(s, 22, 14);
    zeichne(s, 'd25', strang);
    expect(s.bauVorschlag(18, 14)).toBeNull();
    s.stand.objekte.find((o) => o.typ === 'hz')!.stufe = 2;
    expect(s.bauVorschlag(18, 14)).not.toBeNull();
  });

  it('Spülbohrung kostet: das Haus diesseits über die Ringstraße (52,50 €) vor dem jenseits des Flusses (2 × 8.010 € + 10 €)', () => {
    const s = spielMit(2, true);
    hausDazu(s, 22, 14);
    const diesseits = hausDazu(s, 18, 18);
    zeichne(s, 'd25', [[12, 12], [13, 12], [14, 12], [15, 12], [16, 12], [17, 12], [18, 12], [18, 13], [18, 14]]);
    // Ohne Bohrkosten wäre (19|14), (20|14), (21|14) für 30 € das billigste Teilstück. Mit Bohrung kostet es 16.030 €;
    // (17|14)…(17|18) auf der Ringstraße Ost kostet 5 × 10 € + 1 Knick 2,50 €. Von (17|18) liegt das Haus jenseits zu weit.
    const v = s.bauVorschlag(18, 14)!;
    expect(v.haeuser).toEqual([diesseits.id]);
    expect(xy(v)).toEqual([[17, 14], [17, 15], [17, 16], [17, 17], [17, 18]]);
  });

  it('Bahnquerung kostet: erst das Haus südlich der Gleise (7 Wiesenfelder), dann erst nördlich', () => {
    const s = spielMit(6, true);
    s.stand.nordviertel = true;
    const nord = hausDazu(s, 12, -5), sued = hausDazu(s, 20, -1);
    zeichne(s, 'd25', [9, 8, 7, 6, 5, 4, 3, 2, 1, 0, -1].map((y) => [12, y] as [number, number]));
    const v = s.bauVorschlag(12, -1)!;
    expect(v.haeuser[0]).toBe(sued.id);
    expect(v.haeuser).not.toContain(nord.id);
  });

  it('Felder unterhalb der Karte und belegte Felder sind nicht begehbar', () => {
    const s = spielMit(1, true);
    zeichne(s, 'd25', [...[12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map((y) => [12, y] as [number, number]), [13, 23]]);
    // Haus (15|23) am Kartenrand: (14|23), (16|23), (15|22) mit Steinen belegt, (15|24) liegt außerhalb der Karte (24 Zeilen).
    for (const [x, y] of [[14, 23], [16, 23], [15, 22]]) s.stand.objekte.push({ id: s.stand.naechste_id++, typ: 'stein', x, y, stufe: 1, bau: null, kasse_eur: 0 });
    hausDazu(s, 15, 23);
    expect(s.bauVorschlag(13, 23)).toBeNull();
  });

  it('test_nr29_laufzeit: größte Karte, ≥ 30 offene Häuser, 7 verschiedene Startfelder → Median < 8 ms (bester von drei Durchgängen)', () => {
    const strang: Array<[number, number]> = [[14, 11], [15, 11], [16, 11], [17, 11], [18, 11], [19, 11], [20, 11], [21, 11]];
    const starts = strang.slice(1);
    const grosseKarte = (): Spiel => {
      const s = spielMit(6, false, (st) => { nordviertelAnlegen(st); neubaugebietAnlegen(st, T0); });
      zeichne(s, 'd25', strang);
      return s;
    };
    const offen = grosseKarte().stand.objekte.filter((o) => KATALOG[o.typ].kategorie === 'haus' && zaehltFuerVorschau(o));
    expect(offen.length).toBeGreaterThanOrEqual(30);
    // Je Durchgang zwei frische Spiele: eins zum Aufwärmen über alle sieben Startfelder, eins zum Messen. So trifft keine
    // Messung den Zwischenspeicher (jeder Aufruf rechnet samt Kostenkarte neu); ein einzelner langsamer Durchgang (Rechner
    // gerade ausgelastet) entscheidet nicht allein.
    const mediane: number[] = [];
    const protokoll: string[] = [];
    for (let d = 0; d < 3; d++) {
      const warm = grosseKarte();
      for (const [x, y] of starts) warm.bauVorschlag(x, y);
      const s = grosseKarte();
      const zeiten: number[] = [];
      for (const [x, y] of starts) {
        const t = performance.now();
        expect(s.bauVorschlag(x, y)).not.toBeUndefined();
        zeiten.push(performance.now() - t);
      }
      zeiten.sort((a, b) => a - b);
      mediane.push(zeiten[3]);
      protokoll.push(zeiten.map((z) => z.toFixed(2)).join(', '));
    }
    const bester = Math.min(...mediane);
    expect(bester, `bester Median ${bester.toFixed(2)} ms; Durchgänge: ${protokoll.join(' | ')}`).toBeLessThan(8);
  });
});
