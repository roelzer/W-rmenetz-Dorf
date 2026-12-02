import { describe, expect, it, vi } from 'vitest';

// NR30 P5 (Bauplan docs/bauplaene/NR25-29-30.md P5, Nachträge N5, N6, N9; DESIGN.md 16.7; Wortlaute V1–V8 aus
// docs/pruefberichte/20261130-fachpruefer-texte-nr25-29-30.md): Verlust in % und kW in Haus-, Leitungs- und
// Heizzentralen-Blatt, Hinweis hinter dem Info-Knopf, HUD-Warnfarbe. Der Schalter VERLUST_FREIGEGEBEN wird nur hier im
// Test umgeschaltet (Muster tests/nr30-verlust-freigabe.test.ts); im Spiel bleibt er aus.
const schalter = vi.hoisted(() => ({ frei: true }));
vi.mock('../src/core/verlust', async (orig) => {
  const echt = await orig<typeof import('../src/core/verlust')>();
  return { ...echt, get VERLUST_FREIGEGEBEN() { return schalter.frei; } };
});

import { istLeitung } from '../src/core/katalog';
import { Spiel, neuerSpielstand } from '../src/core/spiel';
import type { Objekt } from '../src/core/typen';
import { verlustText, verlustWert } from '../src/core/verlust-texte';
import { domAttrappe, El, sichtbarerText } from './hilfen/dom-attrappe';
import { UI_LEERLAUF } from './hilfen/ui-leerlauf';
import { abschnittBauen, abschnittOeffnen, objektBei, type Uhr } from './hilfen/nr18';

const T0 = 1_000_000_000_000;
const ETIKETT = 'Rohrverlust (vereinfacht)';
const HINWEIS_1 = 'Vereinfacht nach Herstellerdaten (ENERPIPE Technische Information 10/26).';
const HINWEIS_2 = 'Ohne Leitungen aus älteren Spielständen.';
/** Weg einer 25er von der Heizzentrale (11|10) nach Süden bis an das Haus (12|14) (wie tests/nr30-verlust-freigabe.test.ts). */
const WEG: ReadonlyArray<[number, number]> = [[10, 11], [10, 12], [10, 13], [10, 14], [11, 14]];

/**
 * Startdorf ohne Leitungen, Kessel, der 25er-Weg gebaut (mit Freigabe: alle fünf Felder mit Merkmal); nur das Haus (12|14)
 * bekommt eine Station und ist warm. Das Haus (9|13) liegt auch am Weg, bleibt ohne Station kalt.
 * Von Hand: Vorlauf 75 °C, Spreizung 20 K → T_mittel 65 °C; je Feld 0,1395 W/(m·K) × 55 K × 10 m = 0,076725 kW,
 * 5 Felder = 0,383625 kW → × 8760 h = 3360,555 kWh/a. Abgabe Haus 15 000 kWh/a (EFH, Faktor 1).
 * Verlust in % = 100 × 3360,555 / 18 360,555 = 18,30 % → Anzeige „18 %“ (Haus, Stück und Netz gleich, ein Kunde).
 */
function dorf(typ: 'd25' | 'd32' = 'd25', verlust_kw = 0.383625): { s: Spiel; z: Uhr; haus: Objekt } {
  schalter.frei = true;
  const z = { t: T0 };
  const st = neuerSpielstand(T0);
  st.objekte = st.objekte.filter((o) => !istLeitung(o.typ));
  const s = new Spiel(st, () => z.t);
  if (!s.stand.quelle_gewaehlt) s.ersteQuelleWaehlen('kessel');
  s.stand.geld_eur = 1_000_000;
  s.neuBerechnen();
  expect(abschnittOeffnen(s, z)).toBe(true);
  for (const [x, y] of WEG) expect(s.platzieren(typ, x, y).ok).toBe(true);
  abschnittBauen(s, z);
  const haus = objektBei(s, 12, 14, (o) => o.typ === 'efh')!;
  haus.station = 'st_15'; delete haus.ohne_station;
  s.neuBerechnen();
  expect(s.netz.warm.has(haus.id), 'Testaufbau: Haus warm').toBe(true);
  expect(s.netz.verlust_kw).toBeCloseTo(verlust_kw, 6);
  return { s, z, haus };
}

/** Blatt eines Objekts mit der echten Kontextkarte auf der DOM-Nachbildung (Muster tests/hilfen/kontext-attrappe.ts). */
async function blatt(s: Spiel, o: Objekt, frisch = true): Promise<El> {
  const dom = domAttrappe();
  if (frisch) vi.resetModules(); // false: dasselbe geladene Modul (Zustand zwischen zwei Aufbauten des Blatts)
  vi.stubGlobal('document', dom.doc); vi.stubGlobal('DOMParser', dom.Parser);
  vi.stubGlobal('HTMLElement', El); vi.stubGlobal('HTMLButtonElement', El);
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.doMock('../src/ui/blatt', () => ({ blattOeffnen: () => ({ inhalt: new El('div'), zu: () => {} }), blattOffen: () => false }));
  try {
    const { Kontext } = await import('../src/ui/kontext');
    const ui = { ...UI_LEERLAUF, spiel: s, jetzt_ms: () => T0, geaendert: () => {}, stempeln: () => {}, toast: () => {}, katalog: () => {} };
    const k = new Kontext(ui as unknown as ConstructorParameters<typeof Kontext>[0], () => {});
    const c = new El('div');
    dom.app.append(c);
    (k as unknown as { inhalt: (c: unknown, o: Objekt) => void }).inhalt(c, o);
    return c;
  } finally { vi.unstubAllGlobals(); vi.doUnmock('../src/ui/blatt'); }
}

const norm = (t: string): string => t.replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
/** Alle Zeilen (Klasse „zeile“), deren Etikett mit „Rohrverlust“ beginnt: [Etikett, Wert]. */
function verlustZeilen(c: El): Array<[string, string]> {
  return c.querySelectorAll('.zeile')
    .map((z) => z.kinder.filter((k): k is El => k instanceof El).map((k) => norm(k.textContent)))
    .filter((t) => t[0]?.startsWith('Rohrverlust'))
    .map((t) => [t[0], t[1] ?? '']);
}
const leitungBei = (s: Spiel, x: number, y: number): Objekt => objektBei(s, x, y, (o) => istLeitung(o.typ))!;
const hz = (s: Spiel): Objekt => s.stand.objekte.find((o) => o.typ === 'hz')!;

describe('NR30 P5 Texte (verlust-texte.ts, V1–V8)', () => {
  // Fehler, die ihn rot machen: Etikett mit „Verlust“/„Netzverlust“/„Davon“ statt V1–V3, Hinweis anders als V6,
  // zweiter Satz immer statt nur bei Altleitungen.
  it('test_nr30_texte_wortlaut: Etiketten V1–V3 einheitlich, Hinweis V6 mit zweitem Satz nur bei Altleitungen', () => {
    for (const id of ['HAUS', 'STUECK', 'NETZ', 'NETZ_KW'] as const) expect(verlustText(id)).toBe(ETIKETT);
    expect(verlustText('HINWEIS_VEREINFACHT')).toBe(HINWEIS_1);
    expect(verlustText('HINWEIS_VEREINFACHT', { alt: true })).toBe(`${HINWEIS_1} ${HINWEIS_2}`);
    expect(verlustText('HAUS', { pct: 3.4 })).toBe('Rohrverlust (vereinfacht): 3 %');
    expect(verlustText('NETZ_KW', { kw: 12.6 })).toBe('Rohrverlust (vereinfacht): 13 kW');
  });

  // Fehler: „unter 1“ erst ab < 1 statt < 0,5 (V5), Rundung abgeschnitten statt kaufmännisch, kein Tausenderpunkt (zahl()).
  it('test_nr30_unter_eins: unter 0,5 „unter 1“, ab 0,5 ganzzahlig gerundet wie zahl()', () => {
    expect(verlustWert({ pct: 0.49 })).toBe('unter 1 %');
    expect(verlustWert({ pct: 0.5 })).toBe('1 %');
    expect(verlustWert({ pct: 0.99 })).toBe('1 %');
    expect(verlustWert({ pct: 18.3 })).toBe('18 %');
    expect(verlustWert({ pct: 2.5 })).toBe('3 %');
    expect(verlustWert({ kw: 0.383625 })).toBe('unter 1 kW');
    expect(verlustWert({ kw: 0.5 })).toBe('1 kW');
    expect(verlustWert({ kw: 1234.6 })).toBe('1.235 kW');
  });

  it('test_nr30_texte_ohne_verbotene_aussagen: keine Aussage aus Gegenprüfung 6 und V8', () => {
    const alle = [
      ...(['HAUS', 'STUECK', 'NETZ', 'NETZ_KW', 'HINWEIS_VEREINFACHT'] as const).flatMap((id) => [verlustText(id), verlustText(id, { pct: 5, alt: true })]),
    ].join(' | ');
    for (const verboten of [/unabh[äa]ngig/i, /je 100\s?m/i, /€/, /verstärkt/i, /mal mehr/i, /x-mal/i, /Doppelrohr/i, /Davon/i, /teurer/i]) {
      expect(alle, `verboten: ${verboten}`).not.toMatch(verboten);
    }
  });

  it('test_nr30_textlaenge: Blattetikett ≤ 30 Zeichen, Hinweis ≤ 120 Zeichen (auch mit zweitem Satz)', () => {
    for (const id of ['HAUS', 'STUECK', 'NETZ', 'NETZ_KW'] as const) expect(verlustText(id).length).toBeLessThanOrEqual(30);
    expect(verlustText('HINWEIS_VEREINFACHT', { alt: true }).length).toBeLessThanOrEqual(120);
    expect(verlustText('HINWEIS_VEREINFACHT', { alt: true }).length).toBe(114);
  });
});

describe('NR30 P5 Blattzeilen (kontext.ts, DESIGN 16.7)', () => {
  // Fehler: Zeile fehlt, Wert nicht aus verlustAnteile (z. B. Verlust/Abgabe statt V/(A+V) = 22 %), falsche Stelle.
  it('test_nr30_haus_pct_aus_kern: Hausblatt zeigt 18 % direkt unter „Anschlussleistung“', async () => {
    const { s, haus } = dorf();
    const c = await blatt(s, haus);
    expect(verlustZeilen(c)).toEqual([[ETIKETT, '18 %']]);
    const etiketten = c.querySelectorAll('.zeile').map((z) => norm((z.kinder[0] as El).textContent));
    const i = etiketten.findIndex((t) => t.startsWith('Anschlussleistung'));
    expect(etiketten[i + 1]).toBe(ETIKETT);
  });

  it('test_nr30_stueck_pct: Leitungsblatt zeigt den Wert des Trassenstücks unter „Last“', async () => {
    const { s } = dorf();
    const c = await blatt(s, leitungBei(s, 10, 12));
    expect(verlustZeilen(c)).toEqual([[ETIKETT, '18 %']]);
    const etiketten = c.querySelectorAll('.zeile').map((z) => norm((z.kinder[0] as El).textContent));
    expect(etiketten[etiketten.indexOf('Last') + 1]).toBe(ETIKETT);
  });

  // Netz: 18 % (ein Kunde); kW: 0,383625 → „unter 1 kW“. Direkt unter „Davon genutzt“ (Bauplan P5 F2b im Bild).
  it('test_nr30_hz_blatt_verlust_kw: HZ-Blatt mit kW-Zeile und Netz-Prozent unter „Davon genutzt“', async () => {
    const { s } = dorf();
    const c = await blatt(s, hz(s));
    expect(verlustZeilen(c)).toEqual([[ETIKETT, '18 %unter 1 kW']]); // T4: eine Zeile, % oben, kW gedämpft darunter
    expect(c.querySelectorAll('[data-ziel="verlust_info"]')).toHaveLength(1);
    const etiketten = c.querySelectorAll('.zeile').map((z) => norm((z.kinder[0] as El).textContent));
    expect(etiketten[etiketten.indexOf('Davon genutzt') + 1]).toBe(ETIKETT);
  });

  // Verlust (75,4 kW) größer als die Quelle (60 kW): ganze Zahl, nie auf die verfügbare Wärme gekappt (V1, N9).
  it('test_nr30_hz_blatt_kw_nie_gekappt: Verlust größer als verfügbar wird voll gezeigt', async () => {
    const { s } = dorf();
    s.netz = { ...s.netz, verlust_kw: 75.4 };
    const c = await blatt(s, hz(s));
    expect(verlustZeilen(c)).toHaveLength(1);
    expect(verlustZeilen(c)[0][1]).toMatch(/75\s?kW$/);
  });

  // Fehler: Zeile ohne Freigabe sichtbar (der Netz-Wert wird hier mit Freigabe gerechnet, nur die Anzeige ohne).
  it('test_nr30_ohne_freigabe_keine_zeile: ohne Freigabe in keinem Blatt eine Verlustzeile oder ein Info-Knopf', async () => {
    const { s, haus } = dorf();
    schalter.frei = false;
    for (const o of [haus, leitungBei(s, 10, 12), hz(s)]) {
      const c = await blatt(s, o);
      expect(verlustZeilen(c)).toEqual([]);
      expect(c.querySelectorAll('[data-ziel="verlust_info"]')).toHaveLength(0);
      expect(norm(c.textContent)).not.toContain('Rohrverlust');
    }
  });

  // Altleitungen ohne Merkmal: alle Felder ohne Verlust → 0 % → keine Zeile (sonst „0 %“ = fachlich falsch).
  it('test_nr30_null_prozent_keine_zeile: Netz ohne Verlust zeigt in keinem Blatt eine Zeile', async () => {
    const { s, haus } = dorf();
    for (const o of s.stand.objekte) if (istLeitung(o.typ)) delete o.mit_verlust;
    s.neuBerechnen();
    expect(s.netz.verlust_kw).toBe(0);
    for (const o of [haus, leitungBei(s, 10, 12), hz(s)]) expect(verlustZeilen(await blatt(s, o))).toEqual([]);
  });

  it('test_nr30_geplant_keine_zeile: geplante Leitung ohne Zeile, auch wenn das Netz verliert', async () => {
    const { s, z } = dorf();
    expect(abschnittOeffnen(s, z)).toBe(true);
    expect(s.platzieren('d25', 9, 11).ok).toBe(true);
    const geplant = leitungBei(s, 9, 11);
    expect(geplant.geplant).toBe(true);
    expect(verlustZeilen(await blatt(s, geplant))).toEqual([]);
  });

  it('test_nr30_hz_hinweis_bleibt_offen: die Heizzentrale baut ihr Blatt neu auf – ein geöffneter Hinweis bleibt offen (Abnahme B1)', async () => {
    const { s } = dorf();
    const c = await blatt(s, hz(s));
    c.querySelectorAll('[data-ziel="verlust_info"]')[0].click();
    expect(norm(sichtbarerText(c))).toContain(HINWEIS_1);
    const neu = await blatt(s, hz(s), false);
    expect(norm(sichtbarerText(neu)), 'nach dem Neuaufbau noch offen').toContain(HINWEIS_1);
    neu.querySelectorAll('[data-ziel="verlust_info"]')[0].click();
    expect(norm(sichtbarerText(await blatt(s, hz(s), false)))).not.toContain(HINWEIS_1);
  });

  it('test_nr30_hz_ohne_warmen_kunden_kein_100_prozent: kein Kunde warm → keine Prozentzeile, nur die Leistung (Abnahme B2)', async () => {
    const { s } = dorf();
    s.netz = { ...s.netz, warm: new Set<number>() };
    const c = await blatt(s, hz(s));
    const zeilen = verlustZeilen(c);
    expect(zeilen.every(([, w]) => !w.includes('%')), JSON.stringify(zeilen)).toBe(true);
  });

  it('test_nr30_geplant_ist_keine_altleitung: geplante Leitung im offenen Abschnitt macht den Hinweis nicht zur Altleitungs-Fassung', async () => {
    const { s, z, haus } = dorf();
    expect(abschnittOeffnen(s, z)).toBe(true);
    expect(s.platzieren('d25', 9, 11).ok).toBe(true);
    expect(leitungBei(s, 9, 11).geplant).toBe(true);
    const c = await blatt(s, haus);
    c.querySelectorAll('[data-ziel="verlust_info"]')[0].click();
    expect(norm(sichtbarerText(c))).toContain(HINWEIS_1);
    expect(norm(sichtbarerText(c))).not.toContain(HINWEIS_2);
  });

  // Hand: 32er-Weg (die 25er schafft nur 15 kW, zwei Häuser brauchen 20 kW): je Feld 0,1599 × 55 × 10 / 1000 = 0,087945 kW,
  // 5 Felder = 0,439725 kW → × 8760 = 3851,991 kWh/a. Haus (9|13) bekommt auch eine Station (Feld (10|13)), Abgabe je
  // 15 000 kWh/a. Netz: 100 × 3851,991 / (30 000 + 3851,991) = 11,38 % → „11 %“. Ein Haus allein wäre 20 %.
  // Die Formel ist V/(A+V) über alle warmen Kunden.
  it('test_nr30_netz_pct_formel: zwei warme Häuser → Netz 11 %', async () => {
    const { s } = dorf('d32', 0.439725);
    const zweites = objektBei(s, 9, 13, (o) => o.typ === 'efh')!;
    zweites.station = 'st_15'; delete zweites.ohne_station;
    s.neuBerechnen();
    expect(s.netz.warm.size).toBe(2);
    expect(s.netz.verlust_kw).toBeCloseTo(0.439725, 6);
    const c = await blatt(s, hz(s));
    expect(verlustZeilen(c)[0][1]).toMatch(/^11\s?%/);
  });

  // Derselbe 32er-Aufbau. Je Feld 0,087945 kW × 8760 h = 770,3982 kWh/a. Felder (10|11), (10|12), (10|13) haben beide
  // Häuser dahinter: 3 × 770,3982 = 2311,1946 kWh/a, je Haus die Hälfte 1155,5973. (10|14), (11|14) nur das Haus (12|14):
  // 1540,7964 kWh/a. Haus (9|13): 100 × 1155,5973 / 16 155,5973 = 7,15 % → „7 %“; Haus (12|14): 2696,3937 / 17 696,3937
  // = 15,24 % → „15 %“. Stück (10|11)…(10|13) (Last ändert sich danach): 2311,1946 / 32 311,1946 = 7,15 % → „7 %“;
  // Stück (10|14)…(11|14): 1540,7964 / 16 540,7964 = 9,32 % → „9 %“.
  it('test_nr30_haus_und_stueck_je_eigener_wert: zwei Häuser, zwei Stücke, je eigener Wert', async () => {
    const { s, haus } = dorf('d32', 0.439725);
    const zweites = objektBei(s, 9, 13, (o) => o.typ === 'efh')!;
    zweites.station = 'st_15'; delete zweites.ohne_station;
    s.neuBerechnen();
    expect(verlustZeilen(await blatt(s, zweites))).toEqual([[ETIKETT, '7 %']]);
    expect(verlustZeilen(await blatt(s, haus))).toEqual([[ETIKETT, '15 %']]);
    expect(verlustZeilen(await blatt(s, leitungBei(s, 10, 12)))).toEqual([[ETIKETT, '7 %']]);
    expect(verlustZeilen(await blatt(s, leitungBei(s, 11, 14)))).toEqual([[ETIKETT, '9 %']]);
  });

  // Fehler: Info-Knopf fehlt, Hinweis von Anfang an offen, Tippen schaltet nicht um, zweiter Satz ohne Altleitungen.
  it('test_nr30_info_hinweis: (i) klappt den Hinweis auf und zu; zweiter Satz nur bei Altleitungen', async () => {
    const { s, haus } = dorf();
    const c = await blatt(s, haus);
    const knopf = c.querySelectorAll('[data-ziel="verlust_info"]');
    expect(knopf).toHaveLength(1);
    expect(knopf[0].attrs['aria-label']).toBe('Info: Rohrverlust (vereinfacht)');
    expect(norm(sichtbarerText(c))).not.toContain(HINWEIS_1);
    knopf[0].click();
    expect(knopf[0].attrs['aria-expanded']).toBe('true');
    expect(norm(sichtbarerText(c))).toContain(HINWEIS_1);
    expect(norm(sichtbarerText(c))).not.toContain(HINWEIS_2);
    knopf[0].click();
    expect(norm(sichtbarerText(c))).not.toContain(HINWEIS_1);

    delete leitungBei(s, 10, 11).mit_verlust;
    s.neuBerechnen();
    const c2 = await blatt(s, haus);
    c2.querySelectorAll('[data-ziel="verlust_info"]')[0].click();
    expect(norm(sichtbarerText(c2))).toContain(`${HINWEIS_1} ${HINWEIS_2}`);
  });
});

describe('NR30 P5 HUD-Warnfarbe (hud.ts, quelleReicht)', () => {
  async function waermePille(s: Spiel): Promise<El> {
    const dom = domAttrappe();
    vi.resetModules();
    vi.stubGlobal('document', dom.doc); vi.stubGlobal('DOMParser', dom.Parser);
    vi.stubGlobal('HTMLElement', El); vi.stubGlobal('HTMLButtonElement', El);
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
    try {
      const { Hud } = await import('../src/ui/hud');
      const hud = new Hud(() => s, { bauen() {}, besuchen() {}, einstellungen() {}, auftrag() {}, kwUmschalten: () => true, kwAn: () => true });
      hud.aktualisieren(null);
      return (hud.wurzel as unknown as El).querySelector('[data-res="waerme"]')!;
    } finally { vi.unstubAllGlobals(); }
  }

  // Quelle 60 kW. Bedarf 59,8 kW ≤ 60,01, aber 59,8 + 0,383625 = 60,18 > 60,01 → Warnfarbe an. Ohne Verlust wie heute aus.
  it('test_nr30_hud_warnfarbe_mit_verlust: Bedarf passt, Bedarf + Verlust nicht → Warnfarbe', async () => {
    const { s } = dorf();
    expect(s.netz.verfuegbar_kw).toBe(60);
    s.netz = { ...s.netz, bedarf_kw: 59.8 };
    expect((await waermePille(s)).classList.contains('mangel')).toBe(true);
    s.netz = { ...s.netz, verlust_kw: 0 };
    expect((await waermePille(s)).classList.contains('mangel')).toBe(false);
    s.netz = { ...s.netz, bedarf_kw: 60.02 };
    expect((await waermePille(s)).classList.contains('mangel')).toBe(true);
  });
});
