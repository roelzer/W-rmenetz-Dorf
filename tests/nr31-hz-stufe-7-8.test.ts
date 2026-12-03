import { describe, expect, it, vi } from 'vitest';
import { DACH_PV, HZ_ZIELE, KATALOG, KONSTANTEN } from '../src/core/katalog';
import { Spiel, neuerSpielstand } from '../src/core/spiel';
import { neu, quelle } from './hilfen';

// NR31: Heizzentrale Stufe 7 und 8 (Spielwerte, Simon 2026-12-02 bestätigt). Erwartete Werte stehen in Simons Bestätigung,
// nicht in einer eigenen Rechnung. Welche Fehler machen diese Tests rot?
// - Tabellen nicht verlängert (Plätze, Kosten, Bauzeit, Ziele, PV-Dach) → Ausbau oder Anzeige fällt auf 0 / ‚undefined‘.
// - Neubaugebiet-Auslöser hängt an der Höchststufe → Neubaugebiet erst auf Stufe 8 oder nie.
// - Meldung „ab nächster Stufe“ auf Stufe 6/7, obwohl die Grenze nie mehr steigt.

const T0 = 1_000_000;
function spiel(stufe: number, uhr = { t: T0 }): Spiel {
  const s = neuerSpielstand(T0);
  s.objekte.find((o) => o.typ === 'hz')!.stufe = stufe;
  s.geld_eur = 1_000_000; s.taler = 10_000;
  return new Spiel(s, () => uhr.t);
}

describe('NR31 Werte', () => {
  it('test_nr31_1_werte: Plätze, Kosten, Bauzeit, Ziele, PV, Konstanten', () => {
    expect([6, 7].map((i) => KATALOG.hz.plaetze![i])).toEqual([8, 8]); // Simon 2026-12-03: keine weiteren Plätze
    // die Tabelle trägt Simons Werte ohne den Spielfaktor (KONSTANTEN.kosten_faktor, wie alle Kosten im Katalog)
    expect([6, 7].map((i) => KATALOG.hz.kosten_eur![i])).toEqual([40000, 60000].map((k) => Math.round(k * KONSTANTEN.kosten_faktor)));
    expect([6, 7].map((i) => KATALOG.hz.bauzeit_s![i])).toEqual([800, 1000]);
    expect(HZ_ZIELE.filter((z) => z.stufe >= 7)).toEqual([{ stufe: 7, anschluesse: 19, absatz_kw: 350, spreizung_k: 30 }, { stufe: 8, anschluesse: 24, absatz_kw: 450, spreizung_k: 30 }]);
    expect(DACH_PV.kw_je_stufe.slice(5)).toEqual([75, 75, 75]);
    expect(KONSTANTEN.heizzentrale_hoechststufe).toBe(8);
    expect(KONSTANTEN.neubaugebiet_ab_hz_stufe).toBe(6);
  });

  it('test_nr31_1_ziele_auf_stufe6: die Ziele für Stufe 7 erscheinen', () => {
    const z = spiel(6).hzZiele();
    expect(z.map((x) => x.soll)).toEqual([19, 350, 30]);
  });
});

describe('NR31 Ausbau', () => {
  function ausbauBereit(stufe: number): { sp: Spiel; hz: ReturnType<typeof neu>; uhr: { t: number } } {
    const uhr = { t: T0 };
    const stand = neuerSpielstand(T0);
    const hz = neu('hz', 10, 10, { stufe });
    stand.objekte = [hz, neu('huette', 2, 2)];
    stand.naechste_id = Math.max(...stand.objekte.map((o) => o.id)) + 1;
    stand.innen = [quelle('kessel', 5)];
    stand.geld_eur = 100_000_000; stand.neubaugebiet = true;
    const sp = new Spiel(stand, () => uhr.t);
    return { sp, hz, uhr };
  }

  it('test_nr31_1_ausbau_bis_8: 6→7 kostet 40.000 € (× Kostenfaktor), dauert 800 s × Faktor; 7→8 60.000 € / 1.000 s; Höchststufe 8', () => {
    const { sp, hz, uhr } = ausbauBereit(6);
    vi.spyOn(sp, 'hzZiele').mockReturnValue([]);
    const geld = sp.stand.geld_eur;
    expect(sp.ausbauen(hz.id).ok).toBe(true);
    expect(geld - sp.stand.geld_eur).toBe(Math.round(40000 * KONSTANTEN.kosten_faktor));
    expect(hz.bau!.ende_ms - hz.bau!.start_ms).toBe(800 * KONSTANTEN.bauzeit_faktor * 1000);
    uhr.t = hz.bau!.ende_ms; sp.bis(uhr.t);
    expect(hz.stufe).toBe(7);
    expect(sp.maxStufe(hz)).toBe(8);
    const geld2 = sp.stand.geld_eur;
    expect(sp.ausbauen(hz.id).ok).toBe(true);
    expect(geld2 - sp.stand.geld_eur).toBe(Math.round(60000 * KONSTANTEN.kosten_faktor));
    expect(hz.bau!.ende_ms - hz.bau!.start_ms).toBe(1000 * KONSTANTEN.bauzeit_faktor * 1000);
    uhr.t = hz.bau!.ende_ms; sp.bis(uhr.t);
    expect(hz.stufe).toBe(8);
    expect(sp.ausbauen(hz.id)).toEqual({ ok: false, hinweis: 'Höchste Stufe' });
    expect(sp.dachPvLeistung_kw()).toBe(75);
  });

  it('test_nr31_4_neubaugebiet_bleibt_bei_stufe6: Ausbau 6→7 erzeugt kein zweites Neubaugebiet; Stufe 7 ohne Neubaugebiet bekommt es beim Laden, Stufe 5 nicht', () => {
    const { sp, hz, uhr } = ausbauBereit(6);
    vi.spyOn(sp, 'hzZiele').mockReturnValue([]);
    const n = sp.stand.objekte.length;
    expect(sp.ausbauen(hz.id).ok).toBe(true);
    uhr.t = hz.bau!.ende_ms; sp.bis(uhr.t);
    expect(sp.stand.objekte.length).toBe(n);
    const s7 = neuerSpielstand(T0); s7.objekte.find((o) => o.typ === 'hz')!.stufe = 7;
    expect(new Spiel(s7, () => T0).stand.neubaugebiet).toBe(true);
    const s5 = neuerSpielstand(T0); s5.objekte.find((o) => o.typ === 'hz')!.stufe = 5;
    expect(new Spiel(s5, () => T0).stand.neubaugebiet).toBeFalsy();
  });
});

describe('NR31 Meldung bei voller Grenze', () => {
  it('test_nr31_3_grenze_steigt_ab: kleinste höhere Stufe oder null', () => {
    expect(spiel(5).grenzeSteigtAb('d25')).toBe(6);
    expect(spiel(6).grenzeSteigtAb('d25')).toBeNull();
    expect(spiel(3).grenzeSteigtAb('puffer')).toBe(5);
    for (const t of ['d25', 'puffer', 'baum'] as const) expect(spiel(8).grenzeSteigtAb(t)).toBeNull();
  });

  it('test_nr31_3_meldung: Baum auf Stufe 1 „ab Heizzentrale Stufe n“, auf Stufe 6 „Höchstzahl“', () => {
    const fuellen = (sp: Spiel): void => { for (let i = 0; i < sp.grenze('baum'); i++) sp.stand.objekte.push({ id: sp.stand.naechste_id++, typ: 'baum', x: 0, y: 100 + i, stufe: 1, bau: null, kasse_eur: 0 }); };
    const sp = spiel(1); fuellen(sp);
    const ab = sp.grenzeSteigtAb('baum');
    expect(ab).not.toBeNull();
    expect(sp.platzieren('baum', 10, 1).hinweis).toBe(ab === 2 ? 'Mehr Baum ab der nächsten Heizzentralen-Stufe' : `Mehr Baum ab Heizzentrale Stufe ${ab}`);
  });
});

describe('NR31 Designer-Mängel Heizhaus', () => {
  it('test_nr31_designer_texte_und_grenzen: Quelltext begrenzt Schlote auf 6, Sterne eng, kein doppeltes „Höchste Stufe“ für HZ, Text bei Stufe 8', async () => {
    const { readFileSync } = await import('node:fs');
    const geb = readFileSync('src/render/gebaeude.ts', 'utf8'), kon = readFileSync('src/ui/kontext.ts', 'utf8');
    expect(geb).toContain('Math.min(nk, 6)');
    expect(geb).toContain('Math.min(0.1, 0.62 / Math.max(1, lv))');
    expect(kon).toContain("o.typ !== 'hz'");
    expect(kon).toContain('verkaufe eine Anlage, um eine andere einzubauen');
  });
});

describe('NR31 größere Anlagen statt mehr Plätze', () => {
  it('test_nr31_groessere_modelle: Modell 6/7 je Wärmeerzeuger ab Heizzentrale Stufe 7/8, Tabellen gleich lang', async () => {
    const { erzeugerAbStufe } = await import('../src/core/freischaltung');
    for (const t of ['kessel', 'wpg', 'ptk', 'pellet', 'gas', 'bhkw'] as const) {
      const D = KATALOG[t];
      expect([D.leistung_kw!.length, D.kosten_eur!.length, D.bauzeit_s!.length, D.grenze!.length]).toEqual([7, 7, 7, 7]);
      expect(D.leistung_kw![5]).toBeGreaterThan(D.leistung_kw![4]);
      expect(D.leistung_kw![6]).toBeGreaterThan(D.leistung_kw![5]);
      expect([erzeugerAbStufe(t, 5), erzeugerAbStufe(t, 6), erzeugerAbStufe(t, 7)]).toEqual([6, 7, 8]);
    }
  });
});
