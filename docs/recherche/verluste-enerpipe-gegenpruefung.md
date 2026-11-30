# Gegenprüfung: verluste-enerpipe.md (Wärmeverluste je Leitungsgröße, ENERPIPE)

Stand: 2026-11-30 · Modus: gegenpruefung (frischer Aufruf, nur die Recherche-Datei als Eingang) · Ampel: GELB
Geprüft wurde: `/home/user/W-rmenetz-Dorf/docs/recherche/verluste-enerpipe.md`. Nichts hier ist eine Fachregel; Fachregeln entscheidet nur Simon.

## 0. Kurzfassung für Simon
- **Die Zahlen aus der Recherche stimmen** (Doppelrohr 6,95 … 13,73 W/m, Einzelrohre mal 2). Ich habe sie selbst in der PDF gelesen und mit zwei weiteren Quellen verglichen. Die Formel Q = U · (T_mittel − 10 °C) ist bestätigt.
- **Aber die Ausgabe ist veraltet.** Auf der offiziellen ENERPIPE-Seite liegt jetzt die Technische Information **Ausgabe 10/26** (Titelseite „10/26“). Die Recherche nutzte 04/21 von einem Fremdserver. Die Werte haben sich um höchstens 3,5 % geändert (Doppelrohr 25er–90er: +0,3 bis +2,2 %, Einzelrohre 110er–160er: −2,7 bis −3,5 %). Die Schlussfolgerungen bleiben gleich, die Tabellenwerte sollten auf 10/26 umgestellt werden (Tabelle in Abschnitt 1.3).
- **Zwei fachlich irreführende Stellen** in der Recherche (Abschnitt 6): (a) Die Spielgrößen mischen Dämmklassen („PLUS“ und Standard), dadurch wirkt „größeres Rohr = viel mehr Verlust“ stärker als es ist. (b) Die Angabe „24 % je 100 m“ ist ein Verhältnis zur Spitzenleistung, kein Verlust-Prozentwert; auf das Jahr gerechnet wären es 58 %.
- **Eine Falle in der Spielformel:** Der Aufschlag × 5,84 (8760/1500) gehört nur in die Kosten, nicht in die Prüfung „reicht die Quellenleistung“. Im Code teilen sich beides dieselbe Größe `genutzt_kw`.
- **Preise je Meter: nicht gefunden.** Es gibt keine belegte Zahl.

## 1. ENERPIPE-U-Werte und W/m (Prüfpunkt 1)

### 1.1 Neuere Ausgabe vorhanden: ja, 10/26
| Aussage | Quelle (selbst geöffnet, 2026-11-30) | Zitat/Beleg | Sicherheit |
|---|---|---|---|
| Aktuelle ENERPIPE-Technische Information trägt die Ausgabe „10/26“ | ENERPIPE-Downloadseite https://www.enerpipe.de/download listet „Rohrsysteme_TechnischeInformation_821000100.pdf“ (6 MB, ohne Stand im Namen). PDF: https://www.enerpipe.de/fileadmin/daten/02_produkte/06_Rohre-und-Verbindungstechnik/Rohrsysteme_TechnischeInformation_821000100.pdf, Titelseite | Titelseite unten rechts: „10/26“, darüber „Technische Information“ | 90 % (Seite als Bild gelesen; die PDF-Metadaten nennen 01.02.2021, das passt nicht zur Titelseite, die Titelseite zählt) |
| Die Recherche zitiert 04/21 von einer Kopie bei wpe.bioenergie-wellers.de | Recherche, Abschnitt 1 | Titelseite dort laut Recherche „04/21“ | nicht selbst gegengeprüft, ich habe 04/21 über diese URL erneut geladen und Tab. 17/18 gelesen: Werte stimmen mit der Recherche überein (Sicherheit 95 %) |

### 1.2 Doppelrohr und Einzelrohr, Vergleich der Ausgaben und weiterer Quellen
Alle Zahlen wörtlich aus den Tabellen „Wärmeverluste Q [W/m] für ein Doppelrohr pro Trassenmeter“ (Tab. 18) und „… für ein Einfachrohr pro Rohrmeter“ (Tab. 17), Seite 15 beider Ausgaben. U in W/(m·K), Q in W/m bei **mittlerer Betriebstemperatur 60 °C**, Erdreich 10 °C. Die Spalte „Brugg“ ist ein **anderer Hersteller** (CALPEX PUR-KING DUO bzw. UNO, Tab. S. 8, Datei im Namen „sep25“, kein Datum auf den gelesenen Seiten) mit derselben Randbedingung (10 °C, 0,8 m, 1,0 W/(m·K)).

| Größe / Typ | ENERPIPE 04/21 U → Q | ENERPIPE **10/26** U → Q | Radius-Kelit 2023 (Hersteller des FibreFlex) | Brugg (unabhängig) Typ: U → Q |
|---|---|---|---|---|
| 25+25/111 PLUS | 0,139 → 6,95 | 0,1395 → **6,98** | 0,1395 → 6,97 | 25+25/111 PLUS: 0,1285 → 6,43 |
| 32+32/126 PLUS | 0,157 → 7,83 | 0,1599 → **8,00** | 0,1599 → 8,00 | 32+32/126 PLUS: 0,1431 → 7,16 |
| 40+40/142 PLUS | 0,175 → 8,75 | 0,1788 → **8,94** | 0,1786 → 8,93 | 40+40/142 PLUS: 0,1594 → 7,97 |
| 50+50/162 | 0,183 → 9,17 | 0,1866 → **9,33** | 0,1866 → 9,33 | 50+50/162: 0,1780 → 8,90 |
| 63+63/182 | 0,211 → 10,53 | 0,2116 → **10,58** | 0,2116 → 10,58 | 63+63/182: 0,2130 → 10,65 |
| 75+75/202 | 0,235 → 11,73 | 0,2353 → **11,77** | 0,2353 → 11,76 | 75+75/202: 0,2430 → 12,15 |
| 90+90/225 | 0,275 → 13,73 | 0,2781 → **13,91** | 0,2781 → 13,91 | kein Duo 90 gefunden |
| 110/182 PLUS (je Rohr) | 0,206 → 10,28 | 0,2001 → 10,00 | 0,2001 (Trench 20,01) | UNO 110/182: 0,2181 → 10,91 |
| 125/202 PLUS (je Rohr) | 0,217 → 10,86 | 0,2103 → 10,52 | 0,2103 (Trench 21,03) | UNO 125/202 PLUS: 0,2290 → 11,45 |
| 140/202 (je Rohr) | 0,255 → 12,72 | 0,2460 → 12,30 | 0,2460 (Trench 24,60) | UNO 140/202: 0,2891 → 14,46 |
| 160/225 (je Rohr) | 0,264 → 13,21 | 0,2550 → 12,75 | 0,2550 (Trench 25,50) | UNO 160/250: 0,3028 → 15,14 |

Belege für die Spalten: ENERPIPE 04/21 und 10/26 jeweils Seite 15 (Bilder gelesen, 10/26 Tabellenkopf wörtlich: „Wärmeverluste Q [W/m] für ein Doppelrohr pro Trassenmeter“ und der Hinweis „Um den Wärmeverlust eines Trassenmeters zu erhalten, muss bei single-Rohren der Wert [W/m] mit dem Faktor 2 multipliziert werden!“). Radius-Kelit: „Produktkatalog 2023“ (Englisch), Seiten „Heat loss and transferable performance“, https://www.energiforetagen.se/4b0109/globalassets/energiforetagen/det-erbjuder-vi/kurser-och-konferenser/fjarrvarme/produktkatalog2023flex_en.pdf (Tabellenzeilen aus dem Bild gelesen, kleine Schrift, Sicherheit der Ablesung 85 %). Brugg: https://www.bruggpipes.com/fileadmin/user_upload/downloads/produkte/01-nah-und-fernwaerme/calpex-pur-king/calpex-pur-king-duo/dokumentation/CPX_Verarbeiter_DE_sep25.pdf, Seite 8, Kopf „Wärmeverluste q [W/m] für ein DUO Rohr“.

**Eigene Rechnungen:**
- ENERPIPE-Änderung 04/21 → 10/26 = Q(10/26) / Q(04/21) − 1, z. B. 25er 6,98/6,95 − 1 = +0,4 %; 90er 13,91/13,73 − 1 = +1,3 %; 160er je Rohr 12,75/13,21 − 1 = −3,5 %.
- Trassenmeter Einzelrohre 10/26 (Wert mal 2, Herstellervorgabe): 110er 10,00 · 2 = **20,00**; 125er 10,52 · 2 = **21,04**; 140er 12,30 · 2 = **24,60**; 160er 12,75 · 2 = **25,50** W/m (bei 60 °C). Radius-Kelit nennt dieselben Werte direkt als „trench“: 20,01 / 21,03 / 24,60 / 25,50 W/m.
- Brugg gegen ENERPIPE 10/26 (Doppelrohr, 60 °C): 25er −8 %, 32er −10 %, 40er −11 %, 50er −5 %, 63er +1 %, 75er +3 % (Formel Brugg/ENERPIPE − 1). Brugg UNO mal 2 gegen ENERPIPE 10/26 (60 °C): 110er 21,82/20,00 = +9 %; 125er 22,90/21,04 = +9 %; 140er 28,92/24,60 = +18 %; 160er 30,28/25,50 = +19 %. Dass Brugg bei den Einzelrohren „je Rohr“ gilt und mal 2 zu nehmen ist, steht dort nicht ausdrücklich; die Kopfzeile sagt „für ein UNO Rohr“ und die Verlegeart „2-Rohr erdverlegt“ (Auslegung von mir, 80 %). Bei Brugg sind die Mantelgrößen teils anders (160/250 gegen 160/225).

**Einstufung:**
| Aussage | Sicherheit | Begründung / Einschränkung |
|---|---|---|
| U-Werte und W/m der Doppelrohre 25er–90er und Einzelrohre 110er–160er (04/21) stimmen mit der Recherche | **hoch (95 %)** | Primärquelle erneut selbst gelesen |
| dieselben Größenordnungen gelten für die aktuelle Ausgabe 10/26 (Abweichung höchstens 3,5 %) | **hoch (90 %)** | Primärquelle 10/26 selbst gelesen, zusätzlich Radius-Kelit 2023 mit denselben Werten |
| Größenordnung auch bei anderem Hersteller (Brugg, ±11 % Doppelrohr, +9 bis +19 % Einzelrohre) | **hoch (85 %)** | echte unabhängige Quelle; Brugg liegt bei kleinen Doppelrohren etwas unter, bei großen Einzelrohren über ENERPIPE |
| Radius-Kelit-Katalog als „zweite Quelle“ für die exakten ENERPIPE-Zahlen | **nur „gleicher Ursprung“** | FibreFlex wird von Radius-Kelit hergestellt (Radius-Kelit-Katalog führt „FibreFlex“, ENERPIPE führt „FibreFLEX“ als eigene Produktseite); Zahlen gleich bis auf die vierte Stelle. Bestätigt, dass die Zahlen nicht nur ein Tippfehler sind, ist aber keine unabhängige Messung. Die Besitz-/Lieferbeziehung ENERPIPE–Radius-Kelit habe ich nicht belegt gefunden (Sicherheit 70 %) |
| Doppelrohr gibt es nur bis 90+90/225; ab 110 nur Einzelrohre, „zwei Single-Rohre benötigt“ | **hoch (90 %)** | 10/26 S. 13 wörtlich: „Hinweis: Bedenken Sie bei Berechnungen, dass zwei Single-Rohre benötigt werden.“ (Tab. 14). Bei Brugg endet das Duo-Sortiment in der gelesenen Tabelle bei 75+75/202 |

### 1.3 Empfohlene Werte für das Spiel (10/26, 60 °C, Trassenmeter) – nur Zahlen, keine Regel
25er 6,98 · 32er 8,00 · 40er 8,94 · 50er 9,33 · 63er 10,58 · 75er 11,77 · 90er 13,91 · 110er 20,00 · 125er 21,04 · 140er 24,60 · 160er 25,50 W/m. Gleiche Typauswahl wie in der Recherche (kleinste Mantelgröße je Typ). Faktor 25er gegen 160er: 25,50 / 6,98 = 3,65 (Recherche: 3,8 nach 04/21).

## 2. Formel Q = U · (T_mittel − 10 °C), Mittelwert Vor-/Rücklauf (Prüfpunkt 2)
| Aussage | Quelle | Zitat | Sicherheit |
|---|---|---|---|
| Q = U · (T_B − T_E), T_B mittlere Betriebstemperatur, T_E Erdreich 10 °C | ENERPIPE TI 10/26, S. 14 (Bild) | „Q = U [TB − TE] [W/m]“; „TB = Mittlere Betriebstemperatur [°C]“; „TE = Mittlere Erdreichtemperatur [°C]“; Erdreichtemperatur „10 °C“, Überdeckung „0,80 m“, Boden „1,0 W/mK“ | hoch (95 %) |
| Gleiche Formel bei anderem Hersteller | Brugg, S. 8 | „q = U (TB − TE) [W/m]“; „Erdreichtemperatur: TE = 10 °C“; „Leitfähigkeit des Bodens: λE = 1.0 W/mK“; „Überdeckungshöhe: H = 0,80 m“ | hoch (90 %) |
| T_B ist der Mittelwert von Vor- und Rücklauf | Radius-Kelit 2023, S. „Heat loss …“ | „Average temperature TM = (TVL + TRL): 2“ | hoch (90 %); bei ENERPIPE selbst steht „Mittlere Betriebstemperatur“ und im Beispiel VL 80 °C, RL 60 °C → „Mittlere Betriebstemperatur 70 °C“ (S. 14), das passt zum Mittelwert |
| Tabelle linear in (T_B − 10 K) | Probe: Brugg Duo 25+25/111 PLUS: 0,1285 · (60 − 10) = 6,43 W/m = Tabellenwert 6,43; ENERPIPE 10/26 0,1395 · 50 = 6,98 | – | hoch (95 %) |

Einschränkung: Die Formel gilt für den gerechneten, eingeschwungenen Zustand mit festem Erdreich von 10 °C. Der Verlust im Sommer oder bei kaltem Boden weicht ab. Die Last kommt in der Formel nicht vor (siehe Abschnitt 6, Punkt 4 zur genauen Formulierung).

## 3. Auslegungsaussagen (Prüfpunkt 3)
| Aussage | Quelle | Wörtliches Zitat | Sicherheit | Einschränkung / Befund |
|---|---|---|---|---|
| Fließgeschwindigkeit Hausanschluss 0,4–0,8 m/s, Hauptleitung Dauer 1,5 m/s, Kurzzeit 2,0 m/s | ENERPIPE TI 10/26, S. 31 und S. 33 (Bild) | „Hausanschluß zwischen 0,4 – 0,8 m/s“; „Hauptleitung Dauerbelastung 1,5 m/s“; „Hauptleitung Kurzbelastung 2,0 m/s“ | hoch (90 %) | **Wichtig:** Dort steht klein darunter: „reduzierte Fließgeschwindigkeit zur Vermeidung von Fließgeräuschen in Wohngebäuden“. Die 0,8 m/s sind also eine **Obergrenze gegen Lärm**, kein Mindestwert gegen Überdimensionierung. Die Recherche (Abschnitt 2, Auswertung Punkt 4) nutzt sie als Argument gegen zu große Rohre – das trägt die Quelle nicht |
| „Rohre so klein wie möglich“ | ENERPIPE TI 10/26, S. 39 | „Bei einer Netzberechnung wird jedoch versucht, die Rohre so klein wie möglich zu halten.“ | hoch (90 %) | Hersteller. Gleich danach: „Der Stromverbrauch der Netzpumpe kann in der meist sehr kurzen kalten Jahreszeit etwas höher ausfallen. Die Einsparung der Netzverluste überwiegt in den meisten Fällen.“ (dieselbe Seite; fehlt in der Recherche, stützt aber ihren Kern) |
| Dimension nach Volumenstrom und zulässigem Druckverlust; Pufferspeicher verkleinern Rohre; Wirtschaftlichkeit inkl. Verlust | ENERPIPE TI 10/26, S. 38 | „wird die Rohrdimension nach dem erforderlichen Volumenstrom und zulässigen Druckverlust festgelegt“; „Dadurch wird die Rohrdimension verkleinert und somit die Kosten für das Wärmenetz und der Wärmeverlust reduziert.“ | hoch (90 %) | Hersteller |
| „Eine Dimension kleiner, wenn dadurch ein Einzelrohr vermieden wird“ | ENERPIPE TI 10/26, S. 39 | „Oft ist es wirtschaftlicher, eine Dimension kleiner zu verwenden, wenn ein Einzelrohr vermieden werden kann.“ | hoch (90 %) | Hersteller |
| 1500 Volllaststunden für Anschlussleistung (Spiel: Verbrauch / 1500 h) | ENERPIPE TI 10/26, S. 38 | „die bei Wohngebäuden im Bestand zwischen 1500 und 2200 Stunden liegen kann“ | hoch (90 %) | Spanne 1500–2200 h; 1500 h ist die untere Grenze (ergibt die größere Anschlussleistung). Mit Pufferspeicher: „Volllaststundenzahl höher“ |
| Gegenposition zu Geschwindigkeit/Druckverlust | Websuche, nur Suchergebnistext (REHAU-Fachartikel: 1,5–2,0 m/s und 200–300 Pa/m; Baunetzwissen: 0,3–1,5 m/s Heizungs-Hauptleitungen, 0,5 m/s Heizkörperanschluss) | – | **unsicher (40 %)** | nicht selbst geöffnet (REHAU-PDF über 10 MB, Abruf fehlgeschlagen). Eine unabhängige zweite Quelle für 0,4–0,8 / 1,5 m/s fehlt damit; die Zahlen sind „Herstellerempfehlung“, nicht „Regel“ |

## 4. Einordnung PLUS-Dämmung „−11 bis −16 %“ (Prüfpunkt 4)
Rechnung aus der Tabelle (Formel 1 − U_dicker / U_dünner), 10/26-Werte:
- 25er: 25+25/111 PLUS 0,1395 → 25+25/126 PLUS² 0,1220: −12,5 %
- 32er: 0,1599 → 0,1382: −13,6 %
- 40er: 0,1788 → 0,1499: −16,2 %
- 50er: 50+50/162 0,1866 → 50+50/182 PLUS 0,1580: −15,3 % (weiter zu 50+50/202 PLUS² 0,1390: −12,0 %, gesamt −25,5 %)
- 63er: 63+63/182 0,2116 → 63+63/202 PLUS 0,1773: −16,2 % (weiter zu 63+63/225 PLUS² 0,1534: −13,5 %, gesamt −27,5 %)

| Aussage | Sicherheit | Befund |
|---|---|---|
| Eine Dämmstufe dicker senkt U um etwa 12–16 % | **hoch (85 %)** | stimmt als Spanne **je Schritt**. Die Recherche nannte 11,5–15,6 % (04/21); mit 10/26 sind es 12,0–16,2 % |
| „Je Größe zwei Ausführungen, Serie 3 kommt nicht vor“ | **unsicher (60 %)** | ENERPIPE 10/26 zeigt bei 50er und 63er **drei Stufen** (Standard, PLUS, mit hochgestelltem „²“, vermutlich „PLUS²“). Die Fußnote zum „²“ ist auf den gelesenen Seiten nicht sichtbar, die Lesart „PLUS²“ ist meine Auslegung (REHAU kennt „Plus²-Dämmung“, laut Recherche, nicht von mir geöffnet) |
| Der Spielvorschlag „Faktor 0,86 für PLUS“ (Recherche 4.4 Punkt 6) | **irreführend** | Bei 25er, 32er und 40er ist die **Basis der Tabelle schon die PLUS-Ausführung** (111 PLUS, 126 PLUS, 142 PLUS). Ein weiterer Faktor 0,86 bedeutet dort die nächste Stufe („PLUS²“), nicht „PLUS gegen Standard“. Bei 50er/63er/75er/90er ist die Basis Standard. Zuordnung im Spiel muss je Größe benannt werden |
| Preis/Aufpreis der dickeren Dämmung | **nicht gefunden** | siehe Abschnitt 5 |

## 5. Lücken schließen: Meterpreise und Aufpreis PLUS (Prüfpunkt 5)
**Nicht gefunden.** ENERPIPE nennt keine Preisliste öffentlich: Die Downloadseite verweist laut gelesenem Text auf ein Kundenportal (https://www.enerpipe.de/download-dokumente), Zugang nur auf Anfrage. Suchbegriffe ohne belegten Treffer: „FibreFLEX Doppelrohr 32+32/126 Preis pro Meter netto“, „Nahwärme Rohrkosten Euro pro Meter Trasse Kunststoffmantelrohr flexibel Doppelrohr DN 25 DN 50 Investitionskosten Tiefbau Studie“; zusätzlich Berlin-Arbeitshilfe Wärmenetze „Kosten“ (Seite geladen, der Kostentext war im abgerufenen Teil nicht enthalten) und fr.ch-Dokument (404). Ein Suchtreffer nannte Schweizer Richtwerte „je Trassenmeter“ (Fernwärme, Kunststoffverbundmantelrohr, Schweiz 2014), das Dokument ließ sich nicht öffnen: **nicht verwendbar** (Sicherheit 20 %). Für den Spielpreis gilt daher weiter: Spielwert, ohne Quelle, nicht als Realpreis ausgeben. „Nicht gefunden“ heißt nicht „gibt es nicht“; eine Anfrage an ENERPIPE oder die Fraunhofer-UMSICHT-Leitfaden-Kostentabelle (Recherche 1998, veraltet) wäre der nächste Schritt.

## 6. Plausibilität der Spielformel und fachlich falsche oder irreführende Stellen (Prüfpunkt 6)
Ich habe die Rechnungen der Recherche nachgerechnet und `src/core/netz.ts` (Z. 408–465) gelesen. Das Spiel wurde nicht gestartet.

**Stimmt:**
- Rechnung 25er-Feld 0,139 · 55 · 10 / 1000 = 0,0765 kW und 125er 0,434 · 55 · 10 / 1000 = 0,239 kW (Probe ok).
- Beispielnetz 1000 m, 600 MWh/a: alles 125er 21,72 kW · 8760 h = 190 MWh/a, 190/(600 + 190) = 24,1 %; alles 40er 8,75 · 8,76 = 76,7 MWh/a, 11,3 % (Probe ok, Zahlen nach 04/21).
- Verlust-Prozent = Verlust / (Abgabe + Verlust): deckt sich mit DUH Hintergrundpapier (Stand 23.09.2022, https://www.duh.de/fileadmin/user_upload/download/Pressemitteilungen/Energie/Fernw%C3%A4rme/220923_Hintergrundpapier_Netzverluste-W%C3%A4rmenetze_final.pdf, S. 3, Abb. 2): Achsentitel „Netzverluste [%] bezogen auf die zugeführte Wärmemenge“. Plausibilitätsprobe: 20 W/m bei 0,5 MWh/(m·a) = 20 · 8,76 = 175 kWh/(m·a); 175/(500 + 175) = 26 %; die Kurve „20 W/m“ liegt bei 0,5 MWh/(m·a) laut Bild bei etwa 25 % (Ablesung, Sicherheit 80 %). **hoch (85 %)**
- Realwerte zum Vergleich: „In den erfassten Netzen liegt der Median der Netzverluste bei 12,4 Prozent“, Spanne „1 Prozent“ bis „42,8 Prozent“ (DUH, S. 3, 75 Netze, Umfrage 2022). Die Spielwerte 10–25 % liegen im Bereich (**hoch (85 %)**; DUH ist eine Umweltorganisation, die Zahlen sind Betreibermeldungen).
- Aufschlag 8760/1500 = 5,84 ist als **Energie-Umrechnung** richtig: Das Spiel behandelt jeden Kunden mit Leistung = Jahresverbrauch / 1500 h; ein Dauerverlust von L kW entspricht dann L · 8760 / 1500 kW im Spielmaßstab (eigene Rechnung, Probe der Recherche „364 € = 364 €“ nachvollzogen). Die 1500 h sind durch ENERPIPE belegt (Abschnitt 3).

**Fachlich falsch oder irreführend (gemeldet):**
1. **Kapazität und Kosten vermischt (Sicherheit 80 %).** Die Recherche (4.3 Vorschlag A) addiert den Verlust × 5,84 zu `genutzt_kw`. Im Code (Z. 429) entscheidet dieselbe Größe `genutzt_kw + n <= verfuegbar_kw`, ob Kunden warm bleiben (Leistungs-/Spitzenprüfung), und dieselbe Größe treibt die Kosten (Z. 437–447). Der Verlust ist in Wirklichkeit eine **Dauerleistung von L kW**, nicht 5,84 · L kW. Im Kostenteil stimmt der Faktor, in der Quellenprüfung würde er den Verlust fast sechsfach überschätzen und zu früh Kunden kalt schalten. Die Aussage der Recherche „bei knapper Quellenleistung bleiben zuerst Kunden kalt – das ist das echte Verhalten“ stimmt nur, wenn dort mit L (ohne Faktor) gerechnet wird. Gelesen, nicht gestartet.
2. **Mischung der Dämmklassen in der Größenreihe (Sicherheit 85 %).** Die Recherche wählt „kleinste Mantelgröße je Typ“. Das ergibt: 25er, 32er, 40er = PLUS; 50er, 63er, 75er, 90er = Standard; 110er, 125er = PLUS; 140er, 160er = Standard. Die Aussage „Größeres Rohr → größerer U-Wert, 0,139 → 0,275 (Faktor 1,98)“ gilt deshalb nur gemischt. Gleiche Dämmklasse gerechnet fällt der Anstieg kleiner aus: Radius-Kelit 2023 führt auch Standard-Doppelrohre 25+25/91 (U 0,1821), 32+32/111 (0,1937), 40+40/126 (0,2206): 0,2781 / 0,1821 = 1,53 für 25er → 90er (eigene Rechnung, Ablesung der kleinen Tabelle 85 %); mit PLUS-Rohren allein 0,1773 / 0,1395 = 1,27 für 25er → 63er. Dazu kommt: Der U-Wert hängt stark vom Mantel ab, nicht nur vom Medienrohr: Standard 40+40/126 (0,2206) liegt höher als Standard 50+50/162 (0,1866). „Rohrgröße bestimmt den Verlust“ ist daher nur grob richtig. Das Spiel darf das als „vereinfacht“ zeigen, aber nicht als Gesetz.
3. **„≙ 24 % je 100 m“ ist kein Verlust-Prozentwert (Sicherheit 85 %).** Recherche 4.2: 26,42 · 100 / 11.000 = 24 % bezieht den Dauerverlust auf die **Spitzenleistung** (11 kW). Auf das Jahr gerechnet (Last 11 kW · 1500 h = 16.500 kWh/a, Verlust 26,42 W/m · 100 m · 8760 h = 23.144 kWh/a) wären es 23.144 / (16.500 + 23.144) = 58 %; beim 25er 6,95 · 100 · 8760 / 1000 = 6088 kWh/a, 6088 / (16.500 + 6088) = 27 % (eigene Rechnung, Formel Verlust/(Abgabe + Verlust)). Die Zahlen in der Recherche sollten nicht als „Verlust in %“ im Spiel erscheinen.
4. **„Verlust unabhängig von der Last“ zu schroff (Sicherheit 70 %).** Die Tabellenformel enthält keinen Durchfluss: richtig (ENERPIPE, Brugg). DUH schreibt aber: „Auch eine geringe Durchflussmenge erhöht die Verluste.“ (S. 3) – ohne Erklärung. Mögliche Auflösung (meine Auslegung, nicht belegt): Bei wenig Abnahme bleibt das Wasser im Rohr warm und die mittlere Temperatur ist höher, außerdem steigt der Verlust in Prozent. Empfehlung für Wortlaut: „Der Verlust hängt von Rohr, Dämmung und mittlerer Wassertemperatur ab, nicht direkt von der Wärmemenge; in Prozent der gelieferten Wärme wächst er, wenn wenig abgenommen wird.“
5. **Einzelrohr „doppelt so teuer wie nötig“ sind nur Annahme.** „Ein Feld 125er statt 40er kostet 36 €/Spieljahr gegenüber 3.800 € Mehr-Baupreis“ – die 3.800 € sind Spielwerte (Katalogfaktor), die „wie in der Realität“-Aussage ist ohne Preisquelle nicht belegt (Sicherheit der Aussage „Verlust kleiner als Baukosten-Wirkung“ in echt: 50 %). Sie darf im Spiel nicht als Fachaussage stehen.
6. **Alte Ausgabe als „Datenblatt“ zitiert.** Wissenstexte im Spiel sollten „ENERPIPE Technische Information, 10/26“ nennen (oder nur „Herstellerdaten“).
7. **Spielgröße 25er bei 15 kW:** Der Spielwert liegt 36 % über dem Echtwert bei 100 Pa/m (11 kW). Nachgerechnet aus der 10/26-Tabelle S. 30: „0,13 l/s … 10,6 kW … 0,39 m/s … 93,3 Pa/m“ und „0,14 … 11,5 kW … 0,42 … 106,5“ → bei 100 Pa/m etwa 11 kW (Probe ok); „0,18 … 14,7 kW … 0,54 … 166,9 Pa/m“ (Recherche stimmt). Nachrechnung 125er: Bei 20 K gilt kW = l/s · 0,97766 · 4,185 · 20; 9,85 l/s zwischen 7,00 l/s (53,9 Pa/m) und 10,00 l/s (104,0 Pa/m) → rund 806 kW (Recherche: 801 kW; Probe ok, ±1 %).
8. **Vorlauf-Ersparnis doppelt gezählt:** bestätigt. Z. 454: `betriebskosten_eur_min *= Math.max(0.5, 1 - (VORLAUF.start_c - vorlauf_c) * VORLAUF.ersparnis_je_k)` mit Kommentar „(Pumpen, Netzverluste)“. Kommt ein eigener Verlustposten dazu, wird die Wirkung doppelt gezählt (Sicherheit 85 %, gelesen).

**Nicht geprüft in diesem Lauf:** ENERPIPE-Beispielnetz S. 40 (11,8 W/m im Mittel), CaldoPEX-Tabellen, Uponor- und REHAU-Angaben der Recherche (Abschnitt 1.4, 2: nur teilweise, siehe unten), Fraunhofer-Werte (100 Pa/m).

## 7. Weitere Aussagen der Recherche (Stichproben mit Zahl)
| Aussage der Recherche | Ergebnis | Sicherheit |
|---|---|---|
| Doppelrohr verliert 30–35 % weniger als Uno | Brugg: Duo 63+63/182 10,65 W/m gegen UNO 63/142 PLUS 7,10 · 2 = 14,20 W/m → −25 %; Duo 75+75/202 12,15 gegen UNO 75/142 8,75 · 2 = 17,50 → −31 % (eigene Rechnung). ENERPIPE 10/26: 63+63/182 10,58 gegen 63/142 PLUS 6,89 · 2 = 13,78 → −23 %. Gilt also als „etwa 25–35 %“, abhängig von Mantelgrößen | mittel (75 %) |
| ENERPIPE liegt im Herstellervergleich am günstigen Ende | gegen Brugg stimmt es bei Einzelrohren (+9 bis +19 % bei Brugg), **nicht** bei kleinen Doppelrohren (Brugg 5–11 % niedriger) | mittel (70 %); Aussage „am günstigen Ende“ nicht allgemein haltbar |
| Wärmedichte-Schwellen (REHAU 1,5 MWh/(m·a)) | in dieser Gegenprüfung nicht neu geöffnet; DUH Abb. 2 zeigt dasselbe Muster (Verlust fällt stark mit Wärmebedarfsdichte, „Je höher die sogenannte Wärmebedarfsdichte ist, desto geringer werden die Verluste“, S. 3) | mittel (zwei unabhängige Quellen gleichen Inhalts, Zahlenwerte REHAU nicht neu geprüft) |
| Überdimensionierung als bekanntes Problem | DUH S. 4: „Manchmal sind die Durchmesser der Rohre größer als benötigt, weil ursprünglich mit einer Erweiterung des Netzes gerechnet wurde.“ | hoch (85 %), Bestandsnetze, qualitativ |

## Pflichtfragen
1. **Jede Aussage mit Quelle, Datum, Geltungsbereich belegt?** Ja für die Kernzahlen: ENERPIPE TI 10/26 und 04/21 (Seiten 13, 14, 15, 30, 31, 33, 38, 39), Brugg (S. 8), Radius-Kelit 2023, DUH 23.09.2022. Nicht belegt: Preise, 3.800-€-Vergleich, REHAU-Zahlen (nicht neu geöffnet).
2. **Einheiten und Geltung?** W/m je Trassenmeter bei mittlerer Betriebstemperatur 60 °C, Erdreich 10 °C, 0,8 m Überdeckung, 1,0 W/(m·K) Boden, neue Rohre. Einzelrohr-Tabellenwerte sind je Rohr, mal 2 für die Trasse. Gilt nicht für Altnetze, andere Boden-/Überdeckungswerte. Leistung in kW je Medienrohr bei 20 K. Beachte Dämmklassen (Abschnitt 6, Punkt 2).
3. **Widersprüche?** (a) 04/21 gegen 10/26 (bis 3,5 %, Abschnitt 1.2). (b) ENERPIPE-Aussage „Verlust unabhängig von der Last“ gegen DUH „geringe Durchflussmenge erhöht die Verluste“ (Abschnitt 6, Punkt 4). (c) Brugg höher/niedriger als ENERPIPE je nach Größe. (d) Geschwindigkeit: ENERPIPE 1,5 m/s Dauer, Suchergebnisse REHAU 1,5–2,0 m/s und 200–300 Pa/m, nicht geöffnet, kein echter Widerspruch.
4. **Unabhängige zweite Quelle je wichtige Aussage?** U-Werte: Brugg bestätigt Größenordnung und Formel (±11 % Doppelrohr, +9 bis +19 % Einzelrohre), exakte ENERPIPE-Zahlen nur Hersteller (ENERPIPE und Radius-Kelit gleicher Ursprung). Auslegungsaussagen und Geschwindigkeiten: nur Hersteller ENERPIPE, keine unabhängige zweite geöffnet (unsicher). Verlust-% und Wärmedichte: DUH unabhängig.
5. **Was ist offen?** Meterpreise und Aufpreis PLUS; Fußnote „²“ (PLUS²) auf ENERPIPE-Seiten 13/15; unabhängige Quelle für 0,4–0,8 m/s und 1,5 m/s (AGFW-Arbeitsblatt, nicht kostenfrei eingesehen); Brugg-Ausgabedatum; ENERPIPE-Beispielnetz S. 40; Verlust Altrohre; Hersteller-/Eigentümerbeziehung ENERPIPE–Radius-Kelit; Prüfung der Spielformel am laufenden Spiel (nicht gestartet).

## Kandidaten für Fachregeln (nur Vorschlag, nicht bestätigt, entscheidet Simon)
- V1 (geschärft): Der Wärmeverlust einer Leitung hängt von Bauart, Durchmesser, Dämmung und (mittlere Wassertemperatur − Erdreichtemperatur) ab. In Prozent der gelieferten Wärme steigt er, wenn wenig abgenommen wird. Nicht schreiben: „völlig unabhängig von der Wärmemenge“.
- V3: Doppelrohr (ENERPIPE FibreFLEX) gibt es nur bis 90er; ab 110er zwei Einzelrohre (Hersteller ENERPIPE, 10/26).
- V4 (geschärft): Rohre so klein wie möglich nach Volumenstrom und Druckverlust (Hersteller ENERPIPE). Die 0,8 m/s im Hausanschluss sind eine Obergrenze wegen Fließgeräuschen, kein Mindestwert.
- V5: Verlust in % = Verlust / (Abgabe + Verlust) (DUH, REHAU).
- Neu: Quellenprüfung im Spiel mit Spitzenleistung (kW), Verlustkosten mit Jahresenergie (kWh) – nicht dieselbe Größe für beides.

## Quellenliste (alle in diesem Lauf geöffnet, Abruf 2026-11-30)
- ENERPIPE Download-Seite: https://www.enerpipe.de/download
- ENERPIPE, Technische Information Rohrsysteme, Ausgabe 10/26 (S. 1, 13, 14, 15, 30, 31, 33, 38, 39): https://www.enerpipe.de/fileadmin/daten/02_produkte/06_Rohre-und-Verbindungstechnik/Rohrsysteme_TechnischeInformation_821000100.pdf
- ENERPIPE, Technische Information Rohrsysteme, Ausgabe 04/21 (S. 14–16): https://wpe.bioenergie-wellers.de/wp-content/uploads/2022/03/Rohrsysteme_ENERPIPE.pdf
- Radius-Kelit Infrastructure, Produktkatalog 2023 (S. 9–11): https://www.energiforetagen.se/4b0109/globalassets/energiforetagen/det-erbjuder-vi/kurser-och-konferenser/fjarrvarme/produktkatalog2023flex_en.pdf
- Brugg Pipes, CALPEX Niedertemperatursystem, Datei „CPX_Verarbeiter_DE_sep25“ (S. 5, 6, 8, 9): https://www.bruggpipes.com/fileadmin/user_upload/downloads/produkte/01-nah-und-fernwaerme/calpex-pur-king/calpex-pur-king-duo/dokumentation/CPX_Verarbeiter_DE_sep25.pdf
- Deutsche Umwelthilfe, Hintergrundpapier Netzverluste in Wärmenetzen, Stand 23.09.2022: https://www.duh.de/fileadmin/user_upload/download/Pressemitteilungen/Energie/Fernw%C3%A4rme/220923_Hintergrundpapier_Netzverluste-W%C3%A4rmenetze_final.pdf
- Code gelesen: `/home/user/W-rmenetz-Dorf/src/core/netz.ts` Z. 408–465
- Nur Suchtreffer, nicht selbst geöffnet: REHAU „Netz ist nicht gleich Netz“ (https://www.rehau.com/downloads/99852/fachartikel-netz-ist-nicht-gleich-netz.pdf, Abruf scheiterte: Datei über 10 MB), Baunetzwissen Rohrnetzberechnung, ingenieur.de „Dimensionierung von Fernwärmenetzen“.
