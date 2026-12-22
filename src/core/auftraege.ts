import { KATALOG, type TypId } from './katalog';
import type { Spiel } from './spiel';
import type { Dorfziel, DorfzielArt } from './typen';

export interface Auftrag {
  id: string;
  text: string;
  taler: number;
  /** V3: wer aus dem Dorf bittet, mit einem Satz Geschichte (erfundene Figuren, keine Fachaussagen). */
  geber: string;
  satz: string;
  erfuellt: (s: Spiel) => boolean;
}

export const AUFTRAEGE: ReadonlyArray<Auftrag> = [
  { id: 'c1', geber: 'Oma Frieda', satz: '„Mein Ofen qualmt und mein Rücken mag keine Kohleneimer mehr.“', taler: 10, text: 'Versorge dein erstes Haus: Leitung von der Heizzentrale bis ans Haus legen, Station kaufen',
    erfuellt: (s) => s.stand.objekte.filter((o) => KATALOG[o.typ].kategorie === 'haus' && s.netz.warm.has(o.id)).length >= 1 },
  { id: 'c2', geber: 'Bäcker Korbinian', satz: '„Wenn Frieda es warm hat, will ich das auch – ich steh um drei Uhr auf.“', taler: 10, text: 'Versorge ein zweites Haus – reicht die Leitung für beide?',
    erfuellt: (s) => s.stand.objekte.filter((o) => KATALOG[o.typ].kategorie === 'haus' && s.netz.warm.has(o.id)).length >= 2 },
  // A81: Abholen an den Häusern gibt es nicht mehr – Kennung 'col' bleibt, damit alte Spielstände den Auftrag behalten
  { id: 'col', geber: 'Kassiererin Vroni', satz: '„Ich führe das Dorfbuch. Zeig mir die erste Abrechnung!“', taler: 5, text: 'Erlebe deine erste Monatsabrechnung: am Monatsende zahlen deine Kunden automatisch', erfuellt: (s) => !!s.stand.erledigt.collect },
  { id: 'h3', geber: 'Wirtin Resi', satz: '„Am Stammtisch reden alle vom Netz. Zwei Nachbarn wollen mitmachen.“', taler: 10, text: 'Schließ zwei weitere Häuser an: Station kaufen und Leitung im Bauabschnitt legen', erfuellt: (s) => s.netz.warm.size >= 4 },
  { id: 'grant', geber: 'Kassiererin Vroni', satz: '„Es gibt Zuschüsse, man muss sie nur beantragen.“', taler: 5, text: 'Stelle im Abrechnungsbüro einen Förderantrag', erfuellt: (s) => !!s.stand.erledigt.grant },
  { id: 'hz2', geber: 'Schreiner Sepp', satz: '„So viele Häuser – dein Heizhaus braucht Verstärkung.“', taler: 15, text: 'Baue die Heizzentrale auf Stufe 2 aus', erfuellt: (s) => s.hzStufe >= 2 },
  { id: 'fund', geber: 'Kassiererin Vroni', satz: '„Der Bescheid ist da. Lass ihn nicht in der Schublade liegen.“', taler: 15, text: 'Baue etwas mit bewilligter Förderung', erfuellt: (s) => !!s.stand.erledigt.funded },
  { id: 'obs', geber: 'Landwirt Alois', satz: '„Das Gestrüpp da stört seit Jahren. Pack mal an.“', taler: 5, text: 'Räume ein Hindernis weg (Felsen, Gestrüpp)', erfuellt: (s) => !!s.stand.erledigt.obs },
  { id: 'main', geber: 'Bademeisterin Kathi', satz: '„Das Becken ist kalt und die Kinder maulen.“', taler: 25, text: 'Verlege eine ausreichend starke Leitung zum Hallenbad und unterschreib den Vertrag',
    erfuellt: (s) => s.stand.objekte.some((o) => o.typ === 'bad' && o.zustand === 'vertrag') },
  { id: 'saw', geber: 'Säger Xaver', satz: '„Bei mir bleibt Wärme übrig. Hol sie dir.“', taler: 15, text: 'Hol dir die Abwärme vom Sägewerk',
    erfuellt: (s) => s.stand.objekte.some((o) => o.typ === 'gewerbe' && o.zustand === 'vertrag' && s.netz.anschluss.has(o.id)) },
  { id: 'h8', geber: 'Bürgermeisterin Zenzi', satz: '„Acht Kunden – dann steht das in der Gemeindezeitung.“', taler: 20, text: 'Versorge 8 Kunden', erfuellt: (s) => s.netz.warm.size >= 8 },
  { id: 'deko', geber: 'Gärtnerin Liesl', satz: '„Ein warmes Dorf darf auch schön sein.“', taler: 10, text: 'Verschönere dein Dorf mit 5 Deko-Stücken', erfuellt: (s) => s.stand.deko_anzahl >= 5 },
  { id: 'hz3', geber: 'Schreiner Sepp', satz: '„Größer geht noch. Ich hab schon das Richtfest im Kopf.“', taler: 30, text: 'Vergrößere die Heizzentrale auf Stufe 3', erfuellt: (s) => s.hzStufe >= 3 },
];

// ---------- V3: laufende Dorfziele nach den festen Aufträgen ----------

export const DORFZIEL_TALER = 5;
const KASSE_SCHRITT_EUR = 2000;

const ERZAEHLER: Record<DorfzielArt, ReadonlyArray<readonly [string, string]>> = {
  haeuser: [['Wirtin Resi', '„Am Nachbartisch friert noch jemand.“'], ['Bäcker Korbinian', '„Meine Schwester zieht nach – sie will es auch warm.“']],
  deko: [['Gärtnerin Liesl', '„Die Dorfstraße sieht noch etwas nackt aus.“'], ['Oma Frieda', '„Ich hätte gern etwas Schönes vor dem Fenster.“']],
  kasse: [['Kassiererin Vroni', '„Ein Polster in der Kasse lässt mich ruhig schlafen.“'], ['Bürgermeisterin Zenzi', '„Spar was an, wir haben noch Pläne.“']],
  abrechnung: [['Kassiererin Vroni', '„Am Monatsende schau ich wieder ins Dorfbuch.“'], ['Oma Frieda', '„Komm nächsten Monat auf einen Kaffee vorbei.“']],
};
const REIHE: ReadonlyArray<DorfzielArt> = ['haeuser', 'deko', 'kasse'];

const istHaus = (t: TypId): boolean => KATALOG[t].kategorie === 'haus';
const warmeHaeuser = (s: Spiel): number => s.stand.objekte.filter((o) => istHaus(o.typ) && s.netz.warm.has(o.id)).length;
/** Gezählt wird, was wirklich im Dorf steht – Aufstellen und Abreißen im Kreis bringt nichts. */
const dekoStuecke = (s: Spiel): number => s.stand.objekte.filter((o) => KATALOG[o.typ].kategorie === 'deko').length;
/** So viele Deko-Stücke erlaubt das Dorf auf der jetzigen Stufe höchstens. */
const dekoGrenze = (s: Spiel): number => (Object.keys(KATALOG) as TypId[])
  .filter((t) => KATALOG[t].kategorie === 'deko')
  .reduce((n, t) => { const g = KATALOG[t].grenze; return n + (g ? g[Math.min(g.length - 1, Math.max(0, s.hzStufe - 1))] : 0); }, 0);

/** Das nächste erreichbare Ziel; die Monatsabrechnung geht immer. */
function neuesDorfziel(s: Spiel, nr: number): Dorfziel {
  const marke = s.stand.dorfziel?.deko_marke;
  const merke = marke === undefined ? {} : { deko_marke: marke };
  for (let i = 0; i < REIHE.length; i++) {
    const art = REIHE[(nr - 1 + i) % REIHE.length];
    if (art === 'haeuser') {
      const ist = warmeHaeuser(s);
      if (ist < s.stand.objekte.filter((o) => istHaus(o.typ)).length) return { nr, art, soll: ist + 1, ...merke };
    } else if (art === 'deko') {
      const soll = Math.max(dekoStuecke(s), marke ?? 0) + 2;
      if (soll <= Math.floor(dekoGrenze(s) / 2)) return { nr, art, soll, deko_marke: soll };
    } else {
      const soll = Math.ceil((s.stand.geld_eur + KASSE_SCHRITT_EUR) / 500) * 500;
      if (soll <= s.kassengrenze_eur()) return { nr, art, soll, ...merke };
    }
  }
  return { nr, art: 'abrechnung', soll: (s.stand.letzte_abrechnung?.monat ?? 0) + 1, ...merke };
}

export function dorfzielAuftrag(z: Dorfziel): Auftrag {
  const [geber, satz] = ERZAEHLER[z.art][(z.nr - 1) % ERZAEHLER[z.art].length];
  const text = z.art === 'haeuser' ? `Dorfziel: ${z.soll} ${z.soll === 1 ? 'Haus' : 'Häuser'} warm versorgen`
    : z.art === 'deko' ? `Dorfziel: ${z.soll} Deko-Stücke im Dorf aufstellen`
      : z.art === 'kasse' ? `Dorfziel: ${z.soll.toLocaleString('de-DE')} € in der Kasse haben`
        : 'Dorfziel: die nächste Monatsabrechnung erleben';
  const erfuellt = (s: Spiel): boolean => z.art === 'haeuser' ? warmeHaeuser(s) >= z.soll
    : z.art === 'deko' ? dekoStuecke(s) >= z.soll
      : z.art === 'kasse' ? s.stand.geld_eur >= z.soll
        : (s.stand.letzte_abrechnung?.monat ?? 0) >= z.soll;
  return { id: `dz-${z.nr}`, taler: DORFZIEL_TALER, geber, satz, text, erfuellt };
}

function belohnen(s: Spiel, a: Auftrag): void {
  s.stand.taler += a.taler;
  s.ereignisse.push({ art: 'hinweis', text: `Auftrag geschafft! +${a.taler} Dorftaler` });
}

/** Prüft alle Aufträge, schreibt Belohnungen gut und gibt den offenen Auftrag oder das offene Dorfziel zurück. */
export function pruefeAuftraege(s: Spiel): Auftrag {
  for (const a of AUFTRAEGE) {
    if (!s.stand.erledigt[a.id] && a.erfuellt(s)) {
      s.stand.erledigt[a.id] = true;
      belohnen(s, a);
    }
  }
  const offen = AUFTRAEGE.find((a) => !s.stand.erledigt[a.id]);
  if (offen) return offen;
  const z = s.stand.dorfziel ?? (s.stand.dorfziel = neuesDorfziel(s, 1));
  const a = dorfzielAuftrag(z);
  if (!a.erfuellt(s)) return a;
  belohnen(s, a);
  return dorfzielAuftrag(s.stand.dorfziel = neuesDorfziel(s, z.nr + 1));
}
