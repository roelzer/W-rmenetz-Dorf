import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * NR25 (Leistungsanzeige), NR29 (Bauvorschlag-Leitung), NR30 (Verluste je Rohrgröße) – Architekturregeln
 * (docs/ARCHITEKTUR.md AE-NR25-1, AE-NR29-1 … AE-NR29-4, AE-NR30-1 … AE-NR30-5; Bauplan docs/bauplaene/NR25-29-30.md).
 * Liest nur Dateien, führt keinen Spielcode aus. Regeln für neue Dateien greifen, sobald die Datei existiert.
 * Jede Meldung nennt die AE-Nummer, was verboten ist und den erlaubten Weg.
 */

function dateien(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? dateien(p) : p.endsWith('.ts') ? [p] : [];
  });
}
// Blockkommentare durch ihre Zeilenumbrüche ersetzen, damit Zeilennummern in Meldungen zur echten Datei passen.
const ohneKommentare = (t: string): string => t.replace(/\/\*[\s\S]*?\*\//g, (k) => k.replace(/[^\n]/g, '')).replace(/(^|[^:])\/\/.*$/gm, '$1');
const lies = (f: string): string => ohneKommentare(readFileSync(f, 'utf8'));
const pfad = (f: string): string => f.replace(/\\/g, '/');
const alle = dateien('src').map(pfad);
const importe = (text: string): string[] => [...text.matchAll(/\bfrom\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);

describe('NR25/29/30: Regeln, die ab sofort gelten', { timeout: 30000 }, () => {
  it('AE-NR29-4: Jedes Feld der Szene steht im Szenenschlüssel (sonst zeichnet ein neues Overlay nicht neu)', () => {
    const szene = readFileSync('src/render/szene.ts', 'utf8');
    const block = szene.match(/export interface Szene\s*\{([\s\S]*?)\n\}/);
    expect(block, 'export interface Szene in src/render/szene.ts nicht gefunden').not.toBeNull();
    const felder = [...(block as RegExpMatchArray)[1].matchAll(/^\s{2}([A-Za-z_][\w]*)\??\s*:/gm)].map((m) => m[1]);
    const schluessel = lies('src/render/szene-schluessel.ts');
    const fehlen = felder.filter((f) => !new RegExp(`\\b${f}\\b`).test(schluessel));
    expect(fehlen, `AE-NR29-4 verletzt: Szene-Felder ohne Eintrag in src/render/szene-schluessel.ts: ${fehlen.join(', ')}. `
      + 'Erlaubter Weg: das Feld in szenenSchluessel (oder bodenSchluessel) aufnehmen, damit eine Änderung ein neues Bild auslöst.').toEqual([]);
  });

  it('AE-NR29-3: Anzeige-Schalter (Leistungsanzeige, Bauvorschlag) sind Geräte-Einstellungen, kein Spielstand', () => {
    const typen = readFileSync('src/core/typen.ts', 'utf8');
    const stand = typen.match(/export interface Spielstand\s*\{([\s\S]*?)\n\}/);
    expect(stand).not.toBeNull();
    const treffer = [...(stand as RegExpMatchArray)[1].matchAll(/^\s{2}(\w*(vorschlag|leistung_anzeigen|leistungsanzeige|anzeige)\w*)\??\s*:/gim)].map((m) => m[1]);
    expect(treffer, 'AE-NR29-3 verletzt: Anzeige-Schalter im Spielstand (typen.ts Spielstand): '
      + `${treffer.join(', ')}. Erlaubter Weg: Feld in src/ui/einstellungen.ts (Einstellungen, wie kw_anzeigen).`).toEqual([]);
  });

  it('AE-NR30-4: genutzt_kw bleibt der Wärmeabsatz – kein Verlust darin', () => {
    const netz = lies('src/core/netz.ts');
    const treffer = netz.split('\n').filter((z) => /genutzt_kw\s*(\+|-)?=(?!=)/.test(z) && /verlust/i.test(z));
    expect(treffer, 'AE-NR30-4 verletzt (src/core/netz.ts): genutzt_kw enthält den Rohrverlust. genutzt_kw ist der Absatz '
      + '(Ausbauziel „Wärmeabsatz“, HUD). Erlaubter Weg: eigener Wert (verlust_zuschlag_kw) nur in der Einsatzreihenfolge der Quellen.').toEqual([]);
  });
});

const VORSCHLAG = 'src/core/bauvorschlag.ts';
describe('NR29: Regeln ab src/core/bauvorschlag.ts', { timeout: 30000 }, () => {
  if (!existsSync(VORSCHLAG)) {
    it('NR29 P2 ist noch nicht gebaut – die Regeln greifen, sobald src/core/bauvorschlag.ts existiert', () => expect(existsSync('src/core')).toBe(true));
    return;
  }
  it('AE-NR29-1: bauvorschlag.ts ist rein – Importe nur katalog, typen, feld, netz, rohrvorschau', () => {
    const erlaubt = new Set(['./katalog', './typen', './feld', './netz', './rohrvorschau']);
    const verboten = importe(lies(VORSCHLAG)).filter((z) => !erlaubt.has(z));
    expect(verboten, `AE-NR29-1 verletzt: ${VORSCHLAG} importiert ${verboten.join(', ')}. Erlaubter Weg: Regeln (Sperren, Kosten je Feld) `
      + 'gibt spiel.ts als fertige Kostenkarte hinein; bauvorschlag.ts kennt weder Spiel noch Nordzone, Darstellung oder Oberfläche.').toEqual([]);
  });
  it('AE-NR29-2: Der Vorschlag zeichnet und baut nichts (kein geplant/naechste_id/push in bauvorschlag.ts)', () => {
    const text = lies(VORSCHLAG);
    expect(/\bgeplant\s*[:=](?!=)|naechste_id|objekte\.push|\.splice\(/.test(text),
      `AE-NR29-2 verletzt: ${VORSCHLAG} legt Leitungen an oder ändert Objekte. Erlaubter Weg: nur ein Ergebnis zurückgeben; `
      + 'gebaut wird ausschließlich über Spiel.platzieren durch den Finger des Spielers.').toBe(false);
  });
  it('AE-NR29-1: Darstellung rechnet keinen Vorschlag – render/ importiert aus bauvorschlag.ts nur Typen', () => {
    const verstoesse = alle.filter((f) => f.startsWith('src/render/'))
      .filter((f) => /import\s+(?!type\b)[^;]*from\s*['"][./]*core\/bauvorschlag['"]/.test(lies(f)));
    expect(verstoesse, `AE-NR29-1 verletzt: ${verstoesse.join(', ')} importiert Funktionen aus core/bauvorschlag. `
      + 'Erlaubter Weg: `import type { BauVorschlag }`; die Steuerung holt den Vorschlag über Spiel.bauVorschlag() und legt ihn in die Szene.').toEqual([]);
  });
  it('AE-NR29-5: spiel.ts hat den gemeinsamen Helfer feldFrei, und der rechnet Ausbaureserve und Belegung nicht je Feld neu', () => {
    const spiel = lies('src/core/spiel.ts');
    const start = spiel.search(/\n\s{2}(private\s+)?feldFrei\s*\(/);
    expect(start, 'AE-NR29-1/5 verletzt: src/core/spiel.ts hat keinen Helfer feldFrei(...). Erlaubter Weg: den Schleifenkörper von '
      + 'kannPlatzieren in feldFrei(t, fx, fy, vorab) ziehen und in kannPlatzieren und der Kostenkarte nutzen (keine zweite Regelkopie).').toBeGreaterThanOrEqual(0);
    const rest = spiel.slice(start + 1);
    const ende = rest.search(/\n {2}\}\n/);
    const koerper = ende < 0 ? rest : rest.slice(0, ende);
    const teuer = ['hzAusbauReserve', 'sperrtAusbaureserve', 'belegungskarte', 'hzAusbauFlaechen'].filter((n) => new RegExp(`\\b${n}\\s*\\(`).test(koerper));
    expect(teuer, `AE-NR29-5 verletzt: feldFrei ruft ${teuer.join(', ')} auf – das läuft dann für jedes Kartenfeld neu (Bildbudget). `
      + 'Erlaubter Weg: Belegungskarte und Ausbaureserve einmal je Berechnung vorrechnen (FeldVorab) und als Parameter hineingeben.').toEqual([]);
  });
});

const TRASSEN = 'src/core/trassen.ts';
describe('NR25: Regeln ab src/core/trassen.ts', { timeout: 30000 }, () => {
  if (!existsSync(TRASSEN)) {
    it('NR25 P1 ist noch nicht gebaut – die Regeln greifen, sobald src/core/trassen.ts existiert', () => expect(existsSync('src/core')).toBe(true));
    return;
  }
  it('AE-NR25-1: „möglich kW“ (Kapazität × Spreizungsfaktor) wird nur im Kern gerechnet', () => {
    const verstoesse = alle.filter((f) => !f.startsWith('src/core/'))
      .filter((f) => lies(f).split('\n').some((z) => /kapazitaet_kw/.test(z) && /spreizung_faktor/.test(z)));
    expect(verstoesse, `AE-NR25-1 verletzt: ${verstoesse.join(', ')} rechnet Kapazität × Spreizungsfaktor selbst. `
      + 'Erlaubter Weg: leitungsLeistung(netz, feld) bzw. moeglichKw(netz, typ) aus src/core/trassen.ts – Blatt und Kartenschild lesen dieselbe Zahl, '
      + 'auch bei geplanten oder unverbundenen Leitungen.').toEqual([]);
  });
});

const VERLUST = 'src/core/verlust.ts';
describe('NR30: Regeln ab src/core/verlust.ts', { timeout: 30000 }, () => {
  if (!existsSync(VERLUST)) {
    it('NR30 P3 ist noch nicht gebaut – die Regeln greifen, sobald src/core/verlust.ts existiert', () => expect(existsSync('src/core')).toBe(true));
    return;
  }
  it('AE-NR30-1: VERLUST_FREIGEGEBEN = true nur mit Simons Freigabe „NR30-Verluste“', () => {
    const an = /export\s+const\s+VERLUST_FREIGEGEBEN\s*(:\s*boolean\s*)?=\s*true\b/.test(lies(VERLUST));
    const freigaben = existsSync('.claude/freigaben.md') ? readFileSync('.claude/freigaben.md', 'utf8') : '';
    expect(!an || /^.*NR30-Verluste.*Simon.*$/m.test(freigaben),
      'AE-NR30-1 verletzt: VERLUST_FREIGEGEBEN = true ohne Zeile mit „NR30-Verluste“ und „Simon“ in .claude/freigaben.md. '
      + 'Formel und U-Werte sind eine Fachregel (nur Simon, nach Fachprüfer und Gegenprüfung). Erlaubter Weg: Schalter auf false lassen.').toBe(true);
  });
  it('AE-NR30-1: verlust.ts importiert nur katalog und typen (kein Kreis zu netz.ts)', () => {
    const verboten = importe(lies(VERLUST)).filter((z) => z !== './katalog' && z !== './typen');
    expect(verboten, `AE-NR30-1 verletzt: ${VERLUST} importiert ${verboten.join(', ')}. netz.ts importiert verlust.ts; `
      + 'Erlaubter Weg: Anzeige-Rechnungen, die netz.ts brauchen, nach src/core/verlust-anzeige.ts.').toEqual([]);
  });
  it('AE-NR30-2: Wo eine Leitung fertig wird (geplant weg / Ersatz getauscht), wird mit_verlust gesetzt', () => {
    const verstoesse: string[] = [];
    for (const f of alle.filter((d) => d.startsWith('src/core/'))) {
      const zeilen = lies(f).split('\n');
      zeilen.forEach((z, i) => {
        if (!/delete\s+\w+\.geplant\b|\.typ\s*=\s*\w+\.ersatz\.typ\b/.test(z)) return;
        const umgebung = zeilen.slice(Math.max(0, i - 3), i + 4).join('\n');
        if (!/mit_verlust/.test(umgebung)) verstoesse.push(`${f}:${i + 1}`);
      });
    }
    expect(verstoesse, `AE-NR30-2 verletzt an ${verstoesse.join(', ')}: Leitung wird fertig, ohne über mit_verlust zu entscheiden. `
      + 'Erlaubter Weg: in derselben Schleife `if (VERLUST_FREIGEGEBEN) o.mit_verlust = true;` (nur neu gebaute Leitungen, Altleitungen bleiben ohne).').toEqual([]);
  });
  it('AE-NR30-5: Kundenverteilung prüft gegen fuer_kunden_kw (Quelle trägt Absatz + Verlust in echten kW)', () => {
    const zeilen = lies('src/core/netz.ts').split('\n');
    const pruefung = zeilen.filter((z) => /genutzt_kw\s*\+\s*\w+\s*<=/.test(z));
    expect(pruefung.length, 'AE-NR30-5: in src/core/netz.ts keine Warm-Prüfung „genutzt_kw + n <= …“ gefunden – Regel kann nicht greifen.').toBeGreaterThan(0);
    const ohne = pruefung.filter((z) => !/\bfuer_kunden_kw\b/.test(z));
    expect(ohne, `AE-NR30-5 verletzt (src/core/netz.ts): die Kundenverteilung prüft gegen ${ohne.map((z) => z.trim()).join(' | ')}. `
      + 'Erlaubter Weg: eigene Zeile `const fuer_kunden_kw = Math.max(0, verfuegbar_kw - verlust_kw)` und `genutzt_kw + n <= fuer_kunden_kw`.').toEqual([]);
  });
  it('AE-NR30-5: Leistung in echten kW – fuer_kunden_kw nie mit Jahresfaktor (8760/1500) oder Verlustzuschlag', () => {
    const treffer = lies('src/core/netz.ts').split('\n')
      .filter((z) => /\bfuer_kunden_kw\b/.test(z) && /VERLUST_ZEITSKALA|8760|verlust_zuschlag|VOLLLASTSTUNDEN/.test(z));
    expect(treffer, `AE-NR30-5 verletzt (src/core/netz.ts): ${treffer.map((z) => z.trim()).join(' | ')} – Leistung und Energie vermischt. `
      + 'Erlaubter Weg: fuer_kunden_kw = verfuegbar_kw − verlust_kw (echte kW); der Faktor 8760/1500 gilt nur für die Kosten (verlust_zuschlag_kw).').toEqual([]);
  });
  it('AE-NR30-5: freie Leistung (verfügbar − genutzt) nur über freieLeistung_kw (zieht den Verlust ab)', () => {
    const verstoesse = alle.filter((f) => f !== 'src/core/verlust-anzeige.ts')
      .filter((f) => /verfuegbar_kw\s*-\s*[\w.]*genutzt_kw/.test(lies(f)));
    expect(verstoesse, `AE-NR30-5 verletzt: ${verstoesse.join(', ')} rechnet „verfuegbar_kw − genutzt_kw“ selbst und vergisst den Rohrverlust. `
      + 'Erlaubter Weg: freieLeistung_kw(netz) aus src/core/verlust-anzeige.ts.').toEqual([]);
  });
});
