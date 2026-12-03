# Offene Fragen

Der Projektleiter rät nicht, sondern notiert hier – vollständig ausgeschrieben – und macht mit unabhängigen Paketen weiter.
Die Team-Tafel zeigt, wie viele Punkte offen sind.

## Fragen an Simon
- **(06.11., NR19 Hinweis, nicht blockierend)** Die getrennte Spitzenleistung im Haus (19/27/54 kW) entscheidet im Spiel nie selbst: Mit 2.000 h/1.500 h ist die Hausspitze immer 4/3 des Netzbedarfs, und alle drei Stationen haben ein Verhältnis Spitze/Netz über 4/3 – es fehlt immer zuerst die Netzleistung. Fachlich kein Fehler; soll die Spitze eine eigene Wirkung haben (z. B. Warmwasser-Spitze), bräuchte es eine andere Regel. Bis dahin bleibt es so.
- **(06.11., NR18-W/NR18-D, Info)** Projektleiter hat entschieden: wartende Häuser verlieren nach dem Abschließen keine Zufriedenheit; Bedientexte Start-Hinweis und kurzer Mehrfach-Hinweis. Widerspruch jederzeit möglich.
Je Frage: was zu entscheiden ist, die Empfehlung des Teams, was ohne Antwort passiert. Erledigte Fragen mit ✅ und Antwort markieren.

- **Q1 (blockiert: ja/nein):** [Frage in einem Satz] – Empfehlung: [ … ] – ohne Antwort: [ … ]

## Fachliche Bestätigungen für Simon
Nur fachliche Sollwerte (erwartete Rechenergebnisse) und Fachregeln – technische Freigaben prüft der Kritiker, der Projektleiter trägt sie ein. Erledigte mit ✅ markieren.

- **F1:** [Regel oder Sollwert in einem Satz] – Quelle: [ … ] – Empfehlung: [bestätigen / ändern]

## Nur Simon
Was nur ein Mensch tun kann. Hält den Lauf nie an. Erledigt: `- [x]`.

- [ ] [Was] – so geht es: 1. … 2. … 3. …

## Frage an Simon: „in den jeweiligen Orten dann das alles gebaut“
Simon schrieb nach dem Querformat-Wunsch: „und wie gesagt in den jeweiligen orten dann das alles gebaut“. Ich bin nicht sicher, was gemeint ist. Zwei Lesarten: (a) Man baut im eigenen Dorf und die Nachbardörfer (A17) zeigen ihre eigenen gebauten Dinge – so ist es geplant; (b) es sollen **echte Orte** gespielt werden (Karte eines echten Dorfes mit seinen Häusern, z. B. aus OpenStreetMap) – das steht bisher als Idee A20 und wäre eine große Erweiterung. Empfehlung: erst (a) fertig bauen, (b) danach als eigenes Vorhaben planen. Bitte kurz sagen, welche gemeint ist.

## Beantwortet durch Simon (2026-11-04)
Frage „in den jeweiligen Orten“: Es ist Lesart (b): Man sucht einen Ort, er wird geladen und dort gespielt (A21). Offen für Simon/Planung: Datenquelle (Empfehlung OpenStreetMap, braucht Netz beim Laden; Lizenz ODbL mit Quellenangabe), Umfang der ersten Version (ein paar vorbereitete Orte vs. freie Suche). Zudem T-Stück-Regel (A23) fachlich zu bestätigen.

## Fragen aus dem Ideen-Lauf (docs/wow-ideen.md)
S1 Spielst nur du oder später auch Laien? S2 Spielzeit: 1 Spieljahr ≈ 2–3 Wochen echt (Empfehlung) oder echter Kalender? S3 Echte Netze in Hilpoltstein/Dornhausen/Obermässing, auf die sich das Spiel beziehen darf? S4 Dauerhaft ohne Echtgeld (Empfehlung: ja)? S5 Echte Förderprogramm-Namen oder fiktive? Zusätzlich: typische Rücklauftemperatur in einem normalen Dorfnetz (für A28).

- **Bauzeit eines Bauabschnitts (A41):** Aktuell 15 Minuten echt (vor der Vorführung verkürzt; „ein Spieljahr“ wären ca. 17 Stunden). Soll der Wert so bleiben oder länger sein? Mit `KONSTANTEN.abschnitt_bau_s` leicht änderbar.
- **Heizzentrale-Ziele (A39):** Stufe 2: 3 Anschlüsse; 3: 5 Anschlüsse + 80 kW; 4: 8 + 140 kW + 25 K Spreizung; 5: 11 + 200 kW + 30 K. Spielwerte, bitte prüfen.
- **Fachprüfung offen (Reviewer-Hinweis):** PV-Leistung (Dach und Außenanlage) wird im Spiel als Dauerleistung gerechnet; real liefert PV im Jahresmittel nur etwa 10–12 % der Spitzenleistung. Soll das im Spiel vereinfacht bleiben oder mit Ertragsfaktor gerechnet werden? Dazu Spreizung (Grundwert 20 K) und Upgrade-Werte dem Fachprüfer vorlegen.

## Stationen „HP 1000 / ÜP 1000 / HP 800 / ÜP 800“ (2026-11-05)
Recherche (docs/recherche/stationen-hp-up.md, Sicherheit gelb): Die Bezeichnungen sind im Netz nicht eindeutig belegt, kein Hersteller-Treffer. Frage an Simon: Von welchem Hersteller/Projekt stammen die Namen, und was bedeuten HP/ÜP und 800/1000 (Liter? l/h? kW passt nicht zu „ab 40 kW“)? Gefunden: Wandstationen gibt es real etwa von 10 bis 50–80 kW (indirekt, mit Wärmeübertrager). Bis zur Antwort bleibt der Stationskatalog unverändert (Wandstationen 15–80 kW). Umsetzung „Wandstation erst ab 40 kW, darunter HP/ÜP“ wartet auf Simons Antwort.

## Nur Simon: Fotos der Mitarbeiter (2026-11-05) – ✅ beantwortet
✅ Simon 2026-11-05: Die Bilder stammen aus dem Internet, für ihn kein Problem – bleibt so, nicht erneut fragen.

Die Fotos in public/figuren/ zeigen echte Personen und werden mit dem Spiel öffentlich bei Cloudflare ausgeliefert. Bitte vor der Veröffentlichung das Einverständnis aller fünf einholen (Recht am eigenen Bild, DSGVO). Zum Entfernen: Dateien löschen, dann erscheinen automatisch die gezeichneten Gesichter.

## Fragen an Simon (2026-11-05, nach Prüfrunde A45–A66) – beantwortet 2026-11-05
Q2: 10 m · Q3: 40 °C Mindest-Rücklauf (A73) · Q4: passt · Q5: ja, weiter so · F2: bestätigt (W8) · F3: später klären

- **Q2 (blockiert: nein):** Wie viele Meter ist ein Feld lang? – Empfehlung: 10 m (dann wären Gestattung 150 €/m und Spülbohrung 800 €/m; beides eher hoch) – ohne Antwort: Preise bleiben als reine Spielwerte, Fachprüfer kann sie nicht gegen echte Preise prüfen.
- **Q3 (blockiert: nein):** Welche Rücklauftemperatur darf ein Haus mindestens haben? – Hintergrund: Mit 55 °C Vorlauf und allen Upgrades rechnet das Spiel heute 17 °C Rücklauf, das geht real nicht. Empfehlung: Mindest-Rücklauf 30 °C, Spreizung höchstens Vorlauf minus 30 K – ohne Antwort: bleibt wie heute.
- **Q4 (blockiert: nein):** Vorsehung 300 € und Anbohrung 2.500 € (Spielwerte; Recherche fand keine Baukosten, nur Kundenpreise wie Adelsdorf „Abzweig“ 3.000 € brutto) – passen die Größenordnungen aus deiner Praxis?
- **Q5 (blockiert: nein):** Kartenoptik: Designer schlägt die Richtung „Lebendige Miniatur“ vor (Umrisse, kräftige Farben wie im Ladebild). Erster Teil ist eingebaut (A70). Weiter so (sattere Wiese, Heizzentrale wie im Ladebild, detailliertere Bäume)?

## Fachliche Bestätigungen für Simon (2026-11-05)
- **F2:** Eine Leitung wird von der Heizzentrale weg nur an einem Abzweig (T-Stück) kleiner, nie mitten auf der Strecke – Quelle: Simon, Fachprüfer: physikalisch haltbar (zwischen zwei Abzweigen gleiche Wassermenge) – Empfehlung: bestätigen (als Regel W8).
- **F3:** Ein BHKW erzeugt Strom nur im Verhältnis zur tatsächlich erzeugten Wärme (0,8 kW Strom je kW Wärme, Spielwert) – Quelle: Fachprüfer (Kraft-Wärme-Kopplung) – Empfehlung: bestätigen.

## Fragen an Simon (2026-11-05, zu A71–A76)
- **Q6 (blockiert: nein):** Leitungsleistung ab der 40er: von deinen Werten (25er 15 kW, 32er 25 kW) nach Rohrquerschnitt fortgeschrieben: 40er 40, 50er 60, 63er 95, 75er 135, 90er 195, 110er 290 kW. Passt das, oder hast du eine eigene Tabelle?
- **Q7 (blockiert: nein):** Der Puffer ist jetzt eine eigene Einbau-Option im Haus (1.800 €, Spielwert). Sollen stattdessen die Stationstypen HP/ÜP (mit Puffer) als Stationen kaufbar sein? Was bedeuten 800/1000 (Liter Puffer?)
- **F3 (offen, Simon: später):** BHKW – Antwort an Simon: Ein Blockheizkraftwerk erzeugt Strom (Kraft-Wärme-Kopplung, Motor treibt Generator, Abwärme heizt). Strom braucht die Wärmepumpe. Wir klären später, ob die 0,8 kW Strom je kW Wärme passen.

## Fragen an Simon (2026-11-05, Fachprüfung A81 Monatsabrechnung – Ampel GELB, nichts Falsches im Spieltext)
- **Q8 (blockiert: nein):** Warmwasser: Die Monatstabelle gilt nur für Heizwärme; im Sommer wird dadurch zu wenig verbraucht (EFH im Juli 200 kWh). Vorschlag: gleichmäßiger Warmwasser-Sockel (Anteil noch zu recherchieren, L2). – Empfehlung: ja, nach Recherche.
- **Q9 (blockiert: nein):** Grundgebühr: Klinik und Hallenbad zahlen dieselben 32 € wie ein Einfamilienhaus. Real hängt der Grund-/Leistungspreis meist an der Anschlussleistung (kW). Vorschlag: Grundgebühr × kW ÷ 10 kW (EFH = 32 €, Klinik 70 kW = 224 €). – Empfehlung: ja.
- **Q10 (blockiert: nein):** Netzverluste laufen auch im Sommer weiter; im Spiel sinken die Erzeugungskosten im Juli fast auf null. Vorschlag: fester Anteil Verlustkosten übers Jahr. – Empfehlung: später, zusammen mit den Netzverlusten.
- **Rechercheaufträge (Fachprüfer):** L1 echte Nahwärme-Tarife Dorf/Biomasse (Arbeits-, Grund-, Messpreis); L2 Warmwasser-Anteil EFH; L3 „Heize dein Dorf klimaneutral“ rechtlich vor Store-Veröffentlichung (EU-Richtlinie 2024/825, UWG) – an Sicherheitsprüfer/rechtliche Prüfung; L4 aktuelle Norm der Gradtagszahlen-Tabelle und AVBFernwärmeV zur monatlichen Abrechnung.
- Q11 (2026-11-05, NR13 Tutorial): Was meint Simon mit „Abgleich“ im Pflicht-Tutorial – hydraulischen Abgleich (z. B. Übergabestation/Volumenstrom einstellen) oder etwas anderes? Und: Bild von Simon für die Anleiter-Figur (kommt).

## 2026-11-05 – NR17 Engstelle (Bauplan docs/bauplaene/NR17-engstelle.md)
- **E1:** Station an einer Leitung, die die zusätzliche Wärme nicht trägt: sperren (Knopf gesperrt „Leitung zu dünn“, Hinweis nennt die Engstelle, Karte markiert sie) – Empfehlung – oder mit Warnung erlauben (dann werden andere Häuser kalt)?
- **E2:** Der automatische Hausanschluss legt neue 25er-Abgänge direkt an der Heizzentrale; daraus werden später Engstellen. Lieber an die vorhandene Hauptleitung andocken, oder an der Heizzentrale gleich dicker bauen? (eigenes NR, nicht Teil von NR17)
- [beantwortet 06.11.: 2.000 h, Rest ok] 2026-11-06 – NR19 an Simon: (1) Stimmt die Lesart HP = Spitze im Haus (HP 800 19 kW / Netz 14 kW, HP 1000 27/20 kW), ÜP 40 kW aus dem Netz? (2) Puffer-Preis: Spielwert Station 2.000–4.000 € + Speicher ca. 3.570 € ok? (3) Bleibt A71 bei 1.800 h mit Puffer (Hersteller nennt 2.000–2.200 h)?
- [beantwortet 06.11.: alles ja, Foto kommt] 2026-11-06 – Tutorial NR13 (Designer, DESIGN.md 13.14), an Simon: T-F1 Startdorf ganz ohne Leitung (auch ohne bisherige 40er)? Empf. ja. T-F2 Wandstation im Tutorial sperren, frei ab drittem Haus? Empf. ja. T-F3 „Ohne Tutorial starten“ nur mit Vorführ-Tempo (Tester)? Empf. ja. T-F4 = Q11 „Abgleich“ nicht ins erste Tutorial, später beim Rücklauf-Helfer? Empf. ja. T-F5 Foto von Simon für die Figur.
- [beantwortet 06.11.: alles ja, Foto kommt] 2026-11-06 – NR18 an Simon (gesammelt mit T-F1–T-F5): E1 50 % Rückkauf beim Ersetzen? E2 alte Leitung liefert bis Bauende? E3 = T-F1 Start ohne jede Leitung? E4 Startgeld 30.000 € bleibt? E5 Puffer muss auch Hausspitze schaffen? E6 Wandstation-Preise bleiben? Alle Empf. ja. Vorläufig entschieden: neues Spiel mit vorgewähltem Hackschnitzelkessel.
- 2026-11-06 – Zur Bestätigung (Fachprüfer NR19): Soll als Fachregel gelten „Anschlussleistung = Jahreswärmeverbrauch ÷ Vollbenutzungsstunden; ohne Puffer 1.500 h (Fraunhofer UMSICHT), mit dezentralem Puffer 2.000 h (nur Herstellerquelle, Spielwert Simon 06.11.)“? Ohne Antwort bleibt es Spielwert. → Simon 2026-11-06: keine Fachregel, bleibt Spielwert.

## 2026-11-07 – Simon-Rückmeldung Tutorial/Leitungen (NR20–NR22)
- Q20 (NR20): Was stört an der Ansicht beim Leitungsziehen im Tutorial genau?
- Q21 (NR21): Wie soll der Spieler im Tutorial die Leitungsgrößen kennenlernen?
- Q22 (NR22): Wie soll Überlast angezeigt werden, damit die Größe erkennbar bleibt?
- Antworten Simon 2026-11-07: Q20 „man sieht nicht, wo man hin soll“; Q21 Hauptleitung + Hausanschluss; Q22 Farbe + Warnzeichen mit Vergrößern-Vorschlag. Erledigt.

## 2026-11-11 – NR23 Verbrauch Neubauhäuser (Fachregel, nur Simon)
Neubaugebiet nutzt dieselben Werte wie das Altdorf (EFH 15.000 kWh/a = 10 kW, Spielbalance A71). Fachprüfer (Sicherheit ~75) und Designer: für Neubau zu hoch. Frage an Simon: Sollen Neubauhäuser eigene, niedrigere Werte bekommen (Recherche Q-A: GEG/KfW-55/40-Bedarf je Haustyp; Q-B: Wärmebelegungsdichte Neubau)? Folge: weniger kW je Haus, Neubaugebiet wirtschaftlich schwächer.

## 2026-11-12 – Reihenfolge NR24/NR25
- Frage (aus STATUS „Als Nächstes“): Erst Rohrgrößen-Vorschau (NR24) oder erst kW-Anzeige (NR25)? → Simon per Sprache 2026-11-12: „A ist okay“ = erst NR24, dann NR25. NR24 gebaut. Erledigt.

## 2026-11-23 – NR27 Bahnquerung (Fachregeln, nur Simon)
- [ ] **BQ1–BQ3 bestätigen** (docs/recherche/bahnquerung-texte.md, Abschnitt 5): (BQ1) Bahn wird in der Regel grabenlos unterquert; (BQ2) vor dem Bau muss der Bahnbetreiber den Plan prüfen und zustimmen; (BQ3) Querung ist teurer und langsamer als normaler Leitungsbau, Zahlen sind Spielwerte. Empfehlung: bestätigen (Sicherheit 75/85/70). Ohne Antwort: Erklärtexte bleiben im Spiel ausgeschaltet.
- [ ] **Fachtexte freigeben** (Erklärkarte, Wissenstext, Mini-Tutorial-Blasen). Freigabezeile zum Einfügen in `.claude/freigaben.md`: `2026-11-23 | NR27-Fachtexte | Simon bestätigt Texte aus docs/recherche/bahnquerung-texte.md | Erklärkarte und Wissenstext Bahnquerung`. Ohne Antwort: Spiel läuft, aber ohne Erklärtext.
- [ ] **Preis und Bauzeit der Querung:** Platzhalter 45.000 € je Bahnfeld (90.000 € je Querung), Zuschlag 1.440 s (Bauabschnitt dauert 75 statt 15 Min Spielzeit). Keine belegbaren Werte vorhanden. Empfehlung: so lassen, „vereinfacht“. Echte Werte nur per Anfrage bei DB InfraGO/DB Immobilien.

## 2026-11-23 – Alter Befund Test-Schranke (nicht NR27)
- Frage an Simon: Die Test-Schranke meldet seit Längerem „Verdeckter Abnahmetest a88-kundenanfrage.test.ts wurde gelöscht und liegt auch nicht aufgedeckt vor“. Die Datei liegt unter `tests/a88-kundenanfrage.test.ts` statt `tests/abnahme/`, und ihre Prüfsumme (2f6455c7…) weicht von der Liste in `docs/ABNAHME_PRUEFSUMMEN.txt` (3490d982…) ab, sie wurde also nach dem Aufdecken geändert. Empfehlung: Simon trägt eine Freigabe in `.claude/freigaben.md` ein, dann ersetze ich die Zeile in der Prüfsummenliste. Ohne Antwort: Schranke bleibt in diesem Punkt rot, Tests/Typprüfung/Build sind grün.
- Offener Designer-Punkt (Review P5a Klein 1): Kosten-/Bauzeit-Zeilen im Bauabschnitt können als doppelt gelesen werden (Gesamtwert enthält die Querung schon, darunter „dazu eine Bahnquerung …“) – Wortlaut KOSTEN_ZUSATZ beim Designer-Treue-Lauf entscheiden (z. B. „davon Bahnquerung … · inkl. +1 h Bauzeit“).

- NR27 vor Fachtext-Freigabe: (1) Erklärkarte W1/M4 fertigbauen (Tester→Designer→Entwickler); (2) Längen der Fachtexte WISSEN_A (122 Zeichen) und A+B zusammen (~190) sind über der Blasengrenze 120 – Kürzung braucht Fachprüfer + Simon; (3) Bauplan-Texttabelle und DESIGN 14.5/14.9/14.11–14.13 auf neuen Stand (Chip entfällt, Token schotter_koernung).
- NR27 später: Preis schon beim Zeichnen anzeigen; Meldung „Hinter der Bahn …“ nach Abschließen entfernen; Startgrube (10|−1) ohne Q5.

- Spielerbericht 26.11.: „seit 3 Tagen kein Geld mehr“. Nicht nachstellbar (Entwickler-Bericht docs/pruefberichte/*a16ab924*): Einnahmen laufen in Kern und Browser, auch mit NR27-Ständen. Verdacht (unbelegt): (1) Kasse voll – bei Geld über der Kassengrenze (150.000 € + Abrechnungsbüro) kommt nichts mehr an (Regel A10, wirkt wie „kein Geld“); (2) gespeicherte Spielzeit eilt der Geräteuhr voraus (Sicherung von Gerät mit Tempo ×10); (3) Absturz in der Bildschleife bei bestimmtem Spielstand; (4) veraltete App im Cache (Service Worker). Brauchen: echter Spielstand eines Betroffenen (localStorage waermedorf-spielstand-v1 und waermedorf-tempo-v1) oder Auskunft, was der Spieler sieht (Meldung „Kasse voll“? bewegt sich das Bild?).
- Aufräumen nach 26.11.2026: Geburtstagsschild (src/core/geburtstag.ts, src/ui/geburtstagsschild.ts, CSS, Tokens farbe.geburtstag, main.ts-Aufruf, tests/geburtstagsschild.test.ts) entfernen – toter Code. Schild verdeckt am 26.11. teils „Los geht’s“ (Designer, danach egal).
- Geldbericht: nach Härtung weiter unbelegt, ob Ursache getroffen; echter Spielstand eines Betroffenen oder Auskunft (Meldung „Kasse voll“? Bild bewegt?) wäre nötig. Unsicher/nicht gebaut: Ersatznummern (ersatz.nr) beim Anheben von naechste_id; 1e300-Objektnummer in manipulierten Ständen.
- **Nur Simon (Datenschutz):** Rufname, Geburtstag und ggf. Jahrgang von Kindern stehen im Code und in der ausgelieferten App (Werbetafel/Geburtstagsschild). Sind Repo und App-Adresse öffentlich? Empfehlung: nur Rufnamen, Jahrgang weglassen, wo unsicher; Namen nur mit Einverständnis der Eltern. (Designer-Bericht 20261126-102259, B1)
- ZURÜCKGESTELLT (Simon 2026-11-30) – Werbetafel: Feld (15|5) muss im Kern für Gebäude gesperrt werden (Sperrtext „Hier steht die Dorftafel.“), Leitungen bleiben erlaubt (B2).
- **Nur Simon (Handy-Messung NR29, nach P4):** Auf der größten Karte 10 Leitungen ziehen und loslassen – ruckelt es beim Loslassen? (Laufzeitgrenze am Rechner 8 ms, auf dem Handy ungemessen.)
- Nebenbefund Designer (Schwere 2, schon vorher): Ab Stufe 4 mit drei Reihen Farbknöpfen ist „T-Stück mit Vorsehung“ in der Zeichenleiste auf 844×390 und 667×375 halb abgeschnitten (widerspricht DESIGN 12.18) – eigener kleiner Auftrag, noch nicht beauftragt.
- Sammelliste P1 (Reviewer, klein): toter Aufräum-Code vi/afterEach in tests/nr25-trassen.test.ts:1,19; leitungsTyp in trassen.ts:20 dreifach (netz.ts leitungAn/istLeitungsfeld, engstelle.ts) → gemeinsamer Helfer bei nächster Berührung; Kommentar 'Kartenschild' greift P4 vor.
- Browser-Abnahme (npm run test:browser) ist schon vor NR25/29/30 rot: 14 feste Fehlschläge (Berührung geht durch → p statt canvas ×4; 844×390 Zeichenleiste öffnet nicht/Kamera; 667×375 keine Reiterleiste im Baumenü; Stufe 3 + weniger Bewegung Scrollbalken in Zeichenleiste). Ursache nicht untersucht; läuft nicht in npm test. Vor der Designer-Treue-Prüfung nach P4 klären (eigener kleiner Auftrag).
- Build-Warnung: vite.config.ts importiert ./tools/sw ohne Dateiendung (schon vor NR25/29/30, kleiner eigener Punkt).
- Sammelliste P3/P4a (Reviewer, klein): `verlust-anzeige.ts:54` `d > 0`-Schutzzeile mit Kommentar versehen; P4a: `toast.ts:39` `left` in die Transition von `#toast` (sonst springt die Meldung beim Öffnen der Zeichenleiste), symbole.ts feste Farben statt Tokens (30 schon in Basis), Stil-Tests der Kennzeile prüfen nur Text (Höhenmessung in Browser-Abnahme wäre besser), kW-Schrift jetzt 20 px statt 15 px (Designer ansehen), Kennzeile ohne 340-px-Deckel (Designer bestätigt in Treue-Prüfung, DESIGN 16.5 + Token kennzeile_max nachziehen), Sicherheitsrand bei Geräten mit Kamera-Aussparung (Meldefläche).

- 2026-12-02 Designer-Treue NR25/29/30 offen: T1 (Schild weicht Hausblase/Warndreieck aus) und T3 (Größenmarke auf Schild-Ebene) noch nicht gebaut; Fachprüfer fragen, ob der %-Wert im HZ-Blatt „übers Jahr“ braucht; 110er-Lauf evtl. zu blass (Deckkraft 0,45 → 0,55); HZ-Info-Knopf bei 844 von Hand antippen; Frage an Simon: Heizzentrale Stufe 7/8, Übergang (10|0) automatisch, Bauvorschlag-Sackgasse.

- NR31 Vorschlag Heizzentrale Stufe 7/8 (nur Vorschlag, nichts gebaut): Plätze 10 und 12, Kosten 40.000 € und 60.000 €, Bauzeit 800 s und 1.000 s, Ausbauziel Stufe 7: 19 Anschlüsse, 350 kW, Spreizung 30 K; Stufe 8: 24 Anschlüsse, 450 kW, 30 K. Vorher Bauplan: hoechststufe 6 löst Neubaugebiet aus, Altstand-Tests, Anzeigen „Höchste Stufe“.

- 2026-12-02 Produktprüfer NR25/29/30 (gelb; Bericht war nur Handback, NR30 nicht abgenommen): (1) Schilder fehlen an manchen Stücken, auch am meistbelasteten (Kollision mit Nachbarschild/Blase) – Idee: nach Auslastung statt Last sortieren; (2) Vorschlag läuft in Standardansicht über den Bildrand – Kamera beim Zeichnen führen?; (3) Meldung „zu dünn – erst ersetzen“ bei gerade gezeichnetem 50er passt nicht (S1, Wortlaut Fachprüfer); (4) 667×375: Radierer/Zurück teils von „Abschnitt abschließen“ verdeckt – prüfen, ob älter; (5) kein sichtbarer Grund „nach dem Tutorial“ am Bauvorschlag; (6) leerer Vorschlag ohne Hinweis – Idee „Kein Haus mehr in Reichweite“; (7) NR30 vor Simons Freigabe separat mit Wegwerf-Server abnehmen (Skripte im Scratchpad abn/).

- 2026-12-02 Nachprüfung der Produktprüfer-Punkte (Browser 667×375 und 844×390, Zeichenleiste mit gewählter 32er): „Radierer/Zurück verdeckt“ ist KEIN Fehler – beide Knöpfe voll sichtbar (95×44); nur der letzte Knopf („T-Stück mit Vorsehung“) läuft beim Scrollen unter die feste Fußzeile „Abschnitt abschließen“, normales Scrollverhalten des Blatts. Offen bleiben bewusst: Kamera beim Zeichnen führen (neues Verhalten, eigener Auftrag), Hinweis bei leerem Vorschlag und sichtbarer Grund „nach dem Tutorial“ (neue Wortlaute, brauchen Fachprüfer-Freigabe wie K1–K8).
