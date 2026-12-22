/** Spielplan 22.12.2026: V1 Ton, V2 Belebung, V3 Dorfgeschichten, V4 Installationshinweis. */
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { AUFTRAEGE, DORFZIEL_TALER, pruefeAuftraege } from '../src/core/auftraege';
import { KATALOG } from '../src/core/katalog';
import { ORTE } from '../src/core/orte';
import { ladenMitBefund, serialisieren } from '../src/core/speichern';
import { Spiel } from '../src/core/spiel';
import { neuerSpielstand } from '../src/core/start';
import { anzahlSpaziergaenger, spaziergaenger, voegel } from '../src/render/belebung';
import { einstellungenLesen, einstellungenSchreiben, tonAn } from '../src/ui/einstellungen';
import { KLAENGE, SPERRE_MS, TonSpieler, ereignisAnlass, tonAnlaesse, tonBild, type TonBild } from '../src/ui/ton';

const T0 = 1_000_000;
const neu = (): Spiel => new Spiel(neuerSpielstand(T0), () => T0);
const alleErledigt = (s: Spiel): void => { for (const a of AUFTRAEGE) s.stand.erledigt[a.id] = true; };

function audioAttrappe() {
  const gestartet: number[] = [];
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
  const ctx = {
    state: 'running', currentTime: 0, destination: {}, resume: async () => {},
    createOscillator: () => { const o = { type: '', frequency: param(), connect: vi.fn(), start: () => gestartet.push(o.frequency.value), stop: vi.fn() }; return o; },
    createGain: () => ({ gain: param(), connect: vi.fn() }),
  };
  return { ctx: ctx as unknown as AudioContext, gestartet };
}

describe('V1 Ton', () => {
  it('jeder Anlass löst genau seinen Klang aus', () => {
    for (const [anlass, noten] of Object.entries(KLAENGE)) {
      const a = audioAttrappe(), t = new TonSpieler(() => a.ctx, true, () => 0);
      t.entsperren();
      t.spielen(anlass as keyof typeof KLAENGE);
      expect(a.gestartet).toEqual(noten.map((n) => n.hz));
    }
    expect(new Set(Object.values(KLAENGE).map((n) => JSON.stringify(n))).size).toBe(6);
  });
  it('„Ton aus“ bleibt still, vor der ersten Berührung auch', () => {
    const a = audioAttrappe();
    const aus = new TonSpieler(() => a.ctx, false);
    aus.entsperren(); aus.spielen('warm');
    new TonSpieler(() => a.ctx, true).spielen('warm');
    expect(a.gestartet).toEqual([]);
  });
  it('„Ton aus“ gilt auch nach dem Neuladen', () => {
    const speicher = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => speicher.get(k) ?? null, setItem: (k: string, v: string) => void speicher.set(k, v) });
    expect(tonAn(einstellungenLesen())).toBe(true);
    einstellungenSchreiben({ ...einstellungenLesen(), ton: false });
    expect(tonAn(einstellungenLesen())).toBe(false);
    vi.unstubAllGlobals();
  });
  it('ohne Audio-Unterstützung kein Fehler', () => {
    for (const fabrik of [() => null, () => { throw new Error('kein Audio'); }]) {
      const t = new TonSpieler(fabrik as () => AudioContext | null, true);
      expect(() => { t.entsperren(); t.spielen('tippen'); }).not.toThrow();
    }
  });
  it('derselbe Klang nicht mehrfach im selben Augenblick', () => {
    const a = audioAttrappe();
    let ms = 0;
    const t = new TonSpieler(() => a.ctx, true, () => ms);
    t.entsperren(); t.spielen('tippen'); t.spielen('tippen');
    ms = SPERRE_MS; t.spielen('tippen');
    expect(a.gestartet).toHaveLength(2);
  });
  it('erkennt Bauen, Haus warm, Abrechnung, Auftrag und Warnung', () => {
    const v: TonBild = { warm: new Set([1]), objekte: 5, monat: 3, auftraege: 2 };
    expect(tonAnlaesse(v, v)).toEqual([]);
    expect(tonAnlaesse(v, { warm: new Set([1, 2]), objekte: 6, monat: 4, auftraege: 3 })).toEqual(['bauen', 'warm', 'abrechnung', 'auftrag']);
    expect(ereignisAnlass({ art: 'engstelle', felder: [] })).toBe('warnung');
    expect(ereignisAnlass({ art: 'funken', objekt_id: 'heizzentrale' })).toBe('bauen');
  });
  it('das erste Dorfziel zählt nicht als geschaffter Auftrag', () => {
    const s = neu(); alleErledigt(s);
    const vorher = tonBild(s);
    pruefeAuftraege(s);
    expect(tonBild(s).auftraege).toBe(vorher.auftraege);
  });
});

describe('V2 Belebung', () => {
  it('ohne warmes Haus höchstens 2 Personen, mit vielen höchstens 10', () => {
    expect(anzahlSpaziergaenger(0)).toBe(2);
    expect(anzahlSpaziergaenger(3)).toBe(5);
    expect(anzahlSpaziergaenger(99)).toBe(10);
  });
  it('läuft nie über Fluss oder belegte Felder und bleibt auf der Straße', () => {
    const ort = ORTE[0];
    const fluss = new Set(ort.fluss.map(([x, y]) => `${x},${y}`));
    const frei = new Set(ort.strassen.map(([x, y]) => `${x},${y}`).filter((k) => !fluss.has(k)));
    for (let t = 0; t < 900; t += 0.7) {
      for (const p of spaziergaenger(ort.strassen, fluss, t, 10)) {
        const feld = `${Math.round(p.x)},${Math.round(p.y)}`;
        expect(frei.has(feld), `${feld} bei ${t}`).toBe(true);
      }
    }
  });
  it('betritt kein belegtes Straßenfeld', () => {
    const tabu = new Set(ORTE[0].strassen.filter((_, i) => i % 7 === 0).map(([x, y]) => `${x},${y}`));
    for (let t = 0; t < 300; t += 0.9) for (const p of spaziergaenger(ORTE[0].strassen, tabu, t, 10)) expect(tabu.has(`${Math.round(p.x)},${Math.round(p.y)}`)).toBe(false);
  });
  it('verträgt eine Bildzeit knapp unter null (erstes Bild)', () => {
    expect(() => spaziergaenger(ORTE[0].strassen, new Set(), -0.004, 10)).not.toThrow();
  });
  it('Vögel nur gelegentlich', () => {
    let mit = 0;
    for (let t = 0; t < 400; t++) if (voegel(t, 844, 390).length) mit++;
    expect(mit).toBeGreaterThan(0);
    expect(mit).toBeLessThan(100);
  });
});

describe('V3 Dorfgeschichten', () => {
  it('jeder Auftrag hat Auftraggeber und Satz', () => {
    for (const a of AUFTRAEGE) { expect(a.geber).toBeTruthy(); expect(a.satz).toBeTruthy(); }
  });
  it('nach den festen Aufträgen gibt es immer ein nächstes, offenes Ziel; Belohnung nur einmal', () => {
    const s = neu(); alleErledigt(s);
    for (let i = 0; i < 40; i++) {
      const ziel = pruefeAuftraege(s);
      expect(ziel.erfuellt(s), ziel.text).toBe(false);
      const z = s.stand.dorfziel!, taler = s.stand.taler;
      // Ziel erfüllen
      if (z.art === 'deko') while (!ziel.erfuellt(s)) s.stand.objekte.push({ id: s.stand.naechste_id++, typ: 'blumen', x: 0, y: 0, stufe: 1, bau: null, kasse_eur: 0 });
      else if (z.art === 'kasse') s.stand.geld_eur = z.soll;
      else if (z.art === 'abrechnung') s.stand.letzte_abrechnung = { monat: z.soll, kunden: 1, waerme_kwh: 0, waerme_eur: 0, grund_eur: 0, summe_eur: 0 };
      else {
        const kalt = s.stand.objekte.filter((o) => KATALOG[o.typ].kategorie === 'haus' && !s.netz.warm.has(o.id));
        for (const o of kalt.slice(0, 1)) s.netz.warm.add(o.id);
      }
      const danach = pruefeAuftraege(s);
      expect(s.stand.taler).toBe(taler + DORFZIEL_TALER);
      expect(danach.id).not.toBe(ziel.id);
    }
  });
  it('Deko abreißen und neu aufstellen bringt keine Taler', () => {
    const s = neu(); alleErledigt(s);
    const da = s.stand.objekte.filter((o) => KATALOG[o.typ].kategorie === 'deko').length;
    s.stand.dorfziel = { nr: 2, art: 'deko', soll: da + 2, deko_marke: da + 2 };
    const setze = (): void => { for (let i = 0; i < 2; i++) s.stand.objekte.push({ id: s.stand.naechste_id++, typ: 'blumen', x: 0, y: 0, stufe: 1, bau: null, kasse_eur: 0 }); };
    setze(); pruefeAuftraege(s);
    s.stand.objekte = s.stand.objekte.filter((o) => o.typ !== 'blumen');
    // das nächste Deko-Ziel (nr 5) verlangt mehr als je zuvor
    s.stand.dorfziel = { ...s.stand.dorfziel!, nr: 4, art: 'kasse', soll: 0 };
    const z = pruefeAuftraege(s);
    expect(s.stand.dorfziel!.art).toBe('deko');
    expect(s.stand.dorfziel!.soll).toBe(da + 4);
    setze(); expect(z.erfuellt(s)).toBe(false);
  });
  it('alte Spielstände laden unverändert, ein kaputtes Dorfziel fällt weg', () => {
    const s = neu();
    const alt = ladenMitBefund(serialisieren(s.stand), T0);
    expect(alt.stand.dorfziel).toBeUndefined();
    expect(alt.stand.erledigt).toEqual(s.stand.erledigt);
    s.stand.dorfziel = { nr: 3, art: 'kasse', soll: 5000 };
    expect(ladenMitBefund(serialisieren(s.stand), T0).stand.dorfziel).toEqual({ nr: 3, art: 'kasse', soll: 5000 });
    (s.stand as { dorfziel: unknown }).dorfziel = { nr: 'x' };
    expect(ladenMitBefund(serialisieren(s.stand), T0).stand.dorfziel).toBeUndefined();
  });
});

describe('V4 Installationshinweis', () => {
  it('liegt nie über einem offenen Blatt', () => {
    expect(readFileSync('src/ui/stil.css', 'utf8')).toMatch(/body\.blatt-offen \.install-hinweis\{display:none\}/);
  });
});
