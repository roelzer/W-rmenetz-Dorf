import { describe, expect, it, vi } from 'vitest';

// NR30 P3 (Bauplan docs/bauplaene/NR25-29-30.md, P3 spiel.ts, Nachträge N1, N2): Merkmal am Bauende, Probe-Netz, Vertrag.
// Der Schalter VERLUST_FREIGEGEBEN wird nur hier im Test umgeschaltet (Muster tests/nr27-bahnquerung.test.ts); im Spiel bleibt er aus.
const schalter = vi.hoisted(() => ({ frei: true }));
vi.mock('../src/core/verlust', async (orig) => {
  const echt = await orig<typeof import('../src/core/verlust')>();
  return { ...echt, get VERLUST_FREIGEGEBEN() { return schalter.frei; } };
});

import { schluessel } from '../src/core/feld';
import { istLeitung, type TypId } from '../src/core/katalog';
import { Spiel, neuerSpielstand } from '../src/core/spiel';
import { serialisieren } from '../src/core/speichern';
import type { Netz, Objekt } from '../src/core/typen';
import { abschnittBauen, abschnittOeffnen, objektBei, type Uhr } from './hilfen/nr18';

const T0 = 1_000_000_000_000;
/** Weg einer 25er von der Heizzentrale (11|10) über (10|11) nach Süden bis an das Haus (12|14) (wie tests/nr18-kern.test.ts). */
const WEG: ReadonlyArray<[number, number]> = [[10, 11], [10, 12], [10, 13], [10, 14], [11, 14]];
// 5 Felder 25er bei 65 °C (Vorlauf 75, ohne Kunden Spreizung 20 K): 5 × 0,1395 × 55 K × 10 m / 1000 = 0,383625 kW
const VERLUST_WEG_KW = 0.383625;

/** Startdorf ohne Leitungen und ohne Stationen, mit Kessel (Muster tests/nr18-kern.test.ts). */
function leeresDorf(): { s: Spiel; z: Uhr } {
  const z = { t: T0 };
  const st = neuerSpielstand(T0);
  st.objekte = st.objekte.filter((o) => !istLeitung(o.typ));
  for (const o of st.objekte) if (o.station) { delete o.station; o.ohne_station = true; }
  const s = new Spiel(st, () => z.t);
  if (!s.stand.quelle_gewaehlt) s.ersteQuelleWaehlen('kessel');
  s.stand.geld_eur = 1_000_000;
  s.neuBerechnen();
  return { s, z };
}
const zeichne = (s: Spiel, typ: TypId): void => { for (const [x, y] of WEG) expect(s.platzieren(typ, x, y).ok).toBe(true); };
const leitungen = (s: Spiel): Objekt[] => s.stand.objekte.filter((o) => istLeitung(o.typ));
const probe = (s: Spiel): Netz => (s as unknown as { probeNetz(): Netz }).probeNetz();
function mitGebauter25er(frei: boolean): { s: Spiel; z: Uhr } {
  schalter.frei = frei;
  const d = leeresDorf();
  expect(abschnittOeffnen(d.s, d.z)).toBe(true);
  zeichne(d.s, 'd25');
  abschnittBauen(d.s, d.z);
  expect(d.s.stand.abschnitt).toBeUndefined();
  return d;
}

describe('NR30 Merkmal mit_verlust (spiel.ts Bauende, AE-NR30-2)', () => {
  it('test_nr30_bauende_setzt_merkmal: mit Freigabe bekommt jede fertige Leitung das Merkmal und verliert', () => {
    const { s } = mitGebauter25er(true);
    expect(leitungen(s)).toHaveLength(5);
    expect(leitungen(s).every((o) => o.mit_verlust === true)).toBe(true);
    expect(s.netz.verlust_kw).toBeCloseTo(VERLUST_WEG_KW, 6);
  });

  it('test_nr30_ohne_freigabe_kein_merkmal: ohne Freigabe bleibt alles wie bisher', () => {
    const { s } = mitGebauter25er(false);
    expect(leitungen(s).some((o) => 'mit_verlust' in o)).toBe(false);
    expect(s.netz.verlust_kw).toBe(0);
  });

  it('test_nr30_ersatz_setzt_merkmal: nur die getauschte Leitung, Altleitungen bleiben ohne', () => {
    const { s, z } = mitGebauter25er(false);
    schalter.frei = true;
    expect(abschnittOeffnen(s, z)).toBe(true);
    const alt = objektBei(s, 10, 11, (o) => istLeitung(o.typ))!;
    expect(s.ersatzPlanen(alt.id, 'd32')).toEqual({ ok: true });
    abschnittBauen(s, z);
    expect(alt.typ).toBe('d32');
    expect(alt.mit_verlust).toBe(true);
    expect(leitungen(s).filter((o) => o.mit_verlust).map((o) => o.id)).toEqual([alt.id]);
    // 32er bei 65 °C: 0,1599 × 55 × 10 / 1000 = 0,087945 kW
    expect(s.netz.verlust_kw).toBeCloseTo(0.087945, 6);
  });
});

describe('NR30 Randfall: Leitung auf Fluss und Bahn verliert wie jede andere', () => {
  it('test_nr30_fluss_und_bahn_verlieren: Spülbohrung und Bahnquerung bekommen am Bauende das Merkmal', () => {
    schalter.frei = true;
    const z = { t: T0 };
    const st = neuerSpielstand(T0);
    st.objekte.find((o) => o.typ === 'hz')!.stufe = 6; // Bahnquerung erst ab Stufe 6 (NR27)
    const s = new Spiel(st, () => z.t);
    if (!s.stand.quelle_gewaehlt) s.ersteQuelleWaehlen('kessel');
    s.stand.geld_eur = 1_000_000;
    expect(abschnittOeffnen(s, z)).toBe(true);
    // Ostweg ab der Heizzentrale (11|10)–(12|11) über Zeile 9 in den Fluss (19|9), (20|9);
    // Nordweg über die Hauptstraße x = 10 bis unter die Gleise (10|−2), (10|−3).
    const ost = [12, 13, 14, 15, 16, 17, 18, 19, 20].map((x): [number, number] => [x, 9]);
    const nord = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, -1, -2, -3].map((y): [number, number] => [10, y]);
    for (const [x, y] of [...ost, ...nord]) expect(s.platzieren('d25', x, y), `(${x}|${y})`).toEqual({ ok: true });
    expect(s.istFluss(19, 9) && s.istFluss(20, 9)).toBe(true);
    expect(s.istBahn(10, -2) && s.istBahn(10, -3)).toBe(true);
    expect(s.abschnittAbschliessen().ok).toBe(true);
    expect(s.materialBestellen()).toEqual({ ok: true });
    const ende = s.stand.abschnitt!.bau!.ende_ms;
    while (z.t <= ende) { z.t += 10_000; s.bis(z.t); }
    expect(s.stand.abschnitt).toBeUndefined();
    expect(leitungen(s)).toHaveLength(23);
    expect(leitungen(s).every((o) => o.mit_verlust === true)).toBe(true);
    // Jedes Feld 25er bei 65 °C: 0,1395 × 55 K × 10 m / 1000 = 0,076725 kW – auf Fluss und Gleisen genauso
    const feld = s.netz.verlust_kw_feld as ReadonlyMap<number, number>;
    for (const [x, y] of [[19, 9], [20, 9], [10, -2], [10, -3]] as const) expect(feld.get(schluessel(x, y)), `(${x}|${y})`).toBeCloseTo(0.076725, 6);
    expect(s.netz.verlust_kw).toBeCloseTo(23 * 0.076725, 6);
  });
});

describe('NR30 Probe-Netz (N2): geplante Leitungen rechnen mit Verlust, der Spielstand bleibt unverändert', () => {
  it('test_nr30_geplant_kein_verlust_im_gebauten_netz und im Probe-Netz mit Verlust', () => {
    schalter.frei = true;
    const { s, z } = leeresDorf();
    expect(abschnittOeffnen(s, z)).toBe(true);
    zeichne(s, 'd25');
    expect(s.netz.verlust_kw).toBe(0);
    expect(probe(s).verlust_kw).toBeCloseTo(VERLUST_WEG_KW, 6);
    expect(leitungen(s).some((o) => 'mit_verlust' in o)).toBe(false);
  });

  it('test_nr30_probe_ersatz_mit_verlust: geplanter Ersatz zählt im Probe-Netz mit seinem neuen Typ und Verlust', () => {
    const { s, z } = mitGebauter25er(false);
    schalter.frei = true;
    expect(abschnittOeffnen(s, z)).toBe(true);
    expect(s.ersatzPlanen(objektBei(s, 10, 11, (o) => istLeitung(o.typ))!.id, 'd32')).toEqual({ ok: true });
    expect(probe(s).verlust_kw).toBeCloseTo(0.087945, 6);
    expect(s.netz.verlust_kw).toBe(0);
  });

  it('test_nr29_baut_nichts_mit_freigabe: Probe-Netz und Vorschlag ändern den Spielstand nicht', () => {
    schalter.frei = true;
    const { s, z } = leeresDorf();
    expect(abschnittOeffnen(s, z)).toBe(true);
    zeichne(s, 'd25');
    const vorher = serialisieren(s.stand);
    for (let i = 0; i < 20; i++) { s.erreichteHaeuser(); s.bauVorschlag(11, 14); probe(s); }
    expect(serialisieren(s.stand)).toBe(vorher);
  });
});

describe('NR30 Großabnehmer-Vertrag (F2b, N1)', () => {
  /** Großwärmepumpe Stufe 1 = 45 kW, kein Kunde: frei ohne Verlust 45 kW, mit Verlust 45 − 0,383625 = 44,616375 kW. */
  function mitWaermepumpe(frei: boolean): Spiel {
    const { s } = mitGebauter25er(true);
    schalter.frei = frei;
    s.stand.innen = [{ typ: 'wpg', stufe: 1, bau: null }];
    s.neuBerechnen();
    return s;
  }
  const bad: Objekt = { id: 9999, typ: 'bad', x: 0, y: 0, stufe: 1, bau: null, kasse_eur: 0 };

  it('test_nr30_vertrag_freie_leistung: Hallenbad (45 kW) – mit Verlust fehlt freie Leistung, Text abgerundet (N1)', () => {
    const s = mitWaermepumpe(true);
    expect(s.netz.verfuegbar_kw).toBe(45);
    expect(s.netz.genutzt_kw).toBe(0);
    expect(s.vertragBedingungen(bad).fehlt).toContain('45 kW freie Leistung (frei: 44 kW)');
  });

  it('test_nr30_vertrag_ohne_verlust_ok: dieselbe Lage ohne Freigabe – freie Leistung reicht', () => {
    const s = mitWaermepumpe(false);
    expect(s.netz.verlust_kw).toBe(0);
    expect(s.vertragBedingungen(bad).fehlt.some((t) => t.includes('freie Leistung'))).toBe(false);
  });
});
