import { describe, expect, it } from 'vitest';
import { bauVorschlagText } from '../src/core/bauvorschlag-text';
import type { BauVorschlag } from '../src/core/bauvorschlag';
import type { TypId } from '../src/core/katalog';

// NR29 Kennzeile (Bauplan NR25-29-30 P4, Nachtrag N9). Wortlaut verbindlich aus
// docs/pruefberichte/20261130-fachpruefer-texte-nr25-29-30.md (K1–K6), von Hand abgeschrieben, nicht aus dem Code.
type V = BauVorschlag & { frei_ab_stufe: Map<TypId, number> };
const v = (haeuser: number, teil: Partial<V> = {}): V => ({
  felder: [], haeuser: Array.from({ length: haeuser }, (_, i) => i + 1), zuleitung_reicht: true, gekuerzt: false,
  frei_ab_stufe: new Map(), ...teil,
});

describe('NR29 Kennzeile des Bauvorschlags', () => {
  it('test_nr29_text_null_leer (K1): kein Vorschlag → keine Kennzeile', () => {
    expect(bauVorschlagText(null)).toEqual({ zeile: '', warnung: null });
  });
  it('test_nr29_text_einzahl_mehrzahl (K2): 1 Haus / n Häuser bis zum Strangende', () => {
    expect(bauVorschlagText(v(1))).toEqual({ zeile: 'Vorschlag: 1 Haus bis zum Strangende', warnung: null });
    expect(bauVorschlagText(v(2)).zeile).toBe('Vorschlag: 2 Häuser bis zum Strangende');
  });
  it('K3/K6: gekürzt → „gekürzt“ in der Zeile, ohne Haus „Stück Richtung nächstes Haus“, Warnung Leitungsgrenze', () => {
    const w = 'Mehr Leitungen lässt die Heizzentrale nicht zu.';
    expect(bauVorschlagText(v(1, { gekuerzt: true }))).toEqual({ zeile: 'Vorschlag: 1 Haus, gekürzt', warnung: w });
    expect(bauVorschlagText(v(3, { gekuerzt: true }))).toEqual({ zeile: 'Vorschlag: 3 Häuser, gekürzt', warnung: w });
    expect(bauVorschlagText(v(0, { gekuerzt: true }))).toEqual({ zeile: 'Vorschlag: Stück Richtung nächstes Haus', warnung: w });
  });
  it('K5: gesperrte Größe → „{Name} gibt es ab Heizzentrale Stufe {N}.“ mit der höchsten Stufe, vor „gekürzt“', () => {
    const frei_ab_stufe = new Map<TypId, number>([['d40', 3], ['d63', 4]]);
    expect(bauVorschlagText(v(2, { frei_ab_stufe, gekuerzt: true })).warnung).toBe('63er-Leitung gibt es ab Heizzentrale Stufe 4.');
  });
  it('test_nr29_text_zuleitung_vor_stufe (K4): beide Warnungen zutreffend → nur die Zuleitung', () => {
    const frei_ab_stufe = new Map<TypId, number>([['d63', 4]]);
    expect(bauVorschlagText(v(2, { frei_ab_stufe, zuleitung_reicht: false, gekuerzt: true })).warnung)
      .toBe('Die Leitung zur Heizzentrale ist zu dünn – erst ersetzen.');
  });
  it('test_nr29_text_laenge: Zeile ≤ 40, Warnung ≤ 60 Zeichen (n = 30, längster Leitungsname)', () => {
    expect(bauVorschlagText(v(30)).zeile.length).toBeLessThanOrEqual(40);
    expect(bauVorschlagText(v(0, { gekuerzt: true })).zeile.length).toBeLessThanOrEqual(40);
    const lang = bauVorschlagText(v(30, { frei_ab_stufe: new Map<TypId, number>([['d160', 6]]) })).warnung as string;
    expect(lang).toBe('160er-Leitung gibt es ab Heizzentrale Stufe 6.');
    expect(lang.length).toBeLessThanOrEqual(60);
    expect((bauVorschlagText(v(1, { zuleitung_reicht: false })).warnung as string).length).toBeLessThanOrEqual(60);
  });
});
