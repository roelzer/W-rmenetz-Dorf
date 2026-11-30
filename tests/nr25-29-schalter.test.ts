import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BauVorschlag } from '../src/core/bauvorschlag';
import type { TypId } from '../src/core/katalog';
import { Spiel, neuerSpielstand } from '../src/core/spiel';
import { neuesSpielMitTutorial } from '../src/core/start';
import { domAttrappe, El, sichtbar, type DomAttrappe } from './hilfen/dom-attrappe';
import { echteSteuerung, tippe } from './hilfen/echte-steuerung';

// NR25/NR29 Teilpaket P4a (Bauplan docs/bauplaene/NR25-29-30.md P4, Nachträge N7/N9; DESIGN.md 16.4–16.6):
// Geräte-Einstellungen für die zwei Anzeige-Schalter, Schalter-Gruppe im HUD, Kennzeile als Kapsel, Meldefläche ab x = 72
// bei offener Zeichenleiste. Echte Oberflächen-Module auf der DOM-Nachbildung; Texte von Hand aus DESIGN 16.4 abgeschrieben.

const T0 = 1_000_000_000_000;
const SCHLUESSEL = 'waermedorf-einstellungen-v1';

async function mitDom(arbeit: (dom: DomAttrappe) => Promise<void>, breite = 844, hoehe = 390): Promise<void> {
  const dom = domAttrappe();
  vi.resetModules();
  vi.stubGlobal('document', dom.doc);
  vi.stubGlobal('DOMParser', dom.Parser);
  vi.stubGlobal('HTMLElement', El);
  vi.stubGlobal('HTMLButtonElement', El);
  const daten = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => daten.get(k) ?? null, setItem: (k: string, v: string) => { daten.set(k, v); }, removeItem: () => {} });
  const matchMedia = (q: string) => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {} });
  vi.stubGlobal('matchMedia', matchMedia);
  vi.stubGlobal('requestAnimationFrame', () => 0);
  vi.stubGlobal('window', { matchMedia, setTimeout: () => 0, clearTimeout: () => {}, devicePixelRatio: 1, innerWidth: breite, innerHeight: hoehe, addEventListener: () => {}, removeEventListener: () => {} });
  try { await arbeit(dom); } finally { vi.unstubAllGlobals(); }
}

function spiel(tutorial = false): Spiel {
  const s = new Spiel(tutorial ? neuesSpielMitTutorial(T0) : neuerSpielstand(T0), () => T0);
  s.neuBerechnen();
  return s;
}

/** Hud mit allen vier neuen Aktionen; Zustand in `z`, jede Aktion schaltet um und liefert den neuen Wert. */
async function volleHud(s: Spiel, z = { leistung: false, vorschlag: true }) {
  const { Hud } = await import('../src/ui/hud');
  const hud = new Hud(() => s, {
    bauen() {}, besuchen() {}, einstellungen() {}, auftrag() {}, kwUmschalten: () => true, kwAn: () => true,
    leistungUmschalten: () => (z.leistung = !z.leistung), leistungAn: () => z.leistung,
    vorschlagUmschalten: () => (z.vorschlag = !z.vorschlag), vorschlagAn: () => z.vorschlag,
  });
  return { hud, z, w: hud.wurzel as unknown as El };
}

const meldung = (dom: DomAttrappe): string => dom.doc.getElementById('toast')?.textContent ?? '';

type V = BauVorschlag & { frei_ab_stufe: Map<TypId, number> };
const vorschlag = (haeuser: number, teil: Partial<V> = {}): V => ({
  felder: [], haeuser: Array.from({ length: haeuser }, (_, i) => i + 1), zuleitung_reicht: true, gekuerzt: false, frei_ab_stufe: new Map(), ...teil,
});

describe('P4a Einstellungen: zwei Anzeige-Schalter als optionale Geräte-Einstellung', () => {
  async function modul(gespeichert?: unknown) {
    vi.resetModules();
    const daten = new Map<string, string>();
    if (gespeichert !== undefined) daten.set(SCHLUESSEL, JSON.stringify(gespeichert));
    vi.stubGlobal('localStorage', { getItem: (k: string) => daten.get(k) ?? null, setItem: (k: string, v: string) => { daten.set(k, v); } });
    return import('../src/ui/einstellungen');
  }
  afterEach(() => { vi.unstubAllGlobals(); });

  it('test_p4a_standard: ohne gespeicherte Werte Leistung aus, Bauvorschlag an (Bauplan Entscheidung 6)', async () => {
    const m = await modul();
    const e = m.einstellungenLesen();
    expect(m.leistungAn(e)).toBe(false);
    expect(m.vorschlagAn(e)).toBe(true);
  });

  it('test_p4a_gespeichert: gespeicherte Schalter werden gelesen; kein Wahrheitswert („ja“) gilt nicht', async () => {
    const m = await modul({ leistung_anzeigen: true, vorschlag_anzeigen: false });
    const e = m.einstellungenLesen();
    expect(e.leistung_anzeigen).toBe(true);
    expect(e.vorschlag_anzeigen).toBe(false);
    expect(m.leistungAn(e)).toBe(true);
    expect(m.vorschlagAn(e)).toBe(false);
    const kaputt = await modul({ leistung_anzeigen: 'ja', vorschlag_anzeigen: 0 });
    const k = kaputt.einstellungenLesen();
    expect('leistung_anzeigen' in k, 'kein Wahrheitswert wird nicht übernommen').toBe(false);
    expect('vorschlag_anzeigen' in k).toBe(false);
    expect(kaputt.leistungAn(k)).toBe(false);
    expect(kaputt.vorschlagAn(k)).toBe(true);
  });
});

describe('P4a Schalter-Gruppe im HUD (DESIGN 16.4)', () => {
  it('test_p4a_ohne_neue_aktionen: Hud nur mit kW-Aktionen baut keine neuen Schalter (bestehende Aufrufer)', async () => {
    await mitDom(async () => {
      const { Hud } = await import('../src/ui/hud');
      const hud = new Hud(() => spiel(), { bauen() {}, besuchen() {}, einstellungen() {}, auftrag() {}, kwUmschalten: () => true, kwAn: () => true });
      const w = hud.wurzel as unknown as El;
      expect(w.querySelectorAll('.zoom button')).toHaveLength(1);
      expect(w.querySelector('.leistungknopf')).toBeNull();
      expect(w.querySelector('.vorschlagknopf')).toBeNull();
    });
  });

  it('test_p4a_gruppe: drei Schalter in .zoom (oben Bauvorschlag, dann Leistung, unten kW), Vorlesetexte, Zustand gespiegelt', async () => {
    await mitDom(async (dom) => {
      const { w } = await volleHud(spiel());
      dom.app.append(w);
      const knoepfe = w.querySelectorAll('.zoom button');
      expect(knoepfe.map((k) => k.getAttribute('aria-label'))).toEqual(['Bauvorschlag anzeigen', 'Leistung je Leitung anzeigen', 'Verbrauch der Häuser anzeigen']);
      const [vor, leis, kw] = knoepfe;
      expect(vor.classList.contains('vorschlagknopf')).toBe(true);
      expect(leis.classList.contains('leistungknopf')).toBe(true);
      expect(kw.classList.contains('kwknopf')).toBe(true);
      expect(knoepfe.every((k) => k.classList.contains('ansicht')), 'gemeinsame Klasse für Maß und Zustände').toBe(true);
      expect(vor.getAttribute('aria-pressed')).toBe('true');
      expect(vor.classList.contains('aus')).toBe(false);
      expect(leis.getAttribute('aria-pressed')).toBe('false');
      expect(leis.classList.contains('aus')).toBe(true);
      expect(vor.getAttribute('aria-disabled')).toBeNull();
      // Symbole aus symbole.ts (Leistung = Rohr mit Schild, Bauvorschlag = Weg mit Haus), kW bleibt Text
      expect(vor.querySelector('svg')?.attrs.quelle).toBeTruthy();
      expect(leis.querySelector('svg')?.attrs.quelle).toBeTruthy();
      expect(vor.querySelector('svg')?.attrs.quelle).not.toBe(leis.querySelector('svg')?.attrs.quelle);
      expect(kw.textContent).toBe('kW');
    });
  });

  it('test_p4a_umschalten_meldung: Antippen schaltet um, spiegelt den Zustand und meldet nach DESIGN 16.4', async () => {
    await mitDom(async (dom) => {
      const { w, z } = await volleHud(spiel());
      dom.app.append(w);
      const leis = w.querySelector('.leistungknopf')!, vor = w.querySelector('.vorschlagknopf')!;
      leis.click();
      expect(z.leistung).toBe(true);
      expect(leis.getAttribute('aria-pressed')).toBe('true');
      expect(leis.classList.contains('aus')).toBe(false);
      expect(meldung(dom)).toBe('Leistung je Leitung: an');
      leis.click();
      expect(leis.getAttribute('aria-pressed')).toBe('false');
      expect(meldung(dom)).toBe('Leistung je Leitung: aus');
      vor.click();
      expect(z.vorschlag).toBe(false);
      expect(vor.getAttribute('aria-pressed')).toBe('false');
      expect(vor.classList.contains('aus')).toBe(true);
      expect(meldung(dom)).toBe('Bauvorschlag aus – du zeichnest frei.');
      vor.click();
      expect(vor.getAttribute('aria-pressed')).toBe('true');
      expect(meldung(dom)).toBe('Bauvorschlag an');
    });
  });

  it('test_nr29_im_tutorial_gesperrt: Tutorial blendet alle drei aus und sperrt den Bauvorschlag mit Hinweis; danach frei', async () => {
    await mitDom(async (dom) => {
      const { hud, w, z } = await volleHud(spiel());
      dom.app.append(w);
      const vor = w.querySelector('.vorschlagknopf')!, leis = w.querySelector('.leistungknopf')!, kw = w.querySelector('.kwknopf')!;
      hud.tutorialModus(true);
      for (const k of [vor, leis, kw]) {
        expect(sichtbar(k), `${k.getAttribute('aria-label')} im Tutorial weg`).toBe(false);
        expect(k.classList.contains('versteckt'), 'Klasse am Knopf selbst (wie kW, 13.16 K3)').toBe(true);
      }
      expect(vor.getAttribute('aria-disabled')).toBe('true');
      expect(vor.getAttribute('aria-label')).toBe('Bauvorschlag anzeigen, gesperrt, nach dem Tutorial');
      expect(vor.querySelector('.ansicht-schloss'), 'Schloss oben rechts').not.toBeNull();
      vor.click();
      expect(z.vorschlag, 'gesperrt: schaltet nicht um').toBe(true);
      expect(meldung(dom)).toBe('Den Bauvorschlag gibt es nach dem Tutorial.');
      hud.sichtbar({ eigene: true });
      expect(sichtbar(vor), 'sichtbar() holt den Schalter nicht zurück').toBe(false);
      hud.tutorialModus(false);
      for (const k of [vor, leis, kw]) expect(sichtbar(k)).toBe(true);
      expect(vor.getAttribute('aria-disabled')).toBeNull();
      expect(vor.getAttribute('aria-label')).toBe('Bauvorschlag anzeigen');
      expect(vor.querySelector('.ansicht-schloss')).toBeNull();
      vor.click();
      expect(z.vorschlag, 'nach dem Tutorial schaltet er um').toBe(false);
    });
  });
});

describe('P4a Kennzeile als Kapsel (DESIGN 16.5)', () => {
  it('test_p4a_kennzeile_zustaende: leer → weg; normal → eine Zeile; zu dünn → Warndreieck; ab Stufe → Schloss', async () => {
    await mitDom(async (dom) => {
      const { hud, w } = await volleHud(spiel());
      dom.app.append(w);
      const kz = w.querySelector('.vorschlag-kennzeile')!;
      expect(kz, 'Kapsel im HUD').not.toBeNull();
      expect(kz.classList.contains('kennzeile'), 'eigener Name, nicht die Klasse der Zeichenleiste').toBe(false);
      expect(sichtbar(kz), 'ohne Vorschlag weg').toBe(false);

      hud.vorschlagZeigen(vorschlag(1));
      expect(sichtbar(kz)).toBe(true);
      const zeile = kz.querySelector('.kz-zeile')!, warn = kz.querySelector('.kz-warnung')!;
      expect(zeile.textContent).toBe('Vorschlag: 1 Haus bis zum Strangende');
      expect(sichtbar(warn), 'ohne Warnung keine zweite Zeile').toBe(false);

      hud.vorschlagZeigen(vorschlag(30, { zuleitung_reicht: false }));
      expect(zeile.textContent).toBe('Vorschlag: 30 Häuser bis zum Strangende');
      expect(sichtbar(warn)).toBe(true);
      expect(warn.textContent).toBe('Die Leitung zur Heizzentrale ist zu dünn – erst ersetzen.');
      const { SYMBOLE } = await import('../src/ui/symbole');
      expect(warn.querySelector('svg')?.attrs.quelle).toBe(SYMBOLE.warndreieck);

      hud.vorschlagZeigen(vorschlag(2, { frei_ab_stufe: new Map<TypId, number>([['d63', 4]]) }));
      expect(warn.textContent).toBe('63er-Leitung gibt es ab Heizzentrale Stufe 4.');
      expect(warn.querySelector('svg')?.attrs.quelle).toBe(SYMBOLE.schloss);
      expect(warn.querySelectorAll('svg'), 'Warnungswechsel tauscht das Zeichen, statt ein zweites davorzusetzen').toHaveLength(1);
      hud.vorschlagZeigen(vorschlag(2, { gekuerzt: true }));
      expect(warn.querySelectorAll('svg')).toHaveLength(1);

      hud.vorschlagZeigen(null);
      expect(sichtbar(kz)).toBe(false);
    });
  });
});

describe('P4a Meldefläche bei offener Zeichenleiste (DESIGN 16.6, N7)', () => {
  async function lage(breite: number, blatt: { klasse: string; breite_px: number; popup?: boolean }) {
    let st: Record<string, unknown> = {};
    await mitDom(async (dom) => {
      const m = await import('../src/ui/toast');
      const b = new El('section');
      b.className = blatt.klasse;
      b.rechteck = { ...b.rechteck, width: blatt.breite_px };
      dom.app.append(b);
      m.meldungNebenBlatt(b as unknown as HTMLElement, blatt.popup ?? false);
      m.toast('Noch nichts gezeichnet.');
      st = (dom.doc.getElementById('toast') as El).style;
    }, breite, 390);
    return st;
  }

  it('test_p4a_meldung_ab_72_bei_zeichenleiste: 844 → links 72, Breite 556, höchstens 420; 667 → Breite 379, höchstens 355', async () => {
    // 844 − 216 (Zeichenleiste) = 628 frei; ab x = 72 (12 Rand + 48 Schalter + 12 Lücke) bleiben 556; max min(420, 556 − 24)
    const gross = await lage(844, { klasse: 'blatt zeichenleiste', breite_px: 216 });
    expect([gross.left, gross.width, gross['--toast-max']]).toEqual(['72px', '556px', '420px']);
    // 667 − 216 = 451; 451 − 72 = 379; min(420, 379 − 24) = 355
    const klein = await lage(667, { klasse: 'blatt zeichenleiste', breite_px: 216 });
    expect([klein.left, klein.width, klein['--toast-max']]).toEqual(['72px', '379px', '355px']);
  });

  it('test_p4a_meldung_anderes_blatt_wie_heute: Seitenblatt ohne Zeichenleiste und Popup beginnen bei x = 0', async () => {
    // 667 − 306 = 361 frei; min(420, 361 − 24) = 337
    const seite = await lage(667, { klasse: 'blatt', breite_px: 306 });
    expect([seite.left, seite.width, seite['--toast-max']]).toEqual(['0px', '361px', '337px']);
    const popup = await lage(844, { klasse: 'blatt popup', breite_px: 600, popup: true });
    expect([popup.left, popup.width]).toEqual(['0px', '100%']);
  });
});

describe('P4a Stil: Gruppe neben der Zeichenleiste, Tippflächen, Kennzeile weicht der Meldung', () => {
  const css = readFileSync(new URL('../src/ui/stil.css', import.meta.url), 'utf8');
  const tokens = JSON.parse(readFileSync(new URL('../design/tokens.json', import.meta.url), 'utf8')) as { menue: { mass_px: Record<string, number> } };

  it('test_p4a_tippflaechen_44: Schalter 48 × 48 aus menue.mass_px.ansicht_schalter (≥ 44 px)', () => {
    expect(tokens.menue.mass_px.ansicht_schalter).toBeGreaterThanOrEqual(44);
    expect(css).toContain('.zoomknopf.ansicht{width:var(--menue-mass-px-ansicht-schalter);height:var(--menue-mass-px-ansicht-schalter)');
  });

  it('test_p4a_css_ausnahme_zeichenleiste: Gruppe bleibt nur bei offener Zeichenleiste sichtbar, eine Spalte; Bauvorschlag nur dort', () => {
    expect(css).toContain('.blatt-offen .runde,.blatt-offen .zoom{display:none}');
    expect(css).toContain('body.blatt-offen:has(.blatt.zeichenleiste) .zoom{display:grid}');
    expect(css).toMatch(/#hud \.zoom\{grid-template-columns:var\(--menue-mass-px-ansicht-schalter\);gap:var\(--menue-mass-px-ansicht-luecke\)\}/);
    expect(css).toContain('.zoomknopf.vorschlagknopf{display:none}');
    expect(css).toContain('body:has(.blatt.zeichenleiste) .zoomknopf.vorschlagknopf{display:grid}');
    // bestehende Regel (tests/anpassungen.test.ts A70) bleibt als Text erhalten
    expect(css).toMatch(/\.zoom\{display:grid;grid-template-columns:repeat\(2,/);
  });

  it('test_p4a_css_kennzeile_weicht_meldung: Kennzeile blendet aus, solange eine Meldung steht; nur bei Zeichenleiste', () => {
    expect(css).toContain('body:has(#toast .toast) .vorschlag-kennzeile{opacity:0}');
    expect(css).toContain('body:not(:has(.blatt.zeichenleiste)) .vorschlag-kennzeile{display:none}');
    expect(css).toContain('#hud>.vorschlag-kennzeile{pointer-events:none}');
  });

  it('test_p4a_css_zustaende: an = Fläche knopf.gewaehlt eingedrückt; aus = Schrägstrich, nicht blass; gesperrt = Symbol 50 %, Schloss 18 px', () => {
    expect(css).toContain('.zoomknopf.ansicht[aria-pressed="true"]{background:var(--menue-knopf-gewaehlt-0);');
    expect(css).toMatch(/\.zoomknopf\.ansicht\.aus::after\{content:"";[^}]*height:var\(--menue-mass-px-ansicht-streich\)[^}]*background:var\(--menue-farbe-kontur\)/);
    expect(css, 'aus ist nicht blass (blass heißt gesperrt)').not.toMatch(/\.zoomknopf\.ansicht\.aus\{[^}]*opacity/);
    expect(css).toContain('.zoomknopf.ansicht[aria-disabled="true"]{background:var(--menue-knopf-aus-0);');
    expect(css).toContain('.zoomknopf.ansicht[aria-disabled="true"]>.sym:first-child{opacity:.5}');
    expect(css).toMatch(/\.zoomknopf\.ansicht \.ansicht-schloss\{position:absolute;[^}]*width:18px;height:18px\}/);
  });

  it('test_p4a_kennzeile_zwei_zeilen: Breite = Platz links der Zeichenleiste, ohne Deckel 340 – längste Warnung bleibt 2 Zeilen', () => {
    // Gemessen (Chromium, Manrope 700 12 px): „Die Leitung zur Heizzentrale ist zu dünn – erst ersetzen.“ = 321 px.
    // Kapsel dafür: 321 + 6 Lücke + 14 Schloss/Dreieck + 2 × 10 innen + 2 × 2 Rand = 365 px. Mit dem Deckel 340 bräche die
    // Warnung in 3 Zeilen (gemessen 340 × 66). Platz bei 667: 667 − 216 Leiste − 12 − 12 − 48 − 8 = 371 ≥ 365.
    const m = tokens.menue.mass_px;
    expect(667 - m.zeichenleiste_breite - 12 - 12 - m.ansicht_schalter - m.kennzeile_abstand).toBe(371);
    const regel = css.match(/\.vorschlag-kennzeile\{[^}]*\}/)![0];
    expect(regel).toContain('max-width:calc(100% - var(--menue-mass-px-zeichenleiste-breite) - var(--groesse-px-rand-bildschirm) - var(--groesse-px-rand-bildschirm) - var(--menue-mass-px-ansicht-schalter) - var(--menue-mass-px-kennzeile-abstand));');
    expect(regel).not.toContain('kennzeile-max');
  });
});

describe('P4a Steuerung: Schalter speichern die Geräte-Einstellung', () => {
  it('test_p4a_steuerung_speichert: Leistung an und Bauvorschlag aus landen im Speicher, Meldung erscheint', async () => {
    const s = spiel();
    await echteSteuerung(s, (u) => {
      const leis = u.dom.html.querySelector('.leistungknopf')!, vor = u.dom.html.querySelector('.vorschlagknopf')!;
      expect(leis.getAttribute('aria-pressed'), 'Standard aus').toBe('false');
      expect(vor.getAttribute('aria-pressed'), 'Standard an').toBe('true');
      tippe(leis);
      expect(JSON.parse(u.speicher.get(SCHLUESSEL)!).leistung_anzeigen).toBe(true);
      expect(u.meldung()).toBe('Leistung je Leitung: an');
      tippe(vor);
      expect(JSON.parse(u.speicher.get(SCHLUESSEL)!).vorschlag_anzeigen).toBe(false);
      expect(u.meldung()).toBe('Bauvorschlag aus – du zeichnest frei.');
    });
  });

  it('test_p4a_steuerung_liest_gespeichert: gespeicherte Werte bestimmen den Startzustand der Schalter', async () => {
    const speicher = new Map([[SCHLUESSEL, JSON.stringify({ leistung_anzeigen: true, vorschlag_anzeigen: false })]]);
    await echteSteuerung(spiel(), (u) => {
      expect(u.dom.html.querySelector('.leistungknopf')!.getAttribute('aria-pressed')).toBe('true');
      expect(u.dom.html.querySelector('.vorschlagknopf')!.getAttribute('aria-pressed')).toBe('false');
    }, { speicher });
  });

  it('test_p4a_steuerung_tutorial: im Tutorial ist der Bauvorschlag-Schalter versteckt und gesperrt', async () => {
    await echteSteuerung(spiel(true), (u) => {
      const vor = u.dom.html.querySelector('.vorschlagknopf')!;
      expect(sichtbar(vor)).toBe(false);
      expect(vor.getAttribute('aria-disabled')).toBe('true');
    });
  });
});
