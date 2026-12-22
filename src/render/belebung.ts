/**
 * V2 Belebung: Spaziergänger auf den Gehwegen und ab und zu Vögel. Reine Optik aus der Zeit berechnet (kein Spielzustand).
 * „Weniger Bewegung“ und Sparmodus schalten beides ab (Aufrufer prüft `maler.reduziert`). Keine Autos, kein Rauch (A60/A66).
 */
import { zufall } from '../core/zufall';
import type { Maler } from './maler';

export const MAX_SPAZIERGAENGER = 10;
/** Ohne warmes Haus zwei Personen, je warmes Haus eine mehr, höchstens zehn. */
export const anzahlSpaziergaenger = (warme_haeuser: number): number => Math.min(MAX_SPAZIERGAENGER, 2 + Math.max(0, warme_haeuser));

export interface Spaziergaenger { x: number; y: number; nr: number }

const SCHRITTE = 160, FELDER_JE_S = 0.32;
const schluessel = (x: number, y: number): string => `${x},${y}`;
let wege_von = '';
let wege: Array<Array<readonly [number, number]>> = [];

function wegeBauen(strassen: ReadonlyArray<readonly [number, number]>, tabu: ReadonlySet<string>): Array<Array<readonly [number, number]>> {
  const frei = strassen.filter(([x, y]) => !tabu.has(schluessel(x, y)));
  const da = new Set(frei.map(([x, y]) => schluessel(x, y)));
  const nachbarn = (x: number, y: number): Array<[number, number]> =>
    ([[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as Array<[number, number]>).filter(([a, b]) => da.has(schluessel(a, b)));
  const starts = frei.filter(([x, y]) => nachbarn(x, y).length > 0);
  if (!starts.length) return [];
  return Array.from({ length: MAX_SPAZIERGAENGER }, (_, i) => {
    const r = zufall(1009 + i * 77);
    const weg: Array<readonly [number, number]> = [starts[Math.floor(r() * starts.length)]];
    let vorher = '';
    while (weg.length <= SCHRITTE) {
      const [x, y] = weg[weg.length - 1];
      const alle = nachbarn(x, y), weiter = alle.filter(([a, b]) => schluessel(a, b) !== vorher);
      const wahl = weiter.length ? weiter : alle;
      vorher = schluessel(x, y);
      weg.push(wahl[Math.floor(r() * wahl.length)]);
    }
    return weg;
  });
}

/**
 * Orte der Spaziergänger in Feldkoordinaten. Sie laufen nur von Straßenfeld zu Straßenfeld, seitlich versetzt (Gehweg),
 * nie über `tabu` (Fluss, Bahn, belegte Felder).
 */
export function spaziergaenger(strassen: ReadonlyArray<readonly [number, number]>, tabu: ReadonlySet<string>, zeit_s: number, anzahl: number): Spaziergaenger[] {
  const von = `${strassen.map(([x, y]) => schluessel(x, y)).join(';')}|${[...tabu].join(';')}`;
  if (von !== wege_von) { wege_von = von; wege = wegeBauen(strassen, tabu); }
  return wege.slice(0, anzahl).map((weg, nr) => {
    const lang = weg.length - 1;
    // hin und zurück, damit niemand springt
    let t = (zeit_s * FELDER_JE_S * (0.8 + (nr % 5) * 0.1) + nr * 13.7) % (2 * lang);
    // Die Bildzeit kann beim ersten Bild knapp unter null liegen
    if (t < 0) t += 2 * lang;
    if (t > lang) t = 2 * lang - t;
    const i = Math.min(lang - 1, Math.floor(t)), f = t - i, [ax, ay] = weg[i], [bx, by] = weg[i + 1];
    const seite = nr % 2 ? 0.28 : -0.28;
    return { x: ax + (bx - ax) * f + seite, y: ay + (by - ay) * f + seite, nr };
  });
}

const JACKEN = ['#c4472f', '#2f6fb0', '#3f8a4a', '#d9962b', '#7a54a8'];

export function zeichneSpaziergaenger(m: Maler, cx: number, cy: number, p: Spaziergaenger): void {
  const X = m.X, h = m.tw * 0.2, huepf = Math.abs(Math.sin(m.zeit_s * 5 + p.nr * 2)) * h * 0.08;
  X.fillStyle = 'rgba(20,30,15,.25)';
  X.beginPath(); X.ellipse(cx, cy, h * 0.28, h * 0.12, 0, 0, Math.PI * 2); X.fill();
  X.fillStyle = JACKEN[p.nr % JACKEN.length];
  m.rundRechteck(cx - h * 0.2, cy - h * 0.72 - huepf, h * 0.4, h * 0.66, h * 0.18); X.fill();
  m.kreis(cx, cy - h * 0.9 - huepf, h * 0.19, '#f0c7a0');
}

const VOGEL_ABSTAND_S = 40, VOGEL_FLUG_S = 9;

/** Alle 40 s zieht ein kleiner Schwarm quer über den Bildschirm; dazwischen ist der Himmel leer. */
export function voegel(zeit_s: number, breite_px: number, hoehe_px: number): Array<{ x: number; y: number; schlag: number }> {
  const t = (zeit_s + VOGEL_ABSTAND_S - 6) % VOGEL_ABSTAND_S;
  if (t >= VOGEL_FLUG_S) return [];
  const flug = Math.floor((zeit_s + VOGEL_ABSTAND_S - 6) / VOGEL_ABSTAND_S);
  const hoch = hoehe_px * (0.14 + (flug % 3) * 0.1), x = -60 + (t / VOGEL_FLUG_S) * (breite_px + 120);
  return [0, 1, 2].map((i) => ({ x: x - i * 18, y: hoch + i * 9 + Math.sin(t * 2 + i) * 4, schlag: Math.sin(zeit_s * 9 + i) }));
}

export function zeichneVoegel(m: Maler, breite_px: number, hoehe_px: number): void {
  const X = m.X, liste = voegel(m.zeit_s, breite_px, hoehe_px);
  if (!liste.length) return;
  X.strokeStyle = 'rgba(45,45,50,.75)'; X.lineWidth = 1.6; X.lineCap = 'round';
  X.beginPath();
  for (const v of liste) { X.moveTo(v.x - 6, v.y - v.schlag * 3); X.lineTo(v.x, v.y); X.lineTo(v.x + 6, v.y - v.schlag * 3); }
  X.stroke();
}
