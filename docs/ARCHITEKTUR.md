# Architektur – Wärmenetz-Dorf (Rückgrat)

Stand 2026-12-02 (angelegt mit NR25/NR29/NR30, ergänzt um NR31). Ältere Festlegungen stehen in den Bauplänen unter `docs/bauplaene/` (AE-NR12-…, AE-NR18-…, AE-NR27-… usw.) und gelten weiter; diese Datei verweist darauf, statt sie abzuschreiben.

## Grundmuster
Reiner Spielkern ohne Browser (`src/core`), Darstellung auf Canvas (`src/render`) und Bedienung im DOM (`src/ui`, `src/steuerung.ts`) als Adapter; nur `src/main.ts` hat die Bildschleife.

## Module und erlaubte Abhängigkeiten
| Modul | Zuständigkeit | darf importieren |
|---|---|---|
| `src/core` | Regeln, Netzrechnung, Spielstand, Speichern, Texte mit Fachinhalt | nur `src/core` (Architekturtest `tests/architektur.test.ts`: keine Browser-APIs, kein `render/`/`ui/`, keine Zeit, kein Zufall ohne Seed) |
| `src/render` | Zeichnet eine `Szene`; rechnet keine Spielregeln | `core` (Daten, Typen), `render` |
| `src/ui` | Blätter, HUD, Einstellungen (Gerät, `localStorage`) | `core`, `ui`, `render` (nur Typen/Tokens) |
| `src/steuerung.ts` | Klebt Eingabe, Spiel und Szene zusammen | alles außer `tests/` |

Spielcode importiert nie aus `tests/` (`tests/architektur-src-ohne-tests.test.ts`).

## Datenmodell
- Spielstand: genau eine Stelle, `Spielstand` in `src/core/typen.ts`, gespeichert über `src/core/speichern.ts` (`SPEICHER_VERSION = 3`). Neue Felder sind optional; Altstände laden ohne Versionssprung (Muster AE-NR27-7).
- Geräte-Einstellungen (Anzeige-Schalter, Bewegung): `src/ui/einstellungen.ts`, nicht im Spielstand. [ÜBERNOMMEN: `kw_anzeigen`]
- Einheiten im Namen (`leistung_kw`, `laenge_m`, `waerme_kwh`, `_w_je_mk`). Zahlen mit Fachbezug tragen ihre Quelle im Kommentar.

## Qualitätsziele (höchstens drei)
1. **Flüssig auf dem Handy:** 60 Bilder/s bei 844×390; teure Rechnungen nur bei Änderung, mit Zwischenspeicher (AE-NR12-…). Prüffall: eine Neuberechnung nach Spielerhandlung (z. B. Bauvorschlag) braucht am Rechner im Median < 8 ms (halbes Bild); auf dem Handy prüft Simon (Nur-Simon-Liste).
2. **Fachlich nichts Falsches:** Fachzahlen und Fachtexte erst nach Fachprüfer und Simons Freigabe sichtbar (Schalter-Muster AE-NR27-13).
3. **Altstände bleiben spielbar:** Laden alter Spielstände ändert nichts am Dorf und an seinen Zahlen.

## Festlegungen NR25 / NR29 / NR30 (Bauplan `docs/bauplaene/NR25-29-30.md`)
| Nr. | Bindet | Verhindert | Regel (prüfbar) | Ziel · umkehrbar · Status |
|---|---|---|---|---|
| **AE-NR25-1** | „übertragen / möglich kW“ einer Leitung kommt nur aus `leitungsLeistung(netz, feld)` bzw. `moeglichKw(netz, typ)` (auch für geplante/unverbundene Leitungen) in `src/core/trassen.ts`; Leitungsblatt und Kartenschild lesen dieselbe Zahl | Blatt und Schild zeigen verschiedene Werte | Architekturtest: außerhalb `src/core` keine Zeile mit `kapazitaet_kw` und `spreizung_faktor` | 2 · ja (eine Funktion) · gilt. Folge: Blatt-Code wird umgestellt |
| **AE-NR29-1** | Bauvorschlag wird nur in `src/core/bauvorschlag.ts` berechnet (rein: Importe katalog/typen/feld/netz/rohrvorschau). Sperren und Kosten je Feld liefert `spiel.ts` als fertige Kostenkarte über **denselben** Helfer wie `kannPlatzieren` | zweite Kopie der Platzier-Regeln; Darstellung rechnet selbst | Architekturtest Importe; `render/` importiert aus bauvorschlag nur Typen | 1, 2 · ja · gilt. Folge: `kannPlatzieren` bekommt einen inneren Helfer `feldFrei` |
| **AE-NR29-5** (2026-11-30, Kritiker B5) | `feldFrei(t, fx, fy, belegung)` in `spiel.ts` bekommt die Belegungskarte hereingereicht; Belegung und Ausbaureserve werden einmal je Berechnung gerechnet, nicht je Feld | Kostenkarte rechnet für jedes Kartenfeld alle Objekte neu durch (Bildbudget gesprengt) | Architekturtest: `feldFrei` existiert, sobald `bauvorschlag.ts` existiert, und ruft weder `belegungskarte` noch `hzAusbauReserve`/`sperrtAusbaureserve`/`hzAusbauFlaechen` | 1 · ja · gilt. Folge: `kannPlatzieren` und Kostenkarte müssen die Karte selbst bauen und durchreichen |
| **AE-NR29-2** | Der Vorschlag zeichnet und baut nichts; gebaut wird nur durch den Finger über `platzieren` | Rückkehr der automatischen Wegsuche (Simon 2026-11-06: „kein automatischer Hausanschluss“) | Architekturtest (kein `geplant:`/`naechste_id`/`push` in bauvorschlag.ts); Test: Spielstand vor/nach gleich | Spielidee · ja · gilt |
| **AE-NR29-3** | Schalter „Leistung je Trasse“ (NR25) und „Bauvorschlag“ (NR29) sind Geräte-Einstellungen neben `kw_anzeigen` | Spielstand-Felder für Anzeige | Architekturtest: kein Anzeige-Feld in `Spielstand` | 3 · ja · gilt |
| **AE-NR29-4** | Jedes Feld der `Szene` steht im Szenenschlüssel | neues Overlay zeichnet nicht neu oder bleibt stehen | Architekturtest (gilt ab sofort für alle Felder) | 1 · ja · gilt |
| **AE-NR30-1** | Verlustformel, U-Werte und Schalter `VERLUST_FREIGEGEBEN` (Standard **false**) nur in `src/core/verlust.ts` (Importe nur katalog/typen); Anzeige-Rechnung in `src/core/verlust-anzeige.ts` | ungeprüfte Fachzahl wirkt im Spiel; Importkreis | Architekturtest: `true` nur mit Zeile „NR30-Verluste … Simon“ in `.claude/freigaben.md`; Importe | 2 · ja · gilt |
| **AE-NR30-2** | Verlust haben nur Leitungen mit `mit_verlust: true`. Gesetzt wird es nur dort, wo eine Leitung fertig wird (Bauende: `geplant` weg, Ersatz getauscht) und nur bei `VERLUST_FREIGEGEBEN` | Altleitungen bekommen Verlust; vergessene Erzeugungsstelle | Architekturtest: neben jedem `delete o.geplant` / `o.typ = o.ersatz.typ` steht `mit_verlust` | 3 · **nein** (gespeichertes Merkmal) · gilt (Simon 30.11.: nur neue Leitungen). Folge: zwei Leitungen gleicher Größe können verschieden viel verlieren |
| **AE-NR30-3** | Verlust-Energie wirkt nur auf die Kosten: `verlust_zuschlag_kw = verlust_kw × 8760 / 1500` wird **nach** den Kunden in der Einsatzreihenfolge bepreist; die Vorlauf-Ersparnis (`ersparnis_je_k`) gilt nicht für den Verlustanteil | Leistung und Energie vermischt (Kunden zu früh kalt); doppelte Vorlauf-Wirkung | Tests P3 | 2, 3 · ja · **abgelöst durch AE-NR30-5 (2026-11-30, Simon F2a/F2b)**. Bleibt als Herkunft stehen |
| **AE-NR30-4** | `genutzt_kw` bleibt der Wärmeabsatz (Ausbauziel, HUD-Zahl „genutzt / verfügbar“) | Verlust zählt als Absatz | Architekturtest: keine `genutzt_kw`-Zuweisung mit „verlust“ | 2 · ja · gilt (mit AE-NR30-5: „Quelle reicht“ prüft gegen `fuer_kunden_kw`, `genutzt_kw` bleibt Absatz) |
| **AE-NR30-5** (2026-11-30, Simon F2a (a), F2b (b), F2c (a); löst AE-NR30-3 ab) | **Leistung:** Der Rohrverlust in **echten kW** (`verlust_kw`, ohne Faktor 8760/1500, ohne Verstärkung) wird vor der Kundenverteilung von der verfügbaren Leistung abgezogen: eigene Zeile `fuer_kunden_kw = Math.max(0, verfuegbar_kw − verlust_kw)`, Warm-Prüfung `genutzt_kw + n <= fuer_kunden_kw`. Freie Leistung anderswo (Großabnehmer-Vertrag, HUD-Warnung) nur über `freieLeistung_kw(netz)` / `quelleReicht(netz)` aus `verlust-anzeige.ts`. **Kosten:** `verlust_zuschlag_kw = verlust_kw × VERLUST_ZEITSKALA` nach den Kunden durch dieselbe Einsatzreihenfolge über die Restleistung; Überlauf zum höchsten Preis der aktiven Innenquellen. **Vorlauf:** Verlust rechnet mit der eingestellten mittleren Temperatur `vorlauf_c − spreizung_faktor × SPREIZUNG_BASIS_K / 2`; `betriebskosten = kosten_kunden × Vorlauf-Faktor + kosten_verlust` (Faktor nicht auf den Verlustteil) | Leistung und Energie vermischt (Kunden durch den Jahresfaktor 6-fach zu früh kalt); Großabnehmer-Vertrag verspricht Leistung, die der Verlust schon braucht; Altstände ändern sich | Architekturtest (3 Prüfungen ab `verlust.ts`): Warm-Prüfung nutzt `fuer_kunden_kw`; keine Zeile mit `fuer_kunden_kw` und `VERLUST_ZEITSKALA`/8760/`verlust_zuschlag`; außerhalb `verlust-anzeige.ts` kein `verfuegbar_kw − genutzt_kw`. Test P3: Altstand bitgleich (`verlust_kw` = 0 ⇒ alle Zahlen exakt gleich) | 2, 3 · ja (eine Zeile + Helfer) · gilt. **Abwägungspunkt** (Ziel 2 gegen Spielklarheit): Folgen, bewusst in Kauf genommen: (1) **Rest-Doppelzählung:** die alte Vorlauf-Ersparnis 1,2 %/K („Pumpen, Netzverluste“) wirkt weiter auf die Kundenkosten, bei neuen Leitungen senkt ein niedrigerer Vorlauf zusätzlich den Verlust – der Vorlauf-Vorteil ist für neue Leitungen etwas zu groß (Simon F2a); (2) die HUD-Zahl „genutzt / verfügbar“ kann z. B. „98 / 100 kW“ zeigen, während ein Haus wegen Wärmemangel kalt ist – die Lücke ist der Verlust; erklärt wird sie im Heizzentralen-Blatt (P5) |

## Festlegungen NR31 – Heizzentrale Stufe 7 und 8 (Bauplan `docs/bauplaene/NR31-hz-stufe-7-8.md`, 2026-12-02)
| Nr. | Bindet | Verhindert | Regel (prüfbar) | Ziel · umkehrbar · Status |
|---|---|---|---|---|
| **AE-NR31-1** | Zwei getrennte Werte in `KONSTANTEN`: `heizzentrale_hoechststufe` (= 8, Ende des Ausbaus) und `neubaugebiet_ab_hz_stufe` (= 6, Auslöser Neubaugebiet Süd). Wo `neubaugebietAnlegen(` aufgerufen wird, entscheidet nur `neubaugebiet_ab_hz_stufe`; der Wert ist gleich `FREISCHALTUNGEN.neubaugebiet`. Spiel-Code liest die Freischalt-Tabelle weiter nicht direkt (AE-A88-1) – sonst liefe der Auslöser in Tests mit `tests/ohne-leiter.ts` (dort fehlt „neubaugebiet“ ⇒ Stufe 1) falsch | Neubaugebiet erst auf Stufe 8; Altstände auf Stufe 6/7 verlieren es; Tabelle und Auslöser laufen auseinander | Architekturtest `tests/architektur/nr31-hz-stufen.test.ts` (greift, sobald die Konstante existiert): Aufrufstelle mit `neubaugebiet_ab_hz_stufe` in ≤ 3 Zeilen davor, ohne `heizzentrale_hoechststufe`; Konstante = Tabellenwert | 3 · ja (zwei Zeilen) · gilt. Folge: die Stufe des Neubaugebiets steht an zwei Stellen und wird nur per Test verglichen |
| **AE-NR31-2** | Jede Tabelle, die mit der Heizzentralen-Stufe **ohne** Begrenzung gelesen wird (`KATALOG.hz.kosten_eur`, `.bauzeit_s`, `.plaetze`, `.grenze`, `DACH_PV.kw_je_stufe`), hat genau `heizzentrale_hoechststufe` Einträge; `HZ_ZIELE` nennt die Stufen 2 … Höchststufe je einmal. Kein „fehlt → letzter Eintrag“ | `undefined` aus der Tabelle: PV-Dach 0 kWp, Heizhaus ohne Platzgrenze, Ausbau für 0 € | Architekturtest (gleiche Datei) | 3 · ja · gilt. Folge: eine neue Stufe kostet Einträge in fünf Tabellen |
| **AE-NR31-3** | Die Erzeuger-Leiter (`erzeugerAbStufe`, „Größere Modelle folgen bis Stufe 6“) bleibt bei 6 und hängt nicht an der Höchststufe | große Modelle rutschen in Altständen auf Stufe 7/8 | Architekturtest: `freischaltung.ts` nennt `heizzentrale_hoechststufe` nicht | 3 · ja · gilt. Folge: Stufe 7/8 bringen keine neuen Erzeuger-Modelle, nur Plätze |
| **AE-NR31-4** | Ob eine volle Stückzahl-Grenze noch steigt, beantwortet nur `Spiel.grenzeSteigtAb(t): number \| null` (kleinste spätere HZ-Stufe mit größerer Grenze, sonst `null`). Die Meldungen in `platzieren` und die Katalogkarte wählen danach: `null` + Höchststufe → „höchste Stufe“, `null` sonst → „Höchstzahl“, nächste Stufe → „ab der nächsten Stufe“, später → „ab Stufe n“ | „mehr ab nächster Stufe“ auf Stufe 6/7, obwohl die Leitungsgrenze (360) nicht mehr steigt; Oberfläche rechnet selbst | Tests im Paket NR31-P1 (Kern und Katalogkarte) | 2 (nichts Falsches sagen) · ja · gilt. Folge: einige Meldungen auf Stufe 1–5 werden genauer (z. B. Pufferspeicher „ab Stufe 5“ statt „ab der nächsten Stufe“) |

## Konventionen
- Fehler sichtbar: Spielaktionen geben `Ergebnis { ok, hinweis }` zurück; nichts wird still verschluckt. Laden meldet `LadeBefund`.
- Benennung deutsch, Einheiten im Namen. Kurztexte in der Zeichenleiste über Text-Funktionen im Kern (Muster `rohrVorschauText`).
- Kein Logging von Spielerdaten (es gibt kein Konto und keinen Server).

## Betrieb
Statische Web-App (PWA), Cloudflare Pages; `main` = Spieleradresse, Vorschau je Branch; Service Worker, Update über Hinweis (ENTSCHEIDUNGEN 2026-11-05 A83). Spielstand nur lokal, Sicherung als JSON-Datei.

## Sicherheits-Grundgerüst (kurz)
Keine Geheimnisse, kein Server, keine Anmeldung, keine fremden Eingaben außer der Sicherungsdatei (Prüfung in `sicherungEinspielen`, Größengrenze `SICHERUNG_MAX_ZEICHEN`). Statische Prüfung: `npm run typecheck` in den Zusatzbefehlen; ein Linter fehlt (offene Frage an den Projektleiter, nicht Teil von NR25/29/30). Abhängigkeiten: `npm audit --audit-level=high`.

## Technik
TypeScript, Vite, Vitest 5.1.0 (package.json), Node 22 (`.node-version`). Support-Enden in diesem Lauf **nicht geprüft** (keine Websuche gemacht) – Nachtrag beim nächsten Strukturlauf.

## Nicht-Ziele
- **Kein automatisches Verlegen.** Der Bauvorschlag ist ein Bild, nie ein Knopf „übernehmen“ (Simon 2026-11-06: selber Nachdenken ist Teil des Spiels).
- **Keine nachträgliche Verlustrechnung für Altleitungen** (Simon 2026-11-30).
- **Kein Ringnetz** im Vorschlag (das Netz ist ein Baum; Ring ist eine offene Fachregel).

## Zurückgestellt
- Sommer-/Monatsgang des Verlusts (Spiel rechnet mit Jahresmittel).
- Verlust des Vorschlags als Zahl in der Zeichenleiste.
- Wahl der Dämmklasse durch den Spieler (PLUS-Ausführung als Kaufoption).
- NR31: Begrenzung der HZ-Stufe beim Laden (eine veränderte Sicherung mit Stufe > 8 hat keine Platzgrenze im Heizhaus; Laden prüft heute nur „ist eine Zahl“). Kein Altstand betroffen, Einzelspieler ohne Server.
