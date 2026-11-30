// NR30 Tester-Vorarbeit vor P3 (Bauplan docs/bauplaene/NR25-29-30.md, Nachtrag N4 „Altstand-bitgleich“, Prüf-Schwerpunkt 3):
// Alte Spielstände (Format Version 2 und 3) ergeben nach P3 dieselben Zahlen wie heute – Betriebskosten, genutzte,
// verfügbare und benötigte Leistung, warme/kalte Häuser samt Grund und die Bedingungen für jeden Großabnehmer-Vertrag.
// Orakel: tests/referenz/nr30/werte-heute.json, einmal mit dem Code-Stand 7c6a52b erzeugt (siehe LIESMICH.md).
// Die Werte werden nie neu erzeugt und nie angepasst; Zahlen werden mit toBe verglichen (bitgleich, keine Toleranz).
// Rot nach P3 heißt: Bitgleichheit gebrochen → Eskalation laut Bauplan P3 (stoppen), nicht die Werte ändern.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KATALOG } from '../src/core/katalog';
import { Spiel } from '../src/core/spiel';
import { ladenMitBefund } from '../src/core/speichern';
import type { Spielstand } from '../src/core/typen';

interface Referenz {
  befund: string;
  betriebskosten_eur_min: number;
  genutzt_kw: number;
  verfuegbar_kw: number;
  bedarf_kw: number;
  warm: number[];
  kalt: Array<[number, string]>;
  vertrag: Record<string, { typ: string; ok: boolean; fehlt: string[] }>;
}

const REFERENZ = JSON.parse(
  readFileSync(new URL('./referenz/nr30/werte-heute.json', import.meta.url), 'utf8'),
) as Record<string, Referenz>;

const lesen = (pfad: string): string => readFileSync(new URL(`./referenz/${pfad}`, import.meta.url), 'utf8');

/** Lädt den Stand wie das Spiel (ladenMitBefund → Spiel) mit der gespeicherten Uhrzeit als „jetzt“ (keine echte Uhr). */
function oeffnen(pfad: string) {
  const text = lesen(pfad);
  const jetzt = (JSON.parse(text) as Spielstand).zuletzt_ms;
  const { stand, befund } = ladenMitBefund(text, jetzt);
  const spiel = new Spiel(stand, () => jetzt);
  return { stand, befund, spiel };
}

const STAENDE = [
  'nr27/altstand-stufe6-layout3.json',
  'nr27/altstand-mitten-im-bau.json',
  'nr30/altstand-v3-grossnetz.json',
  'nr30/altstand-v2-grossnetz.json',
  'nr30/altstand-v3-knapp.json',
];

describe('NR30 Referenzdatei vollständig', () => {
  it('test_nr30_altstand_referenz_hat_genau_die_fuenf_staende', () => {
    expect(Object.keys(REFERENZ).sort()).toEqual([...STAENDE].sort());
  });
});

describe.each(STAENDE)('NR30 Altstand %s', (pfad) => {
  const ref = REFERENZ[pfad];

  it('test_nr30_altstand_laedt_mit_gleichem_befund', () => {
    expect(oeffnen(pfad).befund).toBe(ref.befund);
  });

  it('test_nr30_altstand_betriebskosten_bitgleich', () => {
    expect(oeffnen(pfad).spiel.netz.betriebskosten_eur_min).toBe(ref.betriebskosten_eur_min);
  });

  it('test_nr30_altstand_genutzt_verfuegbar_bedarf_bitgleich', () => {
    const n = oeffnen(pfad).spiel.netz;
    expect(n.genutzt_kw).toBe(ref.genutzt_kw);
    expect(n.verfuegbar_kw).toBe(ref.verfuegbar_kw);
    expect(n.bedarf_kw).toBe(ref.bedarf_kw);
  });

  it('test_nr30_altstand_warm_und_kalt_mit_grund_gleich', () => {
    const n = oeffnen(pfad).spiel.netz;
    expect([...n.warm].sort((a, b) => a - b)).toEqual(ref.warm);
    expect([...n.kalt].sort((a, b) => a[0] - b[0])).toEqual(ref.kalt);
  });

  it('test_nr30_altstand_grossabnehmer_bedingungen_gleich', () => {
    const { stand, spiel } = oeffnen(pfad);
    const gross = stand.objekte.filter((o) => KATALOG[o.typ].kategorie === 'gross');
    expect(gross.map((o) => String(o.id)).sort()).toEqual(Object.keys(ref.vertrag).sort());
    for (const o of gross) {
      const r = ref.vertrag[String(o.id)];
      expect(o.typ).toBe(r.typ);
      expect(spiel.vertragBedingungen(o)).toEqual({ ok: r.ok, fehlt: r.fehlt });
    }
  });
});

// Was die neuen Stände absichern sollen – damit niemand sie unbemerkt durch einen schwächeren Stand ersetzt.
describe('NR30 Inhalt der eingefrorenen Großnetz-Stände', () => {
  it('test_nr30_altstand_v2_datei_ist_wirklich_format_2', () => {
    const roh = JSON.parse(lesen('nr30/altstand-v2-grossnetz.json')) as { version: number; preisstufe: number };
    expect(roh.version).toBe(2);
    expect(roh.preisstufe).toBe(1);
    // Version 2 → 3: alte Stufe 1 = 12 ct/kWh, neue Skala 7–15 ct → Stufe 12 − 7 = 5
    const { stand, befund } = oeffnen('nr30/altstand-v2-grossnetz.json');
    expect(befund).toBe('migriert');
    expect(stand.preisstufe).toBe(5);
  });

  it('test_nr30_altstand_grossnetz_deckt_alle_faelle_ab', () => {
    const { stand, spiel } = oeffnen('nr30/altstand-v3-grossnetz.json');
    const n = spiel.netz;
    const gruende = new Set(n.kalt.values());
    expect(gruende.has('leitung')).toBe(true); // dünne d25-Leitung
    expect(gruende.has('waerme')).toBe(true); // Hallenbad mit Vertrag, Quelle reicht nicht
    expect(n.warm.size).toBeGreaterThanOrEqual(5);
    expect(stand.vorlauf_c).toBe(65); // Vorlauf-Ersparnis wirkt (Start 75 °C)
    expect(stand.objekte.find((o) => o.typ === 'gewerbe')?.zustand).toBe('vertrag'); // Abwärme in der Einsatzreihenfolge
    expect(stand.innen.some((k) => k.bau && k.bau.ende_ms > stand.zuletzt_ms)).toBe(true); // Quelle im Bau zählt nicht
    expect(stand.objekte.filter((o) => /^d\d+$/.test(o.typ)).every((o) => !('mit_verlust' in o))).toBe(true);
  });

  it('test_nr30_altstand_grossnetz_betriebskosten_von_hand', () => {
    // Herleitung aus dem Katalog: genutzt 90 kW (7 warme Häuser; Wert aus dem Referenzlauf übernommen, nicht von Hand
    // je Haus nachgerechnet); verfügbar 120 kW =
    // Hackschnitzelkessel Modell 1 60 kW + Abwärme Sägewerk 60 kW (Großwärmepumpe noch im Bau).
    // Einsatzreihenfolge: Abwärme 60 kW × 0,1 €/(kW·min) = 6 €; Rest 30 kW Kessel × 0,4 = 12 €; Summe 18 €/min.
    // Vorlauf 65 statt 75 °C: × (1 − 10 × 0,012) = × 0,88 → 15,84 €/min. Freie Leistung 120 − 90 = 30 kW.
    const n = oeffnen('nr30/altstand-v3-grossnetz.json').spiel.netz;
    expect(n.genutzt_kw).toBe(90);
    expect(n.verfuegbar_kw).toBe(120);
    expect(n.betriebskosten_eur_min).toBeCloseTo(15.84, 10);
    expect(REFERENZ['nr30/altstand-v3-grossnetz.json'].vertrag['46'].fehlt).toEqual(['45 kW freie Leistung (frei: 30 kW)']);
  });

  it('test_nr30_altstand_knapp_letzter_kunde_fuellt_quelle_genau', () => {
    // Grenzfall „Quelle reicht genau“: Power-to-Heat Modell 2 (75 kW) + Abwärme Sägewerk 60 kW = 135 kW; die 7 Häuser
    // (90 kW) und das Hallenbad (45 kW laut Vertragsbedingung) brauchen zusammen genau 135 kW → Hallenbad noch warm, frei 0 kW.
    // Kosten: Abwärme 60 × 0,1 = 6 €; Power-to-Heat 75 × 0,9 = 67,5 € (ohne PV Faktor 1); 73,5 × 0,88 (Vorlauf 65) = 64,68 €/min.
    const { stand, spiel } = oeffnen('nr30/altstand-v3-knapp.json');
    const n = spiel.netz;
    const bad = stand.objekte.find((o) => o.typ === 'bad')!;
    expect(n.verfuegbar_kw).toBe(135);
    expect(n.genutzt_kw).toBe(n.verfuegbar_kw);
    expect(n.warm.has(bad.id)).toBe(true);
    expect(n.betriebskosten_eur_min).toBeCloseTo(64.68, 10);
    expect(spiel.vertragBedingungen(bad).fehlt).toContain('45 kW freie Leistung (frei: 0 kW)');
  });

  it('test_nr30_altstand_mitten_im_bau_betriebskosten_von_hand', () => {
    // 16 kW (Haus 19) aus dem Hackschnitzelkessel × 0,4 €/(kW·min), Vorlauf auf Start 75 °C → Faktor 1 → 6,4 €/min.
    expect(REFERENZ['nr27/altstand-mitten-im-bau.json'].betriebskosten_eur_min).toBeCloseTo(6.4, 10);
    expect(REFERENZ['nr27/altstand-mitten-im-bau.json'].genutzt_kw).toBe(16);
  });
});
