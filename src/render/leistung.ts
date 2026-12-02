import tokens from '../../design/tokens.json';
import { KATALOG } from '../core/katalog';
import type { Kamera } from './kamera';
import type { Maler } from './maler';
import type { Szene } from './szene';

/** Rechteck auf der Leinwand in px (Schild oder Größenmarke), für die Kollisionsregel DESIGN 16.3. */
export interface SchildRechteck { x: number; y: number; w: number; h: number }

const L = tokens.karte.leistung_schild, MF = tokens.menue.farbe;

/** Berührt das Rechteck (x|y|w|h) samt Lücke `luecke_px` eines der Rechtecke? Gleiche Kante zählt als Berührung. */
export function schildVerdeckt(gelegt: ReadonlyArray<SchildRechteck>, x: number, y: number, w: number, h: number): boolean {
  const ax = x - L.luecke_px, ay = y - L.luecke_px, aw = w + 2 * L.luecke_px, ah = h + 2 * L.luecke_px;
  return gelegt.some((q) => !(ax + aw < q.x || q.x + q.w < ax || ay + ah < q.y || q.y + q.h < ay));
}

/**
 * NR25 (DESIGN 16.3): Leistungsschild je Trassenstück. Die Steuerung liefert die Schilder nach Last absteigend; in dieser
 * Reihenfolge gelegt, entfällt jedes, das ein schon gelegtes Schild oder eine Größenmarke des Vorschlags berührt. Text immer
 * waagrecht (Bildschirmkoordinaten). Kein Weichzeichner (NR12 R2): der „weiche Schatten“ ist eine um 1 px versetzte Fläche.
 * Gibt die gelegten Schilder zurück – ein Haus-kW-Schild, das eines davon berührt, entfällt (szene.ts).
 */
export function zeichneLeistungSchilder(m: Maler, k: Kamera, s: Szene, marken: ReadonlyArray<SchildRechteck>, sperren: ReadonlyArray<SchildRechteck> = []): SchildRechteck[] {
  const gelegt: SchildRechteck[] = [];
  if (!s.leistung_schilder?.length || k.tw < L.ab_kachel_px) return gelegt;
  const { X } = m, platz = [...marken];
  const fett = `700 ${L.schrift_px}px "Manrope",system-ui,sans-serif`, halb = `600 ${L.schrift_px}px "Manrope",system-ui,sans-serif`;
  for (const sch of s.leistung_schilder) {
    const trenn = sch.text.indexOf(' / ');
    const a = trenn < 0 ? sch.text : sch.text.slice(0, trenn), b = trenn < 0 ? '' : sch.text.slice(trenn);
    X.font = fett; const wa = X.measureText(a).width;
    X.font = halb; const wb = b ? X.measureText(b).width : 0;
    const fahne = sch.typ ? L.fahne_px : 0;
    const w = fahne + 2 * L.innen_px + wa + wb, h = L.hoehe_px;
    // T1: Mitte des Stücks, sonst die nächsten Felder desselben Stücks; Blasen und Warndreiecke dürfen die Zahl nicht verdecken
    const mitteXY: [number, number] = k.mitte(sch.x, sch.y);
    const kandidaten = [[sch.x, sch.y], ...(sch.felder ?? []).map((f) => [f.x, f.y]).filter(([fx, fy]) => fx !== sch.x || fy !== sch.y)
      .sort((p, q) => Math.hypot(...k.mitte(p[0], p[1]).map((v, i) => v - mitteXY[i]) as [number, number]) - Math.hypot(...k.mitte(q[0], q[1]).map((v, i) => v - mitteXY[i]) as [number, number]))];
    let ort: { x: number; y: number } | null = null;
    for (const [fx, fy] of kandidaten) {
      const [cx, cy] = k.mitte(fx, fy), x = cx - w / 2, y = cy - h / 2 + L.versatz_y_px;
      if (!schildVerdeckt(platz, x, y, w, h) && !schildVerdeckt(sperren, x, y, w, h)) { ort = { x, y }; break; }
    }
    if (!ort) continue;
    const { x, y } = ort;
    const r: SchildRechteck = { x, y, w, h };
    platz.push(r); gelegt.push(r);
    m.rundRechteck(x, y + 1, w, h, L.radius_px); X.fillStyle = L.schatten; X.fill();
    m.rundRechteck(x, y, w, h, L.radius_px); X.fillStyle = L.grund; X.fill();
    if (sch.typ) {
      X.save(); X.clip(); X.fillStyle = KATALOG[sch.typ].farbe ?? MF.kontur; X.fillRect(x, y, fahne, h); X.restore();
    }
    X.strokeStyle = L.rand; X.lineWidth = 1; X.stroke();
    X.textAlign = 'left'; X.textBaseline = 'middle';
    X.font = fett; X.fillStyle = MF.kontur; X.fillText(a, x + fahne + L.innen_px, y + h / 2 + 0.5);
    if (b) { X.font = halb; X.fillStyle = MF.text_gedaempft; X.fillText(b, x + fahne + L.innen_px + wa, y + h / 2 + 0.5); }
    X.textBaseline = 'alphabetic';
  }
  return gelegt;
}
