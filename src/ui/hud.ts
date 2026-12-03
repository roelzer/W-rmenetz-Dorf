import type { Auftrag } from '../core/auftraege';
import { bauVorschlagText } from '../core/bauvorschlag-text';
import type { Spiel } from '../core/spiel';
import { quelleReicht } from '../core/verlust-anzeige';
import { h, zahl } from './dom';
import { knopf, sperren, symbol } from './bausteine';
import type { SymbolName } from './symbole';
import { KASSE_VOLL } from './sperrtexte';
import { toast } from './toast';

/** DESIGN.md 16.4: Hinweis beim Antippen des im Tutorial gesperrten Bauvorschlag-Schalters (12.19). */
export const VORSCHLAG_NACH_TUTORIAL = 'Den Bauvorschlag gibt es nach dem Tutorial.';
const VORLESEN_VORSCHLAG = 'Bauvorschlag anzeigen';

/** A84 Treue Nr. 3: Monteur-Anzeige; auf schmalen Handys (unter 700 px) ohne „frei“, damit die Kapseln das Zahnrad nicht verdecken */
export function monteurText(frei: number, gesamt: number, kurz: boolean): string {
  return `${frei}/${gesamt}${kurz ? '' : ' frei'}`;
}

export interface HudAktionen {
  bauen(): void;
  besuchen(): void;
  einstellungen(): void;
  auftrag(): void;
  geldfluss?(): void;
  kwUmschalten(): boolean;
  kwAn(): boolean;
  /** NR25/NR29 (DESIGN 16.4): optional, damit Aufrufer ohne die neuen Schalter (z. B. Tests einzelner Blätter) gültig bleiben */
  leistungUmschalten?(): boolean;
  leistungAn?(): boolean;
  vorschlagUmschalten?(): boolean;
  vorschlagAn?(): boolean;
}

interface Pille { wurzel: HTMLElement; wert: HTMLElement; fuell: HTMLElement; }

function pille(art: string, sym: SymbolName, etikett: string, bei?: () => void): Pille {
  const wert = h('span', { class: 'wert umriss' });
  const fuell = h('i');
  const wurzel = h(bei ? 'button' : 'div', { class: `pille ${art}`, role: bei ? null : 'group', type: bei ? 'button' : null, onclick: bei ?? null, 'data-res': art },
    symbol(sym), h('span', { class: 'etikett' }, etikett), wert, h('span', { class: 'fuell' }, fuell));
  return { wurzel, wert, fuell };
}

/** Obere Anzeigen, Rundbuttons und Zoom. Liest nur vom Spiel, ändert nichts. */
export class Hud {
  readonly wurzel = h('div', { id: 'hud' });
  private geld: Pille;
  /** Spielerbericht 26.11.: Volle Kasse war nur an der Farbe zu erkennen und wirkte wie „kein Geld mehr“. Sitzt im Geld-Knopf. */
  private kasseVoll = h('span', { class: 'kasse-voll', hidden: '' }, KASSE_VOLL);
  private waerme = pille('waerme', 'waerme', 'Wärme');
  private ruf = pille('ruf', 'ruf', 'Ruf');
  private taler = pille('taler', 'taler', 'Taler');
  private monteure = pille('monteure', 'monteur', 'Monteure');
  private name = h('span', { class: 'name umriss' });
  private unter = h('span', { class: 'unter' });
  private auftragText = h('span', { class: 'text' });
  private auftragLohn = h('span', { class: 'lohn' });
  private auftragKarte: HTMLButtonElement;
  private runde: HTMLElement;
  private zoom: HTMLElement;
  private kwKnopf!: HTMLButtonElement;
  private leistungKnopf: HTMLButtonElement | null = null;
  private vorschlagKnopf: HTMLButtonElement | null = null;
  /** DESIGN 16.5: Kennzeile des Vorschlags als Kapsel unten neben der Schalter-Gruppe (nicht tippbar) */
  private kennzeile = h('div', { class: 'vorschlag-kennzeile', hidden: '' });
  private kzZeile = h('span');
  private kzWarnText = h('span');
  private kzWarnung = h('div', { class: 'kz-warnung', hidden: '' });
  /** Zustand des kW-Schalters im Knopf spiegeln */
  kwZeigen(an: boolean): void { schalterZeigen(this.kwKnopf, an); }
  private links: HTMLElement;
  private pillen: HTMLElement;
  private besuch: HTMLButtonElement;
  /** NR13: Tutorial läuft – Auftragskarte und [Dörfer] bleiben versteckt, auch wenn aktualisieren/sichtbar sie zeigen würden */
  private tutorialModusAn = false;

  constructor(private readonly spiel: () => Spiel, a: HudAktionen) {
    this.geld = pille('geld', 'geld', 'Geld', a.geldfluss);
    this.geld.wurzel.append(this.kasseVoll);
    const schild = h('button', { type: 'button', class: 'dorfschild', 'aria-label': 'Dorf-Einstellungen', onclick: a.einstellungen }, this.name, this.unter, symbol('zahnrad', 'zahnrad'));
    this.auftragKarte = h('button', { type: 'button', class: 'auftrag pergament', onclick: a.auftrag },
      h('span', { class: 'marker', 'aria-hidden': 'true' }, '!'), this.auftragText, this.auftragLohn);
    this.links = h('div', { class: 'hud-links' }, schild, this.auftragKarte);
    this.pillen = h('div', { class: 'pillen' }, this.geld.wurzel, this.waerme.wurzel, this.ruf.wurzel, this.taler.wurzel, this.monteure.wurzel);
    const rund = (art: string, sym: SymbolName, text: string, bei: () => void): HTMLButtonElement =>
      h('button', { type: 'button', class: `rund ${art}`, onclick: bei, 'aria-label': text }, h('span', { class: 'kreis' }, symbol(sym)), h('span', { class: 'etikett umriss' }, text));
    this.besuch = rund('besuch', 'karte', 'Dörfer', a.besuchen);
    const bauen = rund('bauen', 'bauen', 'Bauen', a.bauen);
    bauen.setAttribute('data-ziel', 'bauen');
    this.geld.wurzel.setAttribute('data-ziel', 'geld_pille');
    this.waerme.wurzel.setAttribute('data-ziel', 'waerme_pille');
    this.runde = h('div', { class: 'runde' }, this.besuch, bauen);
    this.kwKnopf = h('button', { type: 'button', class: 'zoomknopf ansicht kwknopf', 'aria-label': 'Verbrauch der Häuser anzeigen', 'aria-pressed': String(a.kwAn()), onclick: () => this.kwZeigen(a.kwUmschalten()) }, 'kW');
    this.kwZeigen(a.kwAn());
    // A77 (Simon): keine Knöpfe für Zoomen und Drehen – das geht mit zwei Fingern (am Rechner Mausrad, mittlere Maustaste, Q/E); nur der kW-Schalter bleibt.
    // DESIGN 16.4: Spalte von unten kW · Leistung je Trasse · Bauvorschlag (der nur bei offener Zeichenleiste, stil.css)
    if (a.vorschlagUmschalten && a.vorschlagAn) {
      const umschalten = a.vorschlagUmschalten, an = a.vorschlagAn;
      // knopf() bringt das Verhalten gesperrter Knöpfe mit (12.19: Hinweis und Wackeln statt Aktion), die Form ist die der Schalter
      const k = knopf(symbol('vorschlag'), () => {
        const jetzt = umschalten();
        schalterZeigen(k, jetzt);
        toast(jetzt ? 'Bauvorschlag an' : 'Bauvorschlag aus – du zeichnest frei.');
      });
      k.className = 'zoomknopf ansicht vorschlagknopf';
      k.setAttribute('aria-label', VORLESEN_VORSCHLAG);
      schalterZeigen(k, an());
      this.vorschlagKnopf = k;
    }
    if (a.leistungUmschalten && a.leistungAn) {
      const umschalten = a.leistungUmschalten;
      const k: HTMLButtonElement = h('button', { type: 'button', class: 'zoomknopf ansicht leistungknopf', 'aria-label': 'Leistung je Leitung anzeigen', onclick: () => {
        const jetzt = umschalten();
        schalterZeigen(k, jetzt);
        toast(`Leistung je Leitung: ${jetzt ? 'an' : 'aus'}`);
      } }, symbol('leistung'));
      schalterZeigen(k, a.leistungAn());
      this.leistungKnopf = k;
    }
    this.zoom = h('div', { class: 'zoom' }, this.vorschlagKnopf, this.leistungKnopf, this.kwKnopf);
    this.kzWarnung.append(this.kzWarnText);
    this.kennzeile.append(h('div', { class: 'kz-zeile' }, symbol('vorschlag'), this.kzZeile), this.kzWarnung);
    this.wurzel.append(this.links, this.pillen, this.zoom, this.runde, this.kennzeile);
  }

  /** Ein- und Ausblenden für Startwahl und Besuch (S1, S7). */
  sichtbar(teile: { alles?: boolean; eigene?: boolean }): void {
    this.wurzel.classList.toggle('versteckt', teile.alles === false);
    // Schaltet nur die Gruppen; die Tutorial-Verstecke sitzen an Auftragskarte, [Dörfer] und kW-Schalter selbst und bleiben davon unberührt.
    for (const e of [this.links, this.pillen, this.zoom, this.runde]) e.classList.toggle('versteckt', teile.eigene === false);
  }

  /** NR13 (Bauplan §6), Merge B1: Im Tutorial sind Auftragskarte, [Dörfer] und der kW-Schalter weg; [Bauen], Pillen und Dorfschild bleiben. */
  tutorialModus(an: boolean): void {
    this.tutorialModusAn = an;
    // Außerhalb des Tutorials ist die Auftragskarte immer da (ohne Auftrag mit „Alle Aufträge erledigt“), daher zeigt `false` beide
    this.auftragKarte.classList.toggle('versteckt', an);
    this.besuch.classList.toggle('versteckt', an);
    this.kwKnopf.classList.toggle('versteckt', an);
    this.leistungKnopf?.classList.toggle('versteckt', an);
    const v = this.vorschlagKnopf;
    if (!v) return;
    v.classList.toggle('versteckt', an);
    // Ausgeblendet UND gesperrt (DESIGN 16.4): falls der Schalter doch erreichbar ist, erklärt er sich statt umzuschalten
    v.querySelector('.ansicht-schloss')?.remove();
    if (an) {
      sperren(v, VORSCHLAG_NACH_TUTORIAL);
      v.setAttribute('aria-label', `${VORLESEN_VORSCHLAG}, gesperrt, nach dem Tutorial`);
      v.append(symbol('schloss', 'sym ansicht-schloss'));
    } else {
      v.removeAttribute('aria-disabled');
      v.setAttribute('aria-label', VORLESEN_VORSCHLAG);
    }
  }

  /** Kennzeile des Bauvorschlags (DESIGN 16.5); `null` = Kapsel weg. Warnung „zu dünn“ mit Warndreieck, sonst mit Schloss
   *  (Stufe bzw. Leitungsgrenze – beides löst erst der Ausbau der Heizzentrale). */
  vorschlagZeigen(v: Parameters<typeof bauVorschlagText>[0]): void {
    const { zeile, warnung } = bauVorschlagText(v);
    this.kennzeile.hidden = zeile === '';
    this.kzZeile.textContent = zeile;
    this.kzWarnung.hidden = warnung === null;
    this.kzWarnText.textContent = warnung ?? '';
    this.kzWarnung.querySelector('.sym')?.remove();
    if (v && warnung !== null) this.kzWarnung.prepend(symbol(v.zuleitung_reicht ? 'schloss' : 'warndreieck'));
  }

  geldPillePunkt(): [number, number] {
    const r = this.geld.wurzel.querySelector('.sym')!.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }

  aktualisieren(auftrag: Auftrag | null): void {
    const sp = this.spiel(), s = sp.stand, n = sp.netz;
    this.name.textContent = s.name;
    this.unter.textContent = `Stufe ${sp.hzStufe} · Wert ${zahl(sp.dorfwert())}`;
    if (auftrag) {
      if (!this.tutorialModusAn) this.auftragKarte.classList.remove('versteckt');
      this.auftragText.textContent = auftrag.text;
      this.auftragLohn.textContent = `+${auftrag.taler}`;
      this.auftragKarte.setAttribute('aria-label', `Ziele öffnen. Auftrag: ${auftrag.text}. Belohnung ${auftrag.taler} Dorftaler`);
    } else {
      this.auftragText.textContent = 'Alle Aufträge erledigt';
      this.auftragLohn.textContent = '★';
      this.auftragKarte.setAttribute('aria-label', 'Ziele öffnen. Alle Dorfaufträge erledigt.');
    }
    // A81: Keine Münzen mehr an den Häusern – der Balken zeigt, wie voll das Konto im Verhältnis zum Kassenspeicher ist
    const grenze = sp.kassengrenze_eur(), voll = s.geld_eur >= grenze - 0.5;
    if (sp.testwaehrungUnbegrenzt) this.setze(this.geld, '∞ €', 1, 'Unbegrenzt Euro');
    else this.setze(this.geld, `${zahl(s.geld_eur)} €`, s.geld_eur / grenze, `Geld ${zahl(s.geld_eur)} Euro von höchstens ${zahl(grenze)} Euro im Kassenspeicher${voll ? ' – Kasse voll' : ''}. Die Kunden zahlen am Monatsende automatisch`);
    this.geld.wurzel.classList.toggle('mangel', voll);
    const kasseVoll = voll && !sp.testwaehrungUnbegrenzt;
    this.kasseVoll.hidden = !kasseVoll;
    if (this.geld.wurzel.tagName === 'BUTTON') this.geld.wurzel.setAttribute('aria-label', `Geldfluss öffnen. Kontostand: ${sp.testwaehrungUnbegrenzt ? 'unbegrenzt' : zahl(s.geld_eur)} Euro${kasseVoll ? ` – ${KASSE_VOLL}` : ''}`);
    const da = n.verfuegbar_kw, gebraucht = n.genutzt_kw;
    this.setze(this.waerme, `${zahl(gebraucht)}/${zahl(da)} kW`, da > 0 ? gebraucht / da : 0, `Wärme: ${zahl(gebraucht)} von ${zahl(da)} Kilowatt genutzt. Bedarf ${zahl(n.bedarf_kw)} Kilowatt`);
    // F2b: Warnfarbe auch, wenn die Quelle Bedarf und Rohrverlust zusammen nicht schafft (ohne Verlust wie bisher)
    this.waerme.wurzel.classList.toggle('mangel', !quelleReicht(n));
    const ruf = sp.ruf_pct();
    this.setze(this.ruf, `${zahl(ruf)} %`, ruf / 100, `Ruf ${zahl(ruf)} Prozent`);
    this.ruf.wurzel.classList.toggle('schlecht', ruf < 45);
    this.setze(this.taler, zahl(sp.verfuegbareTaler), 0, sp.testwaehrungUnbegrenzt ? 'Unbegrenzt Dorftaler' : `${zahl(s.taler)} Dorftaler`);
    const frei = Math.max(0, sp.monteure() - sp.beschaeftigt());
    const kurz = typeof matchMedia === 'function' && matchMedia('(max-width:699px)').matches;
    this.setze(this.monteure, monteurText(frei, sp.monteure(), kurz), sp.monteure() ? (sp.monteure() - frei) / sp.monteure() : 0, `Monteure: ${frei} von ${sp.monteure()} frei`);
    this.monteure.wurzel.classList.toggle('mangel', frei === 0);
    this.monteure.wurzel.classList.add('waerme');
  }

  private setze(p: Pille, text: string, anteil: number, label: string): void {
    if (p.wert.textContent !== text) p.wert.textContent = text;
    p.fuell.style.width = `${Math.max(0, Math.min(1, anteil)) * 100}%`;
    p.wurzel.setAttribute('aria-label', label);
  }
}

/** DESIGN 16.4: an = eingedrückt (`aria-pressed`), aus = Schrägstrich über dem Symbol (Klasse `aus`, stil.css), nicht blass. */
function schalterZeigen(k: HTMLButtonElement, an: boolean): void {
  k.setAttribute('aria-pressed', String(an));
  k.classList.toggle('aus', !an);
}
