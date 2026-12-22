/**
 * V1 Ton: kurze Klänge, im Gerät erzeugt (Web Audio) – keine Dateien, offline. Abschaltbar in den Dorf-Einstellungen.
 * Ohne Audio-Unterstützung bleibt alles still, nie ein Fehler. Ton erst nach der ersten Berührung.
 */
import { AUFTRAEGE } from '../core/auftraege';
import { KATALOG } from '../core/katalog';
import type { Ereignis, Spiel } from '../core/spiel';
import { beiEinstellungsAenderung, einstellungenLesen, tonAn } from './einstellungen';

export type Anlass = 'tippen' | 'bauen' | 'warm' | 'abrechnung' | 'auftrag' | 'warnung';
export interface Note { hz: number; start_s: number; dauer_s: number; form: OscillatorType; laut: number }
const note = (hz: number, start_s: number, dauer_s: number, form: OscillatorType = 'sine', laut = 0.12): Note => ({ hz, start_s, dauer_s, form, laut });

export const KLAENGE: Readonly<Record<Anlass, readonly Note[]>> = {
  tippen: [note(660, 0, 0.05, 'sine', 0.06)],
  bauen: [note(180, 0, 0.09, 'square', 0.06), note(240, 0.08, 0.09, 'square', 0.06)],
  warm: [note(523, 0, 0.18, 'triangle'), note(659, 0.1, 0.18, 'triangle'), note(784, 0.2, 0.3, 'triangle')],
  abrechnung: [note(988, 0, 0.08), note(1319, 0.08, 0.22)],
  auftrag: [note(523, 0, 0.12, 'triangle'), note(784, 0.12, 0.12, 'triangle'), note(1047, 0.24, 0.35, 'triangle')],
  warnung: [note(392, 0, 0.16, 'sawtooth', 0.07), note(294, 0.18, 0.26, 'sawtooth', 0.07)],
};

/** Derselbe Klang höchstens einmal je Zeitfenster (mehrere Häuser werden gleichzeitig warm, eine Leitung hat viele Felder). */
export const SPERRE_MS = 150;

export interface TonBild { warm: ReadonlySet<number>; objekte: number; monat: number; auftraege: number }

export function tonBild(spiel: Spiel): TonBild {
  const s = spiel.stand;
  const warm = new Set(s.objekte.filter((o) => KATALOG[o.typ].kategorie === 'haus' && spiel.netz.warm.has(o.id)).map((o) => o.id));
  return {
    warm, objekte: s.objekte.length,
    monat: s.letzte_abrechnung && s.letzte_abrechnung.kunden > 0 ? s.letzte_abrechnung.monat : -1,
    auftraege: AUFTRAEGE.filter((a) => s.erledigt[a.id]).length + (s.dorfziel ? s.dorfziel.nr - 1 : 0),
  };
}

/** Was ist zwischen zwei Blicken passiert? Rein, ohne Browser. */
export function tonAnlaesse(vorher: TonBild, nachher: TonBild): Anlass[] {
  const r: Anlass[] = [];
  if (nachher.objekte > vorher.objekte) r.push('bauen');
  if ([...nachher.warm].some((id) => !vorher.warm.has(id))) r.push('warm');
  if (nachher.monat > vorher.monat) r.push('abrechnung');
  if (nachher.auftraege > vorher.auftraege) r.push('auftrag');
  return r;
}

export function ereignisAnlass(ev: Ereignis): Anlass | null {
  if (ev.art === 'funken') return 'bauen';
  if (ev.art === 'engstelle') return 'warnung';
  return null;
}

export class TonSpieler {
  private ctx: AudioContext | null = null;
  private letzte = new Map<Anlass, number>();
  private vorher: TonBild | null = null;
  constructor(private readonly fabrik: () => AudioContext | null, public an: boolean, private readonly jetzt_ms: () => number = () => Date.now()) {}

  /** Nur aus einer Berührung oder Taste heraus aufrufen – sonst sperrt der Browser den Ton. */
  entsperren(): void {
    if (!this.an) return;
    try {
      this.ctx ??= this.fabrik();
      if (this.ctx?.state === 'suspended') void this.ctx.resume().catch((f: unknown) => console.warn('Ton nicht freigegeben', f));
    } catch (fehler) { console.warn('Ton nicht verfügbar', fehler); }
  }

  spielen(anlass: Anlass): void {
    const ctx = this.ctx;
    if (!this.an || !ctx || ctx.state !== 'running') return;
    const jetzt = this.jetzt_ms();
    if (jetzt - (this.letzte.get(anlass) ?? -Infinity) < SPERRE_MS) return;
    this.letzte.set(anlass, jetzt);
    try {
      for (const n of KLAENGE[anlass]) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + n.start_s;
        o.type = n.form; o.frequency.value = n.hz;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(n.laut, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n.dauer_s);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + n.dauer_s + 0.02);
      }
    } catch (fehler) { console.warn('Klang nicht abspielbar', fehler); }
  }

  ereignis(ev: Ereignis): void { const a = ereignisAnlass(ev); if (a) this.spielen(a); }

  /** Der erste Blick merkt sich nur den Stand: Was beim Laden schon da ist, klingt nicht. */
  beobachten(spiel: Spiel): void {
    const nachher = tonBild(spiel);
    if (this.vorher) for (const a of tonAnlaesse(this.vorher, nachher)) this.spielen(a);
    this.vorher = nachher;
  }
}

function browserKontext(): AudioContext | null {
  const g = globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const K = g.AudioContext ?? g.webkitAudioContext;
  return K ? new K() : null;
}

export const ton = new TonSpieler(browserKontext, tonAn(einstellungenLesen()));
beiEinstellungsAenderung((e) => { ton.an = tonAn(e); });

/** Freischalten bei der ersten Berührung, Tipp-Klang für Knöpfe und Karte. */
export function tonEinrichten(dokument: Document): void {
  const entsperren = (): void => ton.entsperren();
  for (const art of ['pointerdown', 'pointerup', 'keydown']) dokument.addEventListener(art, entsperren, { capture: true, passive: true });
  dokument.addEventListener('click', (e) => {
    const ziel = e.target as Element | null;
    if (ziel?.closest?.('button, input[type="checkbox"], #karte')) { ton.entsperren(); ton.spielen('tippen'); }
  }, { capture: true });
}
