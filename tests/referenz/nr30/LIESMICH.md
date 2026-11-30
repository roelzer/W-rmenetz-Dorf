# Eingefrorene Altstände und Referenzwerte NR30 (Tester-Vorarbeit vor P3, Nachtrag N4)

**Nie neu erzeugen, nie ändern.** Diese Dateien sind das Orakel für „Altstand bitgleich“ (Bauplan
`docs/bauplaene/NR25-29-30.md`, Nachtrag N4, Prüf-Schwerpunkt 3, AE-NR30-4/-5): Alte Spielstände ohne Merkmal
`mit_verlust` ergeben nach P3 exakt dieselben Zahlen wie vorher. Geprüft von `tests/nr30-altstand.test.ts` (Vergleich mit `toBe`).
Wird ein Wert nach P3 rot, ist die Bitgleichheit gebrochen (Eskalation laut Bauplan P3) – nicht die Datei anpassen.

- Erzeugt: 2026-11-30, vom Tester, im Hauptordner auf `claude/hopeful-cori-3pa92y`
- Code-Stand: `src/` wie Commit `7c6a52b` (Merge P2, vor P3; HEAD war `b485dde`, nur Doku-Änderung, `git diff 7c6a52b -- src` leer)
- Wie: einmalige Erzeuger als Vitest-Dateien (Quelltext unten) über die echte Spiel-Schnittstelle, feste Uhrzeiten,
  kein Zufall. Danach gelöscht (nicht eingecheckt).

| Datei | sha256 (Anfang…Ende) | Inhalt |
|---|---|---|
| `altstand-v3-grossnetz.json` | `d41da696…69e2f0` | Format Version 3. Aus `../nr27/altstand-stufe6-layout3.json` weitergespielt: Hallenbad-Vertrag (vorher, Ruf 75 %), ein Abschnitt mit d90/d63-Strang auf Zeile 6 bis zum Sägewerk (Übergang zur d110 per `trassenUmschalten`), d25-Strang auf Zeile 9 (zu dünn → 4 Häuser kalt „leitung“), d50 nach Westen zum Hallenbad; Stationen für alle erreichten Kunden; Sägewerk-Vertrag (Abwärme 60 kW); Großwärmepumpe Modell 1 gekauft, aber noch im Bau (zählt nicht); Vorlauf 65 °C. Ergebnis: 7 Häuser warm, Hallenbad kalt „waerme“. 146 Objekte. |
| `altstand-v2-grossnetz.json` | `13707994…5f5868b4c2` | derselbe Stand im Format Version 2: `version: 2`, `preisstufe: 1` (alte Skala, 12 ct/kWh); lädt mit Befund `migriert`, Preisstufe danach 5 – genau der Wert der V3-Datei. Sonst inhaltlich gleich. |
| `altstand-v3-knapp.json` | `6443ee73…342627` | aus `altstand-v3-grossnetz.json` weitergespielt: Wärmepumpe fertig gebaut und verkauft, Kessel verkauft, Power-to-Heat Modell 2 (75 kW) eingebaut. Quelle 75 + 60 = 135 kW = Bedarf der warmen Kunden (7 Häuser + Hallenbad) → Grenzfall „reicht genau“, frei 0 kW. |
| `werte-heute.json` | `5d454b72…c3dd36` | Referenzwerte für fünf Stände (die zwei NR27-Dateien und die drei oben): Ladebefund, `betriebskosten_eur_min`, `genutzt_kw`, `verfuegbar_kw`, `bedarf_kw`, `warm` (sortiert), `kalt` mit Grund (sortiert), `vertragBedingungen` je Großabnehmer. Geladen wie im Spiel: `ladenMitBefund(text, zuletzt_ms)` → `new Spiel(stand, () => zuletzt_ms)` → `spiel.netz`. |

Volle Prüfsummen:
```
137079941b54ca379263b7b3476918ad216f536f11a6a199a3c50f5f5868b4c2  altstand-v2-grossnetz.json
d41da69689343c1d807fa7acc821eded833ec0eb7da3c521575a1a015969e2f0  altstand-v3-grossnetz.json
6443ee73f2f0e876aa7435f8644ee46bc9cd54c4f089aeebd9c2aa88f2342627  altstand-v3-knapp.json
5d454b72358dede1d8de8181b6c5d717601aab83d436cd85a414d1bf78c3dd36  werte-heute.json
```

## Unabhängige Gegenrechnung (von Hand aus dem Katalog)
- Großnetz: Abwärme 60 kW × 0,1 €/(kW·min) = 6 €; Rest 30 kW Hackschnitzelkessel × 0,4 = 12 €; 18 € × (1 − 10 K × 0,012) = **15,84 €/min**. Verfügbar 60 + 60 = **120 kW**, frei 120 − 90 = **30 kW**. (Die 90 kW genutzt sind aus dem Lauf übernommen, nicht je Haus nachgerechnet.)
- Knapp: 6 € + 75 × 0,9 = 73,5 €; × 0,88 = **64,68 €/min**; verfügbar 75 + 60 = **135 kW** = genutzt; frei **0 kW**.
- Mitten im Bau: 16 kW × 0,4 × 1 (Vorlauf 75 °C) = **6,4 €/min**; frei 60 − 16 = **44 kW**.
Alle drei stimmen mit `werte-heute.json` überein.

## Quelltext der Erzeuger (liefen einmal als `tests/zz-probe-nr30.test.ts`)

```ts
// 1) Großnetz (V3 und V2)
import { readFileSync, writeFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import { Spiel } from '../src/core/spiel';
import { ladenMitBefund, serialisieren } from '../src/core/speichern';
import { KATALOG, passendeStation } from '../src/core/katalog';
import { bedarfKw } from '../src/core/netz';
const pruef = (r: { ok: boolean }, was: string) => { if (!r.ok) throw new Error(`${was}: ${JSON.stringify(r)}`); };
function abschnittBauen(spiel: Spiel, uhr: { t: number }, felder: Array<[string, number, number]>) {
  pruef(spiel.abschnittPlanen(), 'planen');
  uhr.t = spiel.stand.abschnitt!.bau!.ende_ms; spiel.bis(uhr.t);
  for (const [t, x, y] of felder) pruef(spiel.platzieren(t as never, x, y), `platzieren ${t} ${x}|${y}`);
  pruef(spiel.abschnittAbschliessen(), 'abschliessen');
  pruef(spiel.materialBestellen(), 'bestellen');
  uhr.t = spiel.stand.abschnitt!.bau!.ende_ms; spiel.bis(uhr.t); expect(spiel.stand.abschnitt).toBeUndefined();
}
it('erzeugen', () => {
  const text = readFileSync(new URL('./referenz/nr27/altstand-stufe6-layout3.json', import.meta.url), 'utf8');
  const uhr = { t: JSON.parse(text).zuletzt_ms };
  const { stand } = ladenMitBefund(text, uhr.t);
  const spiel = new Spiel(stand, () => uhr.t);
  const bad = stand.objekte.find(o => o.typ === 'bad')!;
  spiel.vertragUnterschreiben(bad.id);                                   // ok (Ruf 75 %, frei 60 kW)
  const f: Array<[string, number, number]> = [];
  for (let x = 11; x <= 22; x++) f.push([x <= 16 ? 'd90' : 'd63', x, 6]);
  f.push(['d63', 22, 5]);
  for (let x = 11; x <= 19; x++) f.push(['d25', x, 9]);
  for (let x = 7; x >= 4; x--) f.push(['d50', x, 0]);
  f.push(['d50', 4, 1], ['d50', 4, 2]);
  abschnittBauen(spiel, uhr, f);
  { const a = stand.objekte.find(o=>o.typ==='d90'&&o.x===11&&o.y===6)!, b = stand.objekte.find(o=>o.typ==='d110'&&o.x===10&&o.y===6)!; spiel.trassenUmschalten(a.id, b.id); }
  { const a = stand.objekte.find(o=>o.typ==='d50'&&o.x===7&&o.y===0)!, b = stand.objekte.find(o=>o.typ==='d50'&&o.x===8&&o.y===0)!;
    if (a.trassenUebergaenge && a.trassenUebergaenge[b.id]===false) spiel.trassenUmschalten(a.id, b.id); }
  const er = [...spiel.erreichteHaeuser(), bad.id];
  for (const id of er) { const h = stand.objekte.find(o => o.id === id)!; spiel.stationKaufen(id, passendeStation(bedarfKw(h)).id); }
  spiel.innenEinbauen('wpg', false, 1);                                  // bleibt im Bau (Ende 2.980.000 ms)
  const gw = stand.objekte.find(o => o.typ === 'gewerbe')!;
  spiel.vertragUnterschreiben(gw.id);
  spiel.stationKaufen(gw.id, passendeStation(bedarfKw(gw)).id);          // „schon eine Station“ – egal
  spiel.vorlaufSetzen(66);                                               // ergibt 65 °C
  uhr.t += 1_000; spiel.bis(uhr.t);
  const v3 = serialisieren(stand);
  writeFileSync('tests/referenz/nr30/altstand-v3-grossnetz.json', v3 + '\n');
  const d = JSON.parse(v3); expect(d.version).toBe(3); expect(d.preisstufe).toBe(5);
  d.version = 2; d.preisstufe = 1; // Format Version 2: alte Preisstufe 1 = 12 ct/kWh → nach Umschreiben wieder Stufe 5
  writeFileSync('tests/referenz/nr30/altstand-v2-grossnetz.json', JSON.stringify(d) + '\n');
});

// 2) Knapp
it('knapp', () => {
  const text = readFileSync(new URL('./referenz/nr30/altstand-v3-grossnetz.json', import.meta.url), 'utf8');
  const uhr = { t: JSON.parse(text).zuletzt_ms as number };
  const { stand } = ladenMitBefund(text, uhr.t);
  const spiel = new Spiel(stand, () => uhr.t);
  uhr.t = stand.innen[1].bau!.ende_ms; spiel.bis(uhr.t);
  pruef(spiel.innenVerkaufen(stand.innen.findIndex(k => k.typ === 'kessel')), 'kessel weg');
  pruef(spiel.innenEinbauen('ptk', false, 2), 'ptk');
  uhr.t = stand.innen.find(k => k.typ === 'ptk')!.bau!.ende_ms; spiel.bis(uhr.t);
  pruef(spiel.innenVerkaufen(stand.innen.findIndex(k => k.typ === 'wpg')), 'wpg weg');
  uhr.t += 1000; spiel.bis(uhr.t);
  writeFileSync('tests/referenz/nr30/altstand-v3-knapp.json', serialisieren(stand) + '\n');
});

// 3) Werte (über alle fünf Stände)
const STAENDE = [['nr27', 'altstand-stufe6-layout3.json'], ['nr27', 'altstand-mitten-im-bau.json'],
  ['nr30', 'altstand-v3-grossnetz.json'], ['nr30', 'altstand-v2-grossnetz.json'], ['nr30', 'altstand-v3-knapp.json']];
it('werte', () => {
  const aus: Record<string, unknown> = {};
  for (const [ordner, datei] of STAENDE) {
    const text = readFileSync(new URL(`./referenz/${ordner}/${datei}`, import.meta.url), 'utf8');
    const jetzt = JSON.parse(text).zuletzt_ms;
    const { stand, befund } = ladenMitBefund(text, jetzt);
    const spiel = new Spiel(stand, () => jetzt);
    const n = spiel.netz;
    const vertrag: Record<string, unknown> = {};
    for (const o of stand.objekte.filter((o) => KATALOG[o.typ].kategorie === 'gross')) vertrag[String(o.id)] = { typ: o.typ, ...spiel.vertragBedingungen(o) };
    aus[`${ordner}/${datei}`] = { befund, betriebskosten_eur_min: n.betriebskosten_eur_min, genutzt_kw: n.genutzt_kw, verfuegbar_kw: n.verfuegbar_kw,
      bedarf_kw: n.bedarf_kw, warm: [...n.warm].sort((a, b) => a - b), kalt: [...n.kalt].sort((a, b) => a[0] - b[0]), vertrag };
  }
  writeFileSync('tests/referenz/nr30/werte-heute.json', JSON.stringify(aus, null, 2) + '\n');
});
```
(Die Erzeuger enthielten zusätzlich Ausgaben mit `console.log`; hier weggelassen.)
