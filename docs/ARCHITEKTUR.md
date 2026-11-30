# Architektur – Wärmenetz-Dorf (Rückgrat)

Stand 2026-11-30 (angelegt mit NR25/NR29/NR30). Ältere Festlegungen stehen in den Bauplänen unter `docs/bauplaene/` (AE-NR12-…, AE-NR18-…, AE-NR27-… usw.) und gelten weiter; diese Datei verweist darauf, statt sie abzuschreiben.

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
| **AE-NR30-3** | Verlust-Energie wirkt nur auf die Kosten: `verlust_zuschlag_kw = verlust_kw × 8760 / 1500` wird **nach** den Kunden in der Einsatzreihenfolge bepreist; die Vorlauf-Ersparnis (`ersparnis_je_k`) gilt nicht für den Verlustanteil | Leistung und Energie vermischt (Kunden zu früh kalt); doppelte Vorlauf-Wirkung | Tests P3 (warm/kalt unverändert; Altstand-Kosten bitgleich) | 2, 3 · ja · gilt **vorläufig** – Teil „Vorlauf“ hängt an Simons F2a, Teil „Kunden nie wegen Verlust kalt“ an F2b (`docs/bauplaene/NR25-29-30-F-fragen.md`); wählt er F2b (b), wird AE-NR30-3/4 durch eine neue AE-NR30-5 abgelöst (diese Zeilen bleiben stehen). Abwägungspunkt: Überlauf über die Quellenleistung wird zum höchsten Preis der aktiven Innenquellen (`netz.ts` `quellen`) gerechnet (vereinfachend) |
| **AE-NR30-4** | `genutzt_kw` bleibt der Wärmeabsatz (Ausbauziel, HUD, „Quelle reicht“) | Verlust zählt als Absatz | Architekturtest: keine `genutzt_kw`-Zuweisung mit „verlust“ | 2 · ja · gilt (auch bei F2b (b): dann prüft die Kundenverteilung gegen eine eigene Größe `fuer_kunden_kw`, `genutzt_kw` bleibt Absatz) |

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
