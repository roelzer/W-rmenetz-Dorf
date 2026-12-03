import tokens from '../../design/tokens.json';
import { istLeitung, KATALOG, type TypId } from '../core/katalog';
import { zeichneStrichellinie } from './bahn';
import type { Kamera } from './kamera';
import type { SchildRechteck } from './leistung';
import type { Maler } from './maler';
import type { Szene } from './szene';

const V = tokens.karte.vorschlag, MF = tokens.menue.farbe;
type Punkt = [number, number];
const mitte = (a: Punkt, b: Punkt): Punkt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/**
 * NR29 (DESIGN 16.2): Bauvorschlag als „Pause“ – heller Saum, darauf die Rohrfarbe durchscheinend, ohne Kante, Raute oder Pfeil.
 * Je Lauf gleicher Größe ein einziger Pfad: Stöße aus mehreren Strichen würden durch doppelte Deckkraft dunkel. Auf Gleisen
 * die Strichellinie wie bei echten Leitungen; eine Größenmarke (Zahl, nicht nur Farbe) auf dem ersten Nicht-Bahnfeld jeder Größe.
 * Keine Animation, darum für „Weniger Bewegung“ identisch. `rohrBreite` ist die Formel der echten Rohre aus szene.ts, damit
 * dicker auch hier breiter heißt. Gibt die Rechtecke der Marken zurück (die Leistungsschilder weichen ihnen aus).
 */
export function zeichneVorschlag(m: Maler, k: Kamera, s: Szene, rohrBreite: (tw: number, typ: TypId) => number, teil: 'beides' | 'band' | 'marken' = 'beides'): SchildRechteck[] {
  const felder = s.bau_vorschlag?.felder ?? [];
  if (!felder.length) return [];
  const { X } = m, tw = k.tw;
  const c = felder.map((f): Punkt => k.mitte(f.x, f.y));
  const start = startFeld(s, felder[0]);
  const anfang = start ? mitte(k.mitte(start[0], start[1]), c[0]) : c[0];
  const breite = (typ: TypId): number => Math.max(V.breite_min_px, rohrBreite(tw, typ) + V.breite_zusatz_px);
  const farbe = (typ: TypId): string => KATALOG[typ].farbe ?? MF.kontur;

  // Läufe: zusammenhängende Nicht-Bahnfelder gleicher Größe; Anfang und Ende in der Mitte zum Nachbarfeld
  const laeufe: Array<{ typ: TypId; punkte: Punkt[] }> = [];
  const gleise: Array<{ typ: TypId; mitte: Punkt; arme: Punkt[] }> = [];
  felder.forEach((f, i) => {
    const vor = i ? mitte(c[i - 1], c[i]) : anfang, nach = i < felder.length - 1 ? mitte(c[i], c[i + 1]) : null;
    if (f.bahn) { gleise.push({ typ: f.typ, mitte: c[i], arme: nach ? [vor, nach] : [vor] }); return; }
    const vorher = felder[i - 1], letzter = laeufe[laeufe.length - 1];
    if (letzter && vorher && !vorher.bahn && vorher.typ === f.typ) letzter.punkte.pop();
    else laeufe.push({ typ: f.typ, punkte: [vor] });
    laeufe[laeufe.length - 1].punkte.push(c[i], ...(nach ? [nach] : []));
  });
  if (teil !== 'marken') {
  X.lineCap = 'round'; X.lineJoin = 'round';
  X.globalAlpha = V.saum_deckkraft; X.strokeStyle = V.saum;
  for (const l of laeufe) { X.lineWidth = breite(l.typ) + 2 * V.saum_px; linie(m, l.punkte); }
  X.globalAlpha = V.deckkraft;
  for (const l of laeufe) { X.strokeStyle = farbe(l.typ); X.lineWidth = breite(l.typ); linie(m, l.punkte); }
  for (const g of gleise) zeichneStrichellinie(m, tw, g.mitte, g.arme, farbe(g.typ), breite(g.typ));
  X.globalAlpha = 1; X.lineCap = 'round';
  }
  if (tw < V.marke_ab_kachel_px) return [];

  const marken: SchildRechteck[] = [];
  let offen = true;
  felder.forEach((f, i) => {
    if (i && felder[i - 1].typ !== f.typ) offen = true;
    if (!offen || f.bahn) return;
    offen = false;
    marken.push(teil === 'band' ? markeMasse(c[i]) : marke(m, c[i], f.typ, farbe(f.typ)));
  });
  return marken;
}

function linie(m: Maler, punkte: readonly Punkt[]): void {
  const { X } = m;
  X.beginPath();
  punkte.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y)));
  X.stroke();
}

/** Rechteck einer Marke ohne zu zeichnen (die Marken liegen auf der Schild-Ebene, das Band darunter; DESIGN 16.2, T3). */
function markeMasse([x, y]: Punkt): SchildRechteck { const r = V.marke_px / 2; return { x: x - r, y: y - r, w: 2 * r, h: 2 * r }; }

function marke(m: Maler, [x, y]: Punkt, typ: TypId, farbe: string): SchildRechteck {
  const { X } = m, r = V.marke_px / 2;
  X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fillStyle = V.marke_grund; X.fill();
  X.lineWidth = V.marke_ring_px; X.strokeStyle = farbe; X.stroke();
  X.beginPath(); X.arc(x, y, r + V.marke_ring_px / 2 + 0.5, 0, Math.PI * 2); X.lineWidth = 1; X.strokeStyle = V.marke_kontur; X.stroke();
  X.font = `800 ${V.marke_schrift_px}px "Manrope",system-ui,sans-serif`; X.fillStyle = MF.kontur;
  X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(KATALOG[typ].durchmesser_mm), x, y + 0.5);
  X.textBaseline = 'alphabetic';
  return { x: x - r, y: y - r, w: 2 * r, h: 2 * r };
}

/** Feld, an dem der Vorschlag ansetzt: die Leitung neben dem ersten Vorschlagsfeld (Szene liefert nur die Vorschlagsfelder). */
function startFeld(s: Szene, erstes: { x: number; y: number }): Punkt | null {
  const nachbar = s.objekte.find((o) => istLeitung(o.typ) && Math.abs(o.x - erstes.x) + Math.abs(o.y - erstes.y) === 1);
  return nachbar ? [nachbar.x, nachbar.y] : null;
}
