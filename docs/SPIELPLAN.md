# Heatville – Spielplan (22.12.2026)

Ergänzt `docs/lastenheft.md` (dort gelten A1…, NR1… weiter). Grundlage: Simons drei Video-Eingaben:
erst vollständiger Plan, dann gezielt an Schwächen arbeiten, selbst testen; Welt soll leben, klingen und Geschichten erzählen.

## Spielidee und Kreislauf
Du baust das Wärmenetz eines Dorfs: Haus gewinnen → Bauabschnitt planen → Leitung ziehen → Station bestellen →
Bau → Haus wird warm → Monatsabrechnung → Geld → Heizzentrale ausbauen → mehr Häuser, Großabnehmer, Neubaugebiet, Bahnquerung.

## Systeme und wie sie ineinandergreifen
| System | speist | hängt ab von |
|---|---|---|
| Heizzentrale/Erzeuger | Leistung (kW) | Geld, Stufe |
| Leitungen (Bauabschnitt) | warme Häuser | Rohrgröße, Verluste |
| Stationen | Anschluss je Haus | Haustyp |
| Abrechnung | Geld | warme Häuser, Preisstufe |
| Aufträge/Dorfleben (neu) | Taler, Anlass zum Weiterspielen | alles oben |
| Ton und Belebung (neu) | Rückmeldung | Ereignisse, warme Häuser |

## Oberfläche, Steuerung, Speichern
Nur Querformat (844×390), Tippflächen ≥ 44 px, Ziehen für Leitungen, Blätter rechts. Spielstand lokal, kein Konto, offline spielbar.

## Was nicht passieren soll
Kein Rauch (A60), keine Autos (A66), kein Echtgeld, keine Strafe ohne Vorwarnung, keine fachlich falschen Aussagen,
keine neuen Fachzahlen ohne Simons Bestätigung, kein Neuanfang.

## Größte Schwächen und was jetzt gebaut wird
1. **Das Spiel ist stumm.** → V1 Ton: kurze, im Gerät erzeugte Klänge (keine Dateien, offline) für Antippen, Bauen, „Haus warm“,
   Monatsabrechnung, Auftrag geschafft, Warnung. In den Einstellungen abschaltbar, erst nach der ersten Berührung.
   Abnahme: jeder Anlass löst genau seinen Klang aus; „Ton aus“ = still, auch nach Neuladen; ohne Audio-Unterstützung kein Fehler.
2. **Das Dorf wirkt wie ein Foto.** → V2 Belebung: ein paar Spaziergänger auf den Gehwegen (mehr, je mehr Häuser warm sind),
   gelegentlich Vögel. Keine Autos, kein Rauch. „Weniger Bewegung“ und Sparmodus schalten es ab.
   Abnahme: ohne warmes Haus höchstens 2 Personen, mit vielen höchstens 10; nie im Haus oder Wasser; kostet < 2 ms je Bild.
3. **Aufträge sind trocken und enden nach 13.** → V3 Dorfgeschichten: jeder Auftrag hat einen Auftraggeber aus dem Dorf mit
   einem Satz Geschichte; danach laufend neue Dorfziele (Kunden, warme Häuser, Deko, Kassenstand) mit Taler-Lohn.
   Abnahme: alte Spielstände laden unverändert; nach Auftrag 13 gibt es immer ein nächstes Ziel; Belohnung nur einmal.
4. **Der Installationshinweis verdeckt das Bau-Blatt.** → V4: Hinweis erscheint nicht über offenen Blättern.

## Später (nicht in diesem Lauf)
Wetter mit Kältewelle und Speicherbedarf (braucht Fachregeln, die Simon bestätigt), Jahresbericht, mehrere Orte als Kapitel,
App-Store-Fassung (kostet Geld und Konten: erst auf Simons Ja).
