import { KATALOG, KONSTANTEN, type TypId } from './katalog';
import { KARTE_OBEN_Y, KEIN_FELD, feldVon, schluessel } from './feld';
import { bedarfKw, belegtId, istKunde, randFelder } from './netz';
import { kleinsteLeitung, zaehltFuerVorschau } from './rohrvorschau';
import type { Netz, Objekt } from './typen';

/**
 * NR29: Bauvorschlag für die nächste Leitung – ein Weg vom Kettenende zu den nächsten nicht versorgten Häusern samt der
 * kleinsten passenden Größe je Feld. Rein: Sperren und Kosten je Feld kommen fertig aus spiel.ts (AE-NR29-1); der Vorschlag
 * zeichnet und baut nichts (AE-NR29-2, Simon 2026-11-06: „kein automatischer Hausanschluss“).
 */

/** Spielwerte. `max_luecke_felder`: so viele Wegfelder darf ein Teilstück höchstens haben (bis einschließlich Randfeld am Haus);
 *  `knick_aufschlag`: Aufschlag je Richtungswechsel in Vielfachen des Grundpreises (gerade Leitungen bevorzugt). */
export const VORSCHLAG = { max_luecke_felder: 8, knick_aufschlag: 0.25 } as const;

export interface VorschlagFeld { feld: number; typ: TypId; last_kw: number; bahn: boolean }
export interface BauVorschlag {
  /** in Zugrichtung ab dem Feld nach dem Start */
  felder: VorschlagFeld[];
  /** Objekt-IDs der erreichten Häuser, in Reihenfolge */
  haeuser: number[];
  /** Weg Start → Heizzentrale trägt die zusätzliche Last */
  zuleitung_reicht: boolean;
  /** Die Leitungsgrenze hat den Weg abgeschnitten (es gäbe noch mehr zu bauen); `haeuser` kann dann leer sein */
  gekuerzt: boolean;
}
export interface VorschlagEingabe {
  netz: Netz; objekte: readonly Objekt[]; start: number;
  /** Kosten je Feld (Index wie belegtId); Infinity = nicht begehbar */
  kosten: Float64Array;
  /** Liegt das Feld auf den Gleisen? Die Bahnzeilen kennt nur nordviertel.ts, das der reine Kern nicht importiert (AE-NR29-1). */
  bahn: (feld: number) => boolean;
  /** So viele Leitungsfelder darf der Spieler noch legen (Leitungsgrenze der Heizzentralen-Stufe, spiel.ts platzieren). */
  freie_leitungsfelder: number;
}

const N = KONSTANTEN.feldanzahl;
/** Index der Kostenkarte = Feldnummer − erster Schlüssel der Karte (dieselbe Zählung wie belegungskarte/belegtId in netz.ts). */
const ERSTER_SCHLUESSEL = KARTE_OBEN_Y * N;
const RICHTUNGEN: ReadonlyArray<readonly [number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const KEINE_RICHTUNG = -1;
/** Grundpreis je Wegfeld (25er-Leitung); die Kostenkarte in spiel.ts baut darauf auf, der Knick-Aufschlag ist ein Vielfaches davon. */
export const GRUNDPREIS_EUR = (KATALOG.d25.kosten_eur as number[])[0];
const KNICK_EUR = VORSCHLAG.knick_aufschlag * GRUNDPREIS_EUR;
const STUFEN = VORSCHLAG.max_luecke_felder;

/** Ziel-Häuser: Häuser, die zählen würden (Kunde oder ohne Station), aber noch an keiner verbundenen Leitung liegen. */
function offeneHaeuser(netz: Netz, objekte: readonly Objekt[]): Objekt[] {
  return objekte.filter((o) => KATALOG[o.typ].kategorie === 'haus' && zaehltFuerVorschau(o) && !netz.anschluss.has(o.id));
}

/** Kleiner binärer Heap über Zustände; Gleichstand: kleinere Feldnummer zuerst (Bauplan „kleinere Feldnummer gewinnt“). */
class Heap {
  private kosten: number[] = [];
  private feld: number[] = [];
  private zustand: number[] = [];
  get leer(): boolean { return this.kosten.length === 0; }
  private vor(i: number, j: number): boolean {
    return this.kosten[i] < this.kosten[j] || (this.kosten[i] === this.kosten[j] && (this.feld[i] < this.feld[j] || (this.feld[i] === this.feld[j] && this.zustand[i] < this.zustand[j])));
  }
  private tausch(i: number, j: number): void {
    [this.kosten[i], this.kosten[j]] = [this.kosten[j], this.kosten[i]];
    [this.feld[i], this.feld[j]] = [this.feld[j], this.feld[i]];
    [this.zustand[i], this.zustand[j]] = [this.zustand[j], this.zustand[i]];
  }
  rein(kosten: number, feld: number, zustand: number): void {
    this.kosten.push(kosten); this.feld.push(feld); this.zustand.push(zustand);
    for (let i = this.kosten.length - 1; i > 0;) {
      const p = (i - 1) >> 1;
      if (!this.vor(i, p)) break;
      this.tausch(i, p); i = p;
    }
  }
  /** Nimmt den kleinsten Eintrag heraus und gibt [kosten, zustand] zurück. */
  raus(): [number, number] {
    const oben: [number, number] = [this.kosten[0], this.zustand[0]];
    const k = this.kosten.pop() as number, f = this.feld.pop() as number, z = this.zustand.pop() as number;
    if (this.kosten.length) {
      this.kosten[0] = k; this.feld[0] = f; this.zustand[0] = z;
      for (let i = 0; ;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < this.kosten.length && this.vor(l, m)) m = l;
        if (r < this.kosten.length && this.vor(r, m)) m = r;
        if (m === i) break;
        this.tausch(i, m); i = m;
      }
    }
    return oben;
  }
}

export function bauVorschlag(e: VorschlagEingabe): BauVorschlag | null {
  const { netz, objekte, start, kosten } = e;
  if (!netz.tiefe.has(start)) return null;
  const offen = offeneHaeuser(netz, objekte);
  // Randfeld → offene Häuser daran (aufsteigende ID, damit die Reihenfolge der Häuser nicht von der Objektliste abhängt).
  const amRand = new Map<number, Objekt[]>();
  for (const o of [...offen].sort((a, b) => a.id - b.id)) {
    for (const [x, y] of randFelder(o)) {
      const k = schluessel(x, y), liste = amRand.get(k);
      if (liste) liste.push(o); else amRand.set(k, [o]);
    }
  }

  const anzahl = kosten.length;
  // Zustand = (Feldindex, Richtung, Wegfelder seit dem Kettenende − 1); einmal je Berechnung angelegt, je Teilstück zurückgesetzt.
  const abstand = new Float64Array(anzahl * 4 * STUFEN).fill(Infinity);
  const vorher = new Int32Array(anzahl * 4 * STUFEN);
  const beruehrt: number[] = [];
  // Wegfelder und ihre Nachbarn: ein neues Teilstück darf sie nicht berühren, sonst entstünde ein Ring (außer am Kettenende).
  const gesperrt = new Uint8Array(anzahl);
  const erreicht = new Set<number>();

  const nachbarn = (k: number): number[] => {
    const [x, y] = feldVon(k);
    const r: number[] = [];
    for (const [dx, dy] of RICHTUNGEN) {
      const nx = x + dx;
      const nk = schluessel(nx, y + dy), i = nk - ERSTER_SCHLUESSEL;
      r.push(nx < 0 || nx >= N || i < 0 || i >= anzahl ? KEIN_FELD : nk);
    }
    return r;
  };
  const begehbar = (k: number): boolean => k !== KEIN_FELD && kosten[k - ERSTER_SCHLUESSEL] < Infinity && !gesperrt[k - ERSTER_SCHLUESSEL];
  const offenesZiel = (k: number): boolean => (amRand.get(k) ?? []).some((o) => !erreicht.has(o.id));

  /** Billigster Weg vom Kettenende zum nächsten Randfeld eines offenen Hauses, höchstens STUFEN Felder; null = keins erreichbar. */
  const teilstueck = (ende: number, richtung: number): { felder: number[]; richtung: number } | null => {
    for (const z of beruehrt) abstand[z] = Infinity;
    beruehrt.length = 0;
    const heap = new Heap();
    const setze = (k: number, r: number, stufe: number, wert: number, von: number): void => {
      const z = ((k - ERSTER_SCHLUESSEL) * 4 + r) * STUFEN + stufe;
      if (wert >= abstand[z]) return;
      if (abstand[z] === Infinity) beruehrt.push(z);
      abstand[z] = wert; vorher[z] = von;
      heap.rein(wert, k, z);
    };
    const schritt = (von: number, vonRichtung: number, stufe: number, wert: number, vonZustand: number): void => {
      nachbarn(von).forEach((nk, r) => {
        if (!begehbar(nk)) return;
        const knick = vonRichtung !== KEINE_RICHTUNG && r !== vonRichtung ? KNICK_EUR : 0;
        setze(nk, r, stufe, wert + kosten[nk - ERSTER_SCHLUESSEL] + knick, vonZustand);
      });
    };
    schritt(ende, richtung, 0, 0, -1);
    while (!heap.leer) {
      const [wert, z] = heap.raus();
      if (wert > abstand[z]) continue;
      const stufe = z % STUFEN, r = Math.floor(z / STUFEN) % 4, k = Math.floor(z / (STUFEN * 4)) + ERSTER_SCHLUESSEL;
      if (offenesZiel(k)) {
        const felder: number[] = [];
        for (let y = z; y !== -1; y = vorher[y]) felder.push(Math.floor(y / (STUFEN * 4)) + ERSTER_SCHLUESSEL);
        return { felder: felder.reverse(), richtung: r };
      }
      if (stufe + 1 < STUFEN) schritt(k, r, stufe + 1, wert, z);
    }
    return null;
  };

  const sperren = (k: number, mitNachbarn: boolean): void => {
    gesperrt[k - ERSTER_SCHLUESSEL] = 1;
    if (mitNachbarn) for (const nk of nachbarn(k)) if (nk !== KEIN_FELD) gesperrt[nk - ERSTER_SCHLUESSEL] = 1;
  };

  const lasten = lastRechner(netz, objekte, start);
  // Gierige Kette (Bauplan Entscheidung 4 A): vom Kettenende zum nächst-günstigen offenen Haus, von dort weiter.
  let weg: number[] = [], last_kw: number[] = [], wechsel: Wechsel[] = [];
  const haeuser: Objekt[] = [];
  let ende = start, richtung = KEINE_RICHTUNG, gekuerzt = false;
  for (;;) {
    const t = teilstueck(ende, richtung);
    if (!t) break;
    // Mehr Felder, als die Leitungsgrenze noch zulässt, kann der Spieler nicht legen: das Teilstück endet dort.
    const teil = t.felder.slice(0, Math.max(0, e.freie_leitungsfelder - weg.length));
    if (!teil.length) { gekuerzt = true; break; }
    const neu: Objekt[] = [];
    for (const k of teil) for (const o of amRand.get(k) ?? []) if (!erreicht.has(o.id) && !neu.includes(o)) neu.push(o);
    const probe = [...weg, ...teil], lp = lasten(probe), probe_kw = lp.last_kw;
    if (kleinsteLeitung(netz, probe_kw[0]) === null) break;
    for (const o of neu) { erreicht.add(o.id); haeuser.push(o); }
    weg = probe; last_kw = probe_kw; wechsel = lp.wechsel;
    if (teil.length < t.felder.length) { gekuerzt = true; break; }
    sperren(ende, true);
    t.felder.forEach((k, i) => sperren(k, i < t.felder.length - 1));
    ende = t.felder[t.felder.length - 1];
    richtung = t.richtung;
  }
  // Ohne Kürzung endet jedes Teilstück an einem Haus; ein gekürzter Weg darf auch vor dem ersten Haus enden.
  if (!weg.length) return null;

  const felder = weg.map((feld, i) => ({ feld, typ: kleinsteLeitung(netz, last_kw[i]) as TypId, last_kw: last_kw[i], bahn: e.bahn(feld) }));
  return { felder, haeuser: haeuser.map((o) => o.id), zuleitung_reicht: zuleitungReicht(netz, start, last_kw[0], wechsel), gekuerzt };
}

/**
 * Last je Wegfeld, wenn der Weg ab `start` gebaut wäre. Der Anschluss je Haus folgt derselben Regel wie berechneNetz (A57):
 * je Randfeld in derselben Reihenfolge der Wert „Leitungsende 0, sonst 1000“ plus Tiefe, das kleinste gewinnt. Darum zählen
 * auch schon versorgte Häuser, die bisher an einer vorbeilaufenden Leitung hängen und an den neuen Weg wechseln würden, und der
 * Start verliert sein Leitungsende. Die Last eines Felds enthält alle Häuser an diesem und an späteren Feldern.
 * `wechsel`: Kunden, die heute schon in netz.last_kw stecken und an den neuen Weg wechseln, mit ihrem alten Anschlussfeld.
 */
function lastRechner(netz: Netz, objekte: readonly Objekt[], start: number): (weg: readonly number[]) => { last_kw: number[]; wechsel: Wechsel[] } {
  const kinder = new Map<number, number>();
  for (const p of netz.eltern.values()) if (p !== KEIN_FELD) kinder.set(p, (kinder.get(p) ?? 0) + 1);
  const anliegend = new Map<number, Objekt[]>();
  for (const o of objekte) {
    if (!zaehltFuerVorschau(o) || netz.anschluss.get(o.id)?.feld === KEIN_FELD) continue;
    for (const [x, y] of randFelder(o)) {
      const k = schluessel(x, y), liste = anliegend.get(k);
      if (liste) liste.push(o); else anliegend.set(k, [o]);
    }
  }
  const t_start = netz.tiefe.get(start) as number;
  return (weg) => {
    const index = new Map(weg.map((k, i) => [k, i]));
    const letztes = weg.length - 1;
    const wert = (k: number): number => {
      const i = index.get(k);
      if (i !== undefined) return (i === letztes ? 0 : 1000) + t_start + 1 + i;
      const t = netz.tiefe.get(k);
      if (t === undefined) return Infinity;
      const nachbarn = (kinder.get(k) ?? 0) + (netz.eltern.get(k) !== KEIN_FELD ? 1 : 0) + (k === start ? 1 : 0);
      return (nachbarn <= 1 ? 0 : 1000) + t;
    };
    const last_kw = new Array<number>(weg.length).fill(0);
    const wechsel: Wechsel[] = [];
    const gezaehlt = new Set<number>();
    for (const k of weg) {
      for (const o of anliegend.get(k) ?? []) {
        if (gezaehlt.has(o.id)) continue;
        gezaehlt.add(o.id);
        let best = Infinity, bestFeld = KEIN_FELD;
        for (const [x, y] of randFelder(o)) {
          const f = schluessel(x, y), w = wert(f);
          if (w < best) { best = w; bestFeld = f; }
        }
        const i = index.get(bestFeld);
        if (i === undefined) continue;
        last_kw[i] += bedarfKw(o);
        const alt = netz.anschluss.get(o.id);
        if (alt && istKunde(o)) wechsel.push({ bedarf_kw: bedarfKw(o), alt_feld: alt.feld });
      }
    }
    for (let i = letztes - 1; i >= 0; i--) last_kw[i] += last_kw[i + 1];
    return { last_kw, wechsel };
  };
}

/** Kunde, der an den neuen Weg wechselt; seine Last steckt heute in netz.last_kw auf dem Weg ab `alt_feld` zur Heizzentrale. */
interface Wechsel { bedarf_kw: number; alt_feld: number }

/**
 * Trägt jedes Feld von `start` bis zur Heizzentrale die zusätzliche Last? Auch eine heute schon überlastete Zuleitung → false.
 * Ein wechselnder Kunde ist in `zusatz_kw` enthalten und steckt heute schon in netz.last_kw auf seinem alten Weg; auf den
 * Feldern dieses alten Wegs wird er abgezogen, sonst zählte er dort doppelt.
 */
function zuleitungReicht(netz: Netz, start: number, zusatz_kw: number, wechsel: readonly Wechsel[]): boolean {
  const abzug_kw = new Map<number, number>();
  for (const w of wechsel) for (let f = w.alt_feld; f !== KEIN_FELD; f = netz.eltern.get(f) as number) abzug_kw.set(f, (abzug_kw.get(f) ?? 0) + w.bedarf_kw);
  for (let f = start; f !== KEIN_FELD; f = netz.eltern.get(f) as number) {
    const typ = (netz.nachId.get(belegtId(netz.belegung, f)) as Objekt).typ;
    const heute_kw = (netz.last_kw.get(f) as number) - (abzug_kw.get(f) ?? 0);
    if ((KATALOG[typ].kapazitaet_kw as number) * netz.spreizung_faktor - heute_kw < zusatz_kw) return false;
  }
  return true;
}
