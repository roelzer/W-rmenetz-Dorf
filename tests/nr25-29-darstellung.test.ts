import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { KATALOG, KONSTANTEN, type TypId } from '../src/core/katalog';
import { Spiel } from '../src/core/spiel';
import { neuesSpielMitTutorial } from '../src/core/start';
import type { Objekt } from '../src/core/typen';
import { Kamera } from '../src/render/kamera';
import { Effekte } from '../src/render/effekte';
import { Maler } from '../src/render/maler';
import { schildVerdeckt, zeichneLeistungSchilder, type SchildRechteck } from '../src/render/leistung';
import { zeichneSzene, type Szene } from '../src/render/szene';
import { szenenSchluessel } from '../src/render/szene-schluessel';
import { zeichneVorschlag } from '../src/render/vorschlag';
import { altesStartdorf } from './hilfen/altes-startdorf';
import { echteSteuerung, type EchteUmgebung } from './hilfen/echte-steuerung';

// NR25/NR29 Darstellung (Bauplan docs/bauplaene/NR25-29-30.md P4, DESIGN 16.2/16.3, Werte design/tokens.json karte.vorschlag
// und karte.leistung_schild). Erwartete Werte von Hand: Testkamera Feld (x|y) → Punkt (64·x | 32·y), Kachelbreite 64 px.
// 40er: Rohrbreite max(1,5; 64 · 0,08 · 0,62) = 3,1744 → Band max(5; 3,1744 + 3) = 6,1744; Saum + 2 · 1,5 = 9,1744.

const T0 = 1_000_000_000_000;
const norm = (t: string): string => t.replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

afterEach(() => { vi.restoreAllMocks(); });

/** Aufzeichnungs-Kontext per Proxy (Muster tests/nr12-ebenen.test.ts). */
function aufnahme(): { m: Maler; befehle: string[] } {
  const befehle: string[] = [];
  const zustand = new Map<PropertyKey, unknown>();
  const X = new Proxy({}, {
    get(_z, p) {
      if (zustand.has(p)) return zustand.get(p);
      return (...a: unknown[]) => {
        befehle.push(`${String(p)}(${a.map((x) => (Array.isArray(x) ? `[${x.join(',')}]` : String(x))).join(',')})`);
        if (p === 'createRadialGradient' || p === 'createLinearGradient') return { addColorStop: () => undefined };
        return p === 'measureText' ? { width: String(a[0]).length * 6 } : undefined;
      };
    },
    set(_z, p, v) { zustand.set(p, v); befehle.push(`${String(p)}=${String(v)}`); return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { m: new Maler(X), befehle };
}
const kamera = (tw = 64): Kamera => ({  tw, mitte: (x: number, y: number) => [x * tw, y * tw / 2] }) as unknown as Kamera;
const rohrBreite = (tw: number, typ: TypId): number => Math.max(1.5, tw * (KATALOG[typ].breite ?? 0.06) * 0.62);
const leitung = (id: number, typ: TypId, x: number, y: number): Objekt => ({ id, typ, x, y, stufe: 1, bau: null, kasse_eur: 0 });
const NETZ = { last_kw: new Map(), anschluss: new Map(), warm: new Set(), genutzt_kw: 0 } as unknown as Szene['netz'];
const szene = (teile: Partial<Szene>): Szene => ({
  objekte: [], innen: [], netz: NETZ,
  spiel: null, auswahl_id: null, modus: 'stempel', verschiebe_id: null, jetzt_ms: 0, geist: null, stempel: null, ...teile,
});
type VF = { x: number; y: number; typ: TypId; bahn: boolean };
const vf = (x: number, y: number, typ: TypId, bahn = false): VF => ({ x, y, typ, bahn });
/** Gezeichnete Linienzüge: je stroke() die moveTo/lineTo seit dem letzten beginPath, mit Farbe und Breite. */
function striche(b: string[]): Array<{ farbe: string; breite: string; punkte: string[] }> {
  const aus: Array<{ farbe: string; breite: string; punkte: string[] }> = [];
  let punkte: string[] = [], farbe = '', breite = '';
  for (const z of b) {
    if (z === 'beginPath()') punkte = [];
    else if (z.startsWith('moveTo(') || z.startsWith('lineTo(')) punkte.push(z.slice(7, -1));
    else if (z.startsWith('strokeStyle=')) farbe = z.slice(12);
    else if (z.startsWith('lineWidth=')) breite = z.slice(10);
    else if (z === 'stroke()' && punkte.length) aus.push({ farbe, breite, punkte });
  }
  return aus;
}
const marken = (b: string[]): string[] => b.filter((z) => /^arc\(.*,10,0,/.test(z)).map((z) => z.slice(4).split(',').slice(0, 2).join(','));

describe('NR29 Bauvorschlag auf der Karte (render/vorschlag.ts, DESIGN 16.2)', () => {
  // Start: Leitung auf (5|5); Vorschlag (6|5),(7|5),(8|5) 40er, dann (9|5),(10|5) 32er
  const lauf = [vf(6, 5, 'd40'), vf(7, 5, 'd40'), vf(8, 5, 'd40'), vf(9, 5, 'd32'), vf(10, 5, 'd32')];
  const mitStart = (felder: VF[]): Szene => szene({ objekte: [leitung(1, 'd40', 5, 5)], bau_vorschlag: { felder } });

  it('test_nr29_marken_eigene_ebene: Teil „band“ zeichnet keine Marken, Teil „marken“ kein Band; beide liefern dieselben Rechtecke (T3)', () => {
    const band = aufnahme(), mk = aufnahme();
    const r1 = zeichneVorschlag(band.m, kamera(), mitStart(lauf), rohrBreite, 'band');
    const r2 = zeichneVorschlag(mk.m, kamera(), mitStart(lauf), rohrBreite, 'marken');
    expect(marken(band.befehle)).toEqual([]);
    expect(striche(mk.befehle)).toEqual([]);
    expect(marken(mk.befehle).length).toBe(2);
    expect(r1).toEqual(r2);
  });

  it('je Lauf gleicher Größe EIN Pfad (Saum und Band), Wechsel in der Mitte zwischen zwei Feldern, Start in der Mitte zum Startfeld', () => {
    const { m, befehle } = aufnahme();
    zeichneVorschlag(m, kamera(), mitStart(lauf), rohrBreite);
    const s = striche(befehle);
    // von Hand: Mitte (5|5)/(6|5) = 352,160; Mitte (8|5)/(9|5) = 544,160; Feldmitten 64·x
    expect(s.map((x) => x.punkte.join(' '))).toEqual([
      '352,160 384,160 448,160 512,160 544,160', '544,160 576,160 640,160',
      '352,160 384,160 448,160 512,160 544,160', '544,160 576,160 640,160',
    ]);
    expect(s.map((x) => `${x.farbe}/${x.breite}`)).toEqual([
      '#ffffff/9.1744', `#ffffff/${Math.max(5, rohrBreite(64, 'd32') + 3) + 3}`,
      `${KATALOG.d40.farbe}/6.1744`, `${KATALOG.d32.farbe}/${Math.max(5, rohrBreite(64, 'd32') + 3)}`,
    ]);
    expect(befehle).toContain('globalAlpha=0.45');
    expect(befehle).toContain('globalAlpha=0.7');
  });

  it('Größenmarke auf dem ersten Feld jedes Laufs mit der Zahl der Größe; Rückgabe = Rechtecke der Marken', () => {
    const { m, befehle } = aufnahme();
    const r = zeichneVorschlag(m, kamera(), mitStart(lauf), rohrBreite);
    expect(marken(befehle)).toEqual(['384,160', '576,160']);
    expect(befehle.filter((z) => z.startsWith('fillText('))).toEqual(['fillText(40,384,160.5)', 'fillText(32,576,160.5)']);
    expect(r).toEqual([{ x: 374, y: 150, w: 20, h: 20 }, { x: 566, y: 150, w: 20, h: 20 }]);
  });

  it('Marken erst ab Kachel 36 px (genau 36: ja, 35: nein), das Band bleibt', () => {
    const bei = (tw: number) => { const a = aufnahme(); const r = zeichneVorschlag(a.m, kamera(tw), mitStart(lauf), rohrBreite); return { r, a }; };
    expect(bei(36).r).toHaveLength(2);
    const klein = bei(35);
    expect(klein.r).toEqual([]);
    expect(marken(klein.a.befehle)).toEqual([]);
    expect(striche(klein.a.befehle)).toHaveLength(4);
  });

  it('Bahnfeld gestrichelt in Rohrfarbe statt Band, keine Marke auf Gleisen – die Marke rückt aufs nächste Nicht-Bahnfeld', () => {
    const { m, befehle } = aufnahme();
    const felder = [vf(6, 5, 'd40', true), vf(7, 5, 'd40'), vf(8, 5, 'd32')];
    zeichneVorschlag(m, kamera(), mitStart(felder), rohrBreite);
    expect(befehle.some((z) => /^setLineDash\(\[\d/.test(z))).toBe(true);
    expect(marken(befehle)).toEqual(['448,160', '512,160']);
    // Band des 40er-Laufs beginnt erst in der Mitte nach dem Bahnfeld
    expect(striche(befehle).filter((x) => x.farbe === KATALOG.d40.farbe && x.breite === '6.1744').map((x) => x.punkte[0])).toEqual(['416,160']);
  });

  it('kein Vorschlag (Feld fehlt oder leer) → nichts gezeichnet; Weniger Bewegung → dasselbe Standbild', () => {
    for (const s of [szene({}), szene({ bau_vorschlag: { felder: [] } })]) {
      const { m, befehle } = aufnahme();
      expect(zeichneVorschlag(m, kamera(), s, rohrBreite)).toEqual([]);
      expect(befehle).toEqual([]);
    }
    const a = aufnahme(), b = aufnahme();
    b.m.reduziert = true;
    zeichneVorschlag(a.m, kamera(), mitStart(lauf), rohrBreite);
    zeichneVorschlag(b.m, kamera(), mitStart(lauf), rohrBreite);
    expect(b.befehle).toEqual(a.befehle);
  });
});

describe('NR25 Leistungsschilder (render/leistung.ts, DESIGN 16.3)', () => {
  const schild = (x: number, y: number, text: string, typ: TypId = 'd40') => ({ x, y, text, typ });

  it('Schild ab Kachel 44 px (genau 44: ja, 43: nein); Text in zwei Teilen, Fahne in Rohrfarbe', () => {
    const s = szene({ leistung_schilder: [schild(5, 5, '12 / 40 kW')] });
    const klein = aufnahme();
    expect(zeichneLeistungSchilder(klein.m, kamera(43), s, [])).toEqual([]);
    expect(klein.befehle).toEqual([]);
    const { m, befehle } = aufnahme();
    const r = zeichneLeistungSchilder(m, kamera(44), s, []);
    // von Hand: Breite 4 + 2·6 + 6·2 („12“) + 6·8 („ / 40 kW“) = 76, Mitte (220|110), Höhe 18
    expect(r).toEqual([{ x: 182, y: 101, w: 76, h: 18 }]);
    expect(befehle.filter((z) => z.startsWith('fillText('))).toEqual(['fillText(12,192,110.5)', 'fillText( / 40 kW,204,110.5)']);
    expect(befehle).toContain(`fillStyle=${KATALOG.d40.farbe}`);
    expect(befehle).toContain('fillRect(182,101,4,18)');
  });

  it('Kollision: späteres Schild (kleinere Last) entfällt bei Berührung inkl. 4 px Lücke; Größenmarke verdrängt auch', () => {
    const s = szene({ leistung_schilder: [schild(5, 5, '30 / 40 kW'), schild(6, 5, '10 / 40 kW'), schild(9, 5, '5 / 15 kW', 'd25')] });
    const marke: SchildRechteck = { x: 9 * 64 - 10, y: 160 - 10, w: 20, h: 20 };
    const { m } = aufnahme();
    expect(zeichneLeistungSchilder(m, kamera(), s, [marke]).map((r) => r.x)).toEqual([320 - 38]);
  });

  it('test_nr25_t1_ausweichen: Blase auf der Mitte → Schild wandert auf das nächste freie Feld des Stücks; alles gesperrt → entfällt', () => {
    // Stück (4|5)…(6|5), Mitte (5|5) bei kamera() = (320|160)? Von Hand: Feldmitte x = 64·fx, y = 32·fy (siehe Test oben: (5|5) → 320|160)
    const s = szene({ leistung_schilder: [{ x: 5, y: 5, text: '30 / 40 kW', typ: 'd40' as TypId, felder: [{ x: 4, y: 5 }, { x: 5, y: 5 }, { x: 6, y: 5 }] }] });
    const blase: SchildRechteck = { x: 320 - 20, y: 160 - 20, w: 40, h: 40 };
    const { m } = aufnahme();
    const r = zeichneLeistungSchilder(m, kamera(), s, [], [blase]);
    expect(r).toHaveLength(1);
    expect(r[0].x + r[0].w / 2, 'Schild nicht mehr auf der Mitte').not.toBe(320);
    expect(Math.abs(r[0].x + r[0].w / 2 - 320), 'genau ein Feld daneben').toBe(64);
    const alles: SchildRechteck[] = [{ x: 0, y: 0, w: 2000, h: 2000 }];
    expect(zeichneLeistungSchilder(aufnahme().m, kamera(), s, [], alles)).toEqual([]);
  });

  it('schildVerdeckt: Haus-Schild entfällt bei Berührung mit Lücke 4 px; genau 4 px Abstand berührt, 4,5 px nicht', () => {
    const t: SchildRechteck[] = [{ x: 100, y: 100, w: 50, h: 18 }];
    expect(schildVerdeckt(t, 154, 100, 20, 18)).toBe(true);
    expect(schildVerdeckt(t, 154.5, 100, 20, 18)).toBe(false);
    expect(schildVerdeckt([], 100, 100, 20, 18)).toBe(false);
  });
});

describe('NR25/NR29 Szenenschlüssel (AE-NR29-4)', () => {
  it('test_nr29_schluessel_aendert_sich: jedes Vorschlags- und Schildfeld ändert den Schlüssel; fehlendes Feld = undefined', () => {
    const basis = szene({ bau_vorschlag: { felder: [vf(6, 5, 'd40')] }, leistung_schilder: [schild2(5, 5, '12 / 40 kW', 'd40')] });
    const k = szenenSchluessel(basis);
    const varianten: Array<Partial<Szene>> = [
      { bau_vorschlag: { felder: [vf(7, 5, 'd40')] } }, { bau_vorschlag: { felder: [vf(6, 6, 'd40')] } },
      { bau_vorschlag: { felder: [vf(6, 5, 'd32')] } }, { bau_vorschlag: { felder: [vf(6, 5, 'd40', true)] } },
      { leistung_schilder: [schild2(6, 5, '12 / 40 kW', 'd40')] }, { leistung_schilder: [schild2(5, 6, '12 / 40 kW', 'd40')] },
      { leistung_schilder: [schild2(5, 5, '13 / 40 kW', 'd40')] }, { leistung_schilder: [schild2(5, 5, '12 / 40 kW', 'd32')] },
    ];
    for (const v of varianten) expect(szenenSchluessel({ ...basis, ...v }), JSON.stringify(v)).not.toBe(k);
    const ohne = szene({}), mitUndefined = szene({ bau_vorschlag: undefined, leistung_schilder: undefined });
    expect(szenenSchluessel(mitUndefined)).toBe(szenenSchluessel(ohne));
  });
});
function schild2(x: number, y: number, text: string, typ: TypId) { return { x, y, text, typ }; }

describe('NR25/NR29 in der ganzen Szene (szene.ts)', () => {
  it('Vorschlag und Trassenschild werden gezeichnet; ein Haus-kW-Schild, das das Trassenschild berührt, entfällt', () => {
    const s = new Spiel(altesStartdorf(T0), () => T0);
    s.ersteQuelleWaehlen('kessel'); s.neuBerechnen();
    const k = new Kamera(); k.groesseSetzen(844, 390, 1); k.zentrieren(11, 12, 3);
    expect(k.tw, 'Testaufbau: Kachel groß genug für Schilder').toBeGreaterThanOrEqual(44);
    const bild = (teile: Partial<Szene>): string[] => {
      const a = aufnahme();
      zeichneSzene(a.m, k, { ...szene({ objekte: s.stand.objekte, innen: s.stand.innen, netz: s.netz, spiel: s, kw_anzeigen: true }), ...teile }, new Effekte(), 0);
      return a.befehle.filter((z) => z.startsWith('fillText('));
    };
    // Im Zeichenmodus zeigen alle Häuser ihr kW-Schild; das Trassenschild liegt auf (12|14) und verdrängt genau dessen Schild
    const haus = (b: string[]): number => b.filter((z) => z.startsWith('fillText(10 kW,')).length;
    const ohne = haus(bild({}));
    const mit = bild({ leistung_schilder: [{ x: 12, y: 14, text: '10 / 15 kW', typ: 'd25' }], bau_vorschlag: { felder: [vf(9, 14, 'd25')] } });
    expect(mit.some((z) => z.startsWith('fillText(10,')), 'Trassenschild').toBe(true);
    expect(mit.some((z) => z.startsWith('fillText(25,')), 'Größenmarke des Vorschlags').toBe(true);
    expect(haus(mit), 'genau ein Haus-Schild entfällt').toBe(ohne - 1);
  });
});

// ---------- Steuerung ----------
interface St { szene(): Szene; stempeln(t: string, radieren?: boolean, vorsehen?: boolean): void; kontext(id: number | null): void; kamera: { mitte(x: number, y: number): [number, number]; feld(a: number, b: number): [number, number] } }
const st = (u: EchteUmgebung): St => u.st as unknown as St;
/** Altes Startdorf (40er (10|10)…(10|14), 25er (11|14)), offener Abschnitt, viel Geld; Haus östlich am Strangende. */
const dorf = (): Spiel => {
  const s = new Spiel(altesStartdorf(T0), () => T0);
  s.ersteQuelleWaehlen('kessel');
  s.stand.geld_eur = 1_000_000;
  s.stand.abschnitt = { phase: 'offen', bau: null };
  s.stand.objekte.push({ id: s.stand.naechste_id++, typ: 'efh', x: 8, y: 17, stufe: 1, bau: null, kasse_eur: 0 });
  s.neuBerechnen();
  s.ereignisse.splice(0);
  return s;
};
const mitSchaltern = (z: { leistung?: boolean; vorschlag?: boolean }): Map<string, string> =>
  new Map([['waermedorf-einstellungen-v1', JSON.stringify({ leistung_anzeigen: z.leistung ?? false, vorschlag_anzeigen: z.vorschlag ?? true })]]);
const hilfeZu = (u: EchteUmgebung): void => { u.knoepfe().filter((k) => k.isConnected).find((k) => norm(k.textContent) === 'Verstanden')?.click(); };
function punkt(u: EchteUmgebung, x: number, y: number) {
  const [mx, my] = st(u).kamera.mitte(x, y);
  expect(st(u).kamera.feld(mx, my), `Testaufbau: Feld (${x}|${y}) sichtbar`).toEqual([x, y]);
  return { pointerId: 7, clientX: mx, clientY: my, pointerType: 'touch', button: 0 };
}

function zug(u: EchteUmgebung, felder: Array<[number, number]>): void {
  const canvas = u.dom.app.querySelector('canvas')!;
  canvas.ausloesen('pointerdown', punkt(u, ...felder[0]));
  for (const f of felder.slice(1)) canvas.ausloesen('pointermove', punkt(u, ...f));
  canvas.ausloesen('pointerup', punkt(u, ...felder[felder.length - 1]));
}

describe('NR25/NR29 Steuerung füllt die Szene', () => {
  it('test_nr25_aus_heutiges_bild: beide Schalter aus → keine Felder, Schlüssel wie ohne die Felder', async () => {
    const s = dorf();
    await echteSteuerung(s, (u) => {
      st(u).stempeln('d25'); hilfeZu(u);
      const sz = st(u).szene();
      expect(sz.leistung_schilder).toBeUndefined();
      expect(sz.bau_vorschlag).toBeUndefined();
      const kopie: Partial<Szene> = { ...sz };
      delete kopie.leistung_schilder; delete kopie.bau_vorschlag;
      expect(szenenSchluessel(kopie as Szene)).toBe(szenenSchluessel(sz));
    }, { speicher: mitSchaltern({ leistung: false, vorschlag: false }) });
  });

  it('test_nr29_schalter_aus_kein_vorschlag / an: nur bei offener Zeichenleiste, nicht mit Radierer oder T-Stück', async () => {
    const s = dorf();
    await echteSteuerung(s, (u) => {
      expect(st(u).szene().bau_vorschlag, 'Zeichenleiste zu').toBeUndefined();
      st(u).stempeln('d25'); hilfeZu(u);
      zug(u, [[10, 14], [10, 15]]);
      const v = s.bauVorschlag(10, 15);
      expect(v, 'Testaufbau: Vorschlag vom Kern').not.toBeNull();
      expect(st(u).szene().bau_vorschlag).toEqual({ felder: v!.felder.map((f) => ({ x: f.feld % KONSTANTEN.feldanzahl, y: Math.floor(f.feld / KONSTANTEN.feldanzahl), typ: f.typ, bahn: f.bahn })) });
      expect(st(u).szene().bau_vorschlag, 'gleiches Objekt ohne Änderung').toBe(st(u).szene().bau_vorschlag);
      expect(u.dom.html.querySelector('.vorschlag-kennzeile')?.hidden, 'Kennzeile sichtbar').toBe(false);
      u.knoepfe().find((k) => k.isConnected && k.getAttribute('data-id') === 'radierer')!.click();
      expect(st(u).szene().bau_vorschlag, 'Radierer').toBeUndefined();
      expect(u.dom.html.querySelector('.vorschlag-kennzeile')?.hidden, 'Kennzeile weg').toBe(true);
      u.knoepfe().find((k) => k.isConnected && k.getAttribute('data-id') === 'radierer')!.click();
      expect(st(u).szene().bau_vorschlag, 'Radierer wieder aus').toBeDefined();
      st(u).stempeln('d25', false, true);
      expect(st(u).szene().bau_vorschlag, 'T-Stück-Modus').toBeUndefined();
      st(u).stempeln('d25');
      expect(st(u).szene().bau_vorschlag, 'T-Stück-Modus wieder aus').toBeDefined();
      u.knoepfe().find((k) => k.isConnected && k.getAttribute('aria-label') === 'Schließen')!.click();
      expect(st(u).szene().bau_vorschlag, 'Zeichenleiste zu → Vorschlag weg').toBeUndefined();
    }, { speicher: mitSchaltern({ vorschlag: true }) });
    const s2 = dorf();
    await echteSteuerung(s2, (u) => {
      const spy = vi.spyOn(s2, 'bauVorschlag');
      st(u).stempeln('d25'); hilfeZu(u);
      expect(st(u).szene().bau_vorschlag).toBeUndefined();
      expect(spy).not.toHaveBeenCalled();
    }, { speicher: mitSchaltern({ vorschlag: false }) });
  });

  it('test_nr29_im_tutorial_gesperrt: im Pflicht-Tutorial kein Aufruf und kein Vorschlag', async () => {
    const s = new Spiel(neuesSpielMitTutorial(T0), () => T0);
    await echteSteuerung(s, (u) => {
      const spy = vi.spyOn(s, 'bauVorschlag');
      st(u).stempeln('d25');
      expect(st(u).szene().bau_vorschlag).toBeUndefined();
      expect(spy).not.toHaveBeenCalled();
    });
  });

  it('test_nr25_im_tutorial_keine_schilder: Einstellung an, aber im Pflicht-Tutorial keine Leistungsschilder (Schalter dort verborgen)', async () => {
    const s = new Spiel(neuesSpielMitTutorial(T0), () => T0);
    await echteSteuerung(s, (u) => {
      expect(st(u).szene().leistung_schilder).toBeUndefined();
    }, { speicher: mitSchaltern({ leistung: true }) });
  });

  it('test_nr29_waehrend_zug_kein_neurechnen: 10 Zugschritte → 0 Aufrufe, Loslassen → 1 Aufruf ab dem neuen Ende', async () => {
    const s = dorf();
    await echteSteuerung(s, (u) => {
      st(u).stempeln('d25'); hilfeZu(u);
      zug(u, [[10, 14], [10, 15]]);
      const vorher = st(u).szene().bau_vorschlag;
      expect(vorher, 'Testaufbau: Vorschlag ab (10|15)').toBeDefined();
      const spy = vi.spyOn(s, 'bauVorschlag');
      const canvas = u.dom.app.querySelector('canvas')!;
      canvas.ausloesen('pointerdown', punkt(u, 10, 15));
      expect(st(u).szene().bau_vorschlag, 'alter Vorschlag bleibt').toBe(vorher);
      for (let i = 1; i <= 10; i++) { canvas.ausloesen('pointermove', punkt(u, 10, 15 + Math.ceil(i / 10))); expect(st(u).szene().bau_vorschlag).toBe(vorher); }
      expect(spy).not.toHaveBeenCalled();
      canvas.ausloesen('pointerup', punkt(u, 10, 16));
      st(u).szene();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenLastCalledWith(10, 16);
    }, { speicher: mitSchaltern({ vorschlag: true }) });
  });

  it('test_nr29_nach_zurueck_start_null: nach „Zurück“ wird bauVorschlag(null, null) gerufen', async () => {
    const s = dorf();
    await echteSteuerung(s, (u) => {
      st(u).stempeln('d25'); hilfeZu(u);
      zug(u, [[10, 14], [10, 15]]);
      const spy = vi.spyOn(s, 'bauVorschlag');
      u.knoepfe().find((k) => k.isConnected && k.getAttribute('data-id') === 'zurueck')!.click();
      st(u).szene();
      expect(spy).toHaveBeenLastCalledWith(null, null);
    }, { speicher: mitSchaltern({ vorschlag: true }) });
  });

  it('test_nr25_schild_gleich_blatt + Cache: Schilder nach Auslastung absteigend, Text = Blattzeile „Last“, je Netz zwischengespeichert', async () => {
    const s = dorf();
    await echteSteuerung(s, (u) => {
      const a = st(u).szene().leistung_schilder!;
      // von Hand: (10|11)…(10|13) 20 kW am 40er (beide Häuser), (10|14) 10 kW am 40er, (11|14) 10 kW am 25er; (10|10) liegt
      // ebenfalls direkt an der Heizzentrale, eigenes Stück ohne Haus dahinter → 0 kW. Auslastung: 10/15 = 0,67 vor 20/40 = 0,5 vor 10/40 = 0,25 vor 0.
      expect(a.map((x) => x.text)).toEqual(['10 / 15 kW', '20 / 40 kW', '10 / 40 kW', '0 / 40 kW']);
      expect(a.map((x) => `${x.typ}@${x.x}|${x.y}`)).toEqual(['d25@11|14', 'd40@10|12', 'd40@10|14', 'd40@10|10']);
      for (const sch of a) {
        st(u).kontext(s.stand.objekte.find((o) => o.x === sch.x && o.y === sch.y && o.typ === sch.typ)!.id);
        const zeile = u.dom.html.querySelectorAll('.zeile').find((z) => z.isConnected && norm(z.children[0]?.textContent ?? '') === 'Last')!;
        expect(norm(zeile.children[1].textContent), `(${sch.x}|${sch.y})`).toBe(sch.text);
      }
      st(u).kontext(null);
      expect(st(u).szene().leistung_schilder, 'Cache-Treffer: gleiches Netz → gleiches Objekt').toBe(st(u).szene().leistung_schilder);
      s.neuBerechnen();
      expect(st(u).szene().leistung_schilder, 'neues Netz → neu').not.toBe(a);
    }, { speicher: mitSchaltern({ leistung: true }) });
  });
});

describe('Meldung gleitet auch seitlich (DESIGN 16.6, Review-Kleinfix)', () => {
  it('#toast nimmt `left` in die Transition auf (sonst springt die Meldung beim Öffnen der Zeichenleiste)', () => {
    const css = readFileSync('src/ui/stil.css', 'utf8');
    const regel = css.match(/#toast\{[^}]*\}/)![0];
    expect(regel).toMatch(/transition:[^;}]*\bleft var\(--menue-zeit-ms-toast-wandern\)/);
  });
});
