import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DACH_PV, HZ_ZIELE, KATALOG, KONSTANTEN } from '../../src/core/katalog';
import { FREISCHALTUNGEN } from '../../src/core/freischaltung';

/**
 * NR31 Heizzentrale Stufe 7 und 8 – Architekturregeln (Bauplan docs/bauplaene/NR31-hz-stufe-7-8.md, docs/ARCHITEKTUR.md):
 *   AE-NR31-1  „Höchststufe der Heizzentrale“ (KONSTANTEN.heizzentrale_hoechststufe) und „ab dieser Stufe entsteht das
 *              Neubaugebiet Süd“ (KONSTANTEN.neubaugebiet_ab_hz_stufe) sind zwei getrennte Werte. Wo neubaugebietAnlegen(
 *              aufgerufen wird, entscheidet nur neubaugebiet_ab_hz_stufe – sonst entsteht das Neubaugebiet erst auf der
 *              neuen Höchststufe und Altstände auf Stufe 6/7 verlieren es. Greift, sobald neubaugebiet_ab_hz_stufe existiert.
 *   AE-NR31-2  Jede Tabelle, die mit der Heizzentralen-Stufe ohne Begrenzung gelesen wird (hz.kosten_eur, hz.bauzeit_s,
 *              hz.plaetze, hz.grenze, DACH_PV.kw_je_stufe), hat genau einen Eintrag je Stufe; HZ_ZIELE nennt jede Stufe
 *              2 … Höchststufe genau einmal. Fehlt ein Eintrag, liest das Spiel `undefined` (z. B. PV-Dach 0 kWp, Heizhaus
 *              ohne Platzgrenze). Stückzahl-Grenzen anderer Typen (`grenze(t)`) sind bewusst kürzer: grenze() begrenzt den Index.
 *   AE-NR31-3  Die Erzeuger-Leiter (erzeugerAbStufe in src/core/freischaltung.ts) endet weiter bei Stufe 6 und hängt nicht
 *              an der Höchststufe – sonst rutschen große Modelle in Altständen auf Stufe 7/8.
 * Liest Dateien und die reinen Datentabellen des Kerns; führt keinen Spielablauf aus.
 */

function dateien(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? dateien(p) : p.endsWith('.ts') ? [p] : [];
  });
}
const ohneKommentare = (t: string): string => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

const HOECHST = KONSTANTEN.heizzentrale_hoechststufe;
const K = KONSTANTEN as unknown as Record<string, unknown>;
const NEUBAU_KONSTANTE = 'neubaugebiet_ab_hz_stufe';
const neubauKonstanteDa = typeof K[NEUBAU_KONSTANTE] === 'number';

describe('NR31 Stufen der Heizzentrale: Tabellen, Neubaugebiet-Auslöser, Erzeuger-Leiter', { timeout: 30000 }, () => {
  it('AE-NR31-2: jede Stufen-Tabelle der Heizzentrale hat genau einen Eintrag je Stufe', () => {
    const hz = KATALOG.hz;
    const tabellen: Record<string, readonly number[] | undefined> = {
      'KATALOG.hz.kosten_eur': hz.kosten_eur,
      'KATALOG.hz.bauzeit_s': hz.bauzeit_s,
      'KATALOG.hz.plaetze': hz.plaetze,
      'KATALOG.hz.grenze': hz.grenze,
      'DACH_PV.kw_je_stufe': DACH_PV.kw_je_stufe,
    };
    for (const [name, werte] of Object.entries(tabellen)) {
      expect(werte?.length,
        `AE-NR31-2: ${name} hat ${werte?.length ?? 0} Einträge, die Höchststufe ist ${HOECHST}. ` +
        `Erlaubter Weg: in src/core/katalog.ts genau einen Eintrag je Stufe 1 … ${HOECHST} eintragen (Spielwert als PLATZHALTER kennzeichnen).`,
      ).toBe(HOECHST);
      for (const w of werte ?? []) expect(Number.isFinite(w), `AE-NR31-2: ${name} enthält keinen Zahlenwert`).toBe(true);
    }
  });

  it('AE-NR31-2: HZ_ZIELE nennt jede Ausbaustufe 2 … Höchststufe genau einmal, aufsteigend', () => {
    const soll = Array.from({ length: HOECHST - 1 }, (_, i) => i + 2);
    expect(HZ_ZIELE.map((z) => z.stufe),
      `AE-NR31-2: HZ_ZIELE muss die Stufen ${soll.join(', ')} enthalten (ohne Ziel für die nächste Stufe zeigt das Spiel „Höchste Stufe erreicht“ zu früh, ` +
      'mit Ziel über der Höchststufe einen Ausbau, den maxStufe sperrt). Erlaubter Weg: Ziel in src/core/katalog.ts ergänzen.',
    ).toEqual(soll);
  });

  it('AE-NR31-3: die Erzeuger-Leiter in src/core/freischaltung.ts hängt nicht an der Höchststufe der Heizzentrale', () => {
    const text = ohneKommentare(readFileSync(join('src', 'core', 'freischaltung.ts'), 'utf8'));
    expect(text,
      'AE-NR31-3: freischaltung.ts → KONSTANTEN.heizzentrale_hoechststufe ist verboten. Die Erzeuger-Modelle sind bis Stufe 6 frei ' +
      '(erzeugerAbStufe); mit der Höchststufe würden sie in Altständen auf Stufe 7/8 rutschen. Erlaubter Weg: die Zahl 6 dort stehen lassen.',
    ).not.toMatch(/\bheizzentrale_hoechststufe\b/);
  });

  if (!neubauKonstanteDa) {
    it('AE-NR31-1 greift, sobald KONSTANTEN.neubaugebiet_ab_hz_stufe existiert (Paket NR31-P1)', () => {
      expect(typeof HOECHST).toBe('number');
    });
    return;
  }

  it('AE-NR31-1: neubaugebiet_ab_hz_stufe und die Freischalt-Tabelle („neubaugebiet“) nennen dieselbe Stufe', () => {
    expect(K[NEUBAU_KONSTANTE],
      'AE-NR31-1: KONSTANTEN.neubaugebiet_ab_hz_stufe (Auslöser in spiel.ts) und FREISCHALTUNGEN.neubaugebiet (Meldung „Neu ab Stufe …“) ' +
      'müssen gleich sein. Erlaubter Weg: beide Werte gemeinsam ändern.',
    ).toBe(FREISCHALTUNGEN.neubaugebiet);
  });

  it('AE-NR31-1: das Neubaugebiet entsteht nie an der Höchststufe, sondern an neubaugebiet_ab_hz_stufe', () => {
    const verstoesse: string[] = [];
    let aufrufe = 0;
    for (const f of dateien('src')) {
      const zeilen = ohneKommentare(readFileSync(f, 'utf8')).split('\n');
      zeilen.forEach((z, i) => {
        if (!/\bneubaugebietAnlegen\(/.test(z) || /\bfunction\s+neubaugebietAnlegen\b/.test(z)) return;
        aufrufe++;
        const fenster = zeilen.slice(Math.max(0, i - 3), i + 1).join('\n');
        if (/\bheizzentrale_hoechststufe\b/.test(fenster) || !/\bneubaugebiet_ab_hz_stufe\b/.test(fenster)) {
          verstoesse.push(`${f}:${i + 1}`);
        }
      });
    }
    expect(aufrufe, 'AE-NR31-1: kein Aufruf von neubaugebietAnlegen( gefunden – Regel prüft nichts mehr').toBeGreaterThan(0);
    expect(verstoesse,
      'AE-NR31-1: Aufruf von neubaugebietAnlegen( ohne KONSTANTEN.neubaugebiet_ab_hz_stufe in der Bedingung (höchstens 3 Zeilen davor) ' +
      'oder mit heizzentrale_hoechststufe (von Neubaugebiet → Höchststufe verboten). Erlaubter Weg: ' +
      '`if (stufe >= KONSTANTEN.neubaugebiet_ab_hz_stufe …) neubaugebietAnlegen(…)`.',
    ).toEqual([]);
  });

  it('AE-NR31-1: src/core/neubaugebiet.ts kennt die Höchststufe der Heizzentrale nicht', () => {
    const text = ohneKommentare(readFileSync(join('src', 'core', 'neubaugebiet.ts'), 'utf8'));
    expect(text, 'AE-NR31-1: neubaugebiet.ts → heizzentrale_hoechststufe verboten; Auslöser ist neubaugebiet_ab_hz_stufe (in spiel.ts).')
      .not.toMatch(/\bheizzentrale_hoechststufe\b/);
  });
});
