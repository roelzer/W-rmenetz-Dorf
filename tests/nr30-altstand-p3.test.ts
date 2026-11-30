import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

// NR30 P3 (Bauplan docs/bauplaene/NR25-29-30.md, P3 „Altstand bitgleich“ und speichern.ts, Prüf-Schwerpunkt 3):
// Auch MIT Freigabe ergeben die alten Stände (ohne Merkmal mit_verlust) exakt die eingefrorenen Werte aus
// tests/referenz/nr30/werte-heute.json (Tester-Vorarbeit, nie neu erzeugt). Ohne Freigabe prüft das tests/nr30-altstand.test.ts.
vi.mock('../src/core/verlust', async (orig) => ({ ...(await orig<typeof import('../src/core/verlust')>()), VERLUST_FREIGEGEBEN: true }));

import { KATALOG, istLeitung } from '../src/core/katalog';
import { Spiel } from '../src/core/spiel';
import { ladenMitBefund } from '../src/core/speichern';
import type { Spielstand } from '../src/core/typen';
import { VERLUST_FREIGEGEBEN } from '../src/core/verlust';
import { freieLeistung_kw } from '../src/core/verlust-anzeige';

interface Referenz {
  befund: string; betriebskosten_eur_min: number; genutzt_kw: number; verfuegbar_kw: number; bedarf_kw: number;
  warm: number[]; kalt: Array<[number, string]>; vertrag: Record<string, { typ: string; ok: boolean; fehlt: string[] }>;
}
const REFERENZ = JSON.parse(readFileSync(new URL('./referenz/nr30/werte-heute.json', import.meta.url), 'utf8')) as Record<string, Referenz>;
const lesen = (pfad: string): string => readFileSync(new URL(`./referenz/${pfad}`, import.meta.url), 'utf8');
function oeffnen(text: string) {
  const jetzt = (JSON.parse(text) as Spielstand).zuletzt_ms;
  const { stand, befund } = ladenMitBefund(text, jetzt);
  return { stand, befund, spiel: new Spiel(stand, () => jetzt) };
}

describe.each(Object.keys(REFERENZ))('NR30 Altstand mit Freigabe %s', (pfad) => {
  it('test_nr30_altstand_bitgleich_mit_freigabe', () => {
    expect(VERLUST_FREIGEGEBEN).toBe(true);
    const ref = REFERENZ[pfad];
    const { stand, spiel } = oeffnen(lesen(pfad));
    const n = spiel.netz;
    expect(n.verlust_kw).toBe(0);
    expect(n.verlust_zuschlag_kw).toBe(0);
    expect(n.betriebskosten_eur_min).toBe(ref.betriebskosten_eur_min);
    expect(n.genutzt_kw).toBe(ref.genutzt_kw);
    expect(n.verfuegbar_kw).toBe(ref.verfuegbar_kw);
    expect(n.bedarf_kw).toBe(ref.bedarf_kw);
    expect([...n.warm].sort((a, b) => a - b)).toEqual(ref.warm);
    expect([...n.kalt].sort((a, b) => a[0] - b[0])).toEqual(ref.kalt);
    expect(freieLeistung_kw(n)).toBe(n.verfuegbar_kw - n.genutzt_kw);
    for (const o of stand.objekte.filter((x) => KATALOG[x.typ].kategorie === 'gross')) {
      expect(spiel.vertragBedingungen(o)).toEqual({ ok: ref.vertrag[String(o.id)].ok, fehlt: ref.vertrag[String(o.id)].fehlt });
    }
  });
});

describe('NR30 Reparatur des Merkmals beim Laden (speichern.ts werteReparieren)', () => {
  it('test_nr30_reparatur_merkmal: falscher Wert oder Nicht-Leitung → still entfernt; true an einer Leitung bleibt', () => {
    const roh = JSON.parse(lesen('nr27/altstand-mitten-im-bau.json')) as { objekte: Array<Record<string, unknown>> };
    const haeuser = roh.objekte.filter((o) => o.typ === 'efh');
    const rohre = roh.objekte.filter((o) => istLeitung(o.typ as never));
    expect(haeuser.length).toBeGreaterThanOrEqual(2);
    expect(rohre.length).toBeGreaterThanOrEqual(3);
    haeuser[0].mit_verlust = 'ja';
    haeuser[1].mit_verlust = true;
    rohre[0].mit_verlust = 'ja';
    rohre[1].mit_verlust = 1;
    rohre[2].mit_verlust = true;
    const { stand, befund } = oeffnen(JSON.stringify(roh));
    expect(befund).toBe('ok'); // still: der Spieler sieht das Feld nie
    const nachId = new Map(stand.objekte.map((o) => [o.id, o]));
    for (const o of [haeuser[0], haeuser[1], rohre[0], rohre[1]]) expect('mit_verlust' in (nachId.get(o.id as number) as object), String(o.id)).toBe(false);
    expect(nachId.get(rohre[2].id as number)?.mit_verlust).toBe(true);
  });
});
