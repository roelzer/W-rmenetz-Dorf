# Recherche: Wärmeverluste je Leitungsgröße (ENERPIPE-Doppelrohr) und Vorschlag für die Spielformel

Stand: 2026-11-30 · Modus: recherche (Gegenprüfung steht aus, eigener Aufruf nötig) · Ampel: GELB
(Herstellerwerte selbst gelesen und belastbar; die Spielformel ist ein Vorschlag mit eigenen Annahmen.)

## 0. Kurzfassung für Simon
- Die Verlustwerte je Meter stehen **direkt im ENERPIPE-Datenblatt** (Technische Information Rohrsysteme 04/21, S. 15). Selbst geöffnet und Seite für Seite gelesen. Keine geschätzten Werte nötig.
- Bei 60 °C mittlerer Wassertemperatur und 10 °C Erdreich verliert ein Doppelrohr **etwa 7 W/m (25er) bis 14 W/m (90er)**. Ab dem 110er gibt es bei ENERPIPE **kein Doppelrohr mehr**, nur Einzelrohre. Man legt dann zwei: etwa **21–26 W/m**.
- Ehrlich dazu: Von einer Größe zur nächsten steigt der Verlust nur um etwa 0,4 bis 2 W/m. Der große Sprung kommt erst beim Wechsel vom 90er-Doppelrohr auf zwei Einzelrohre (+7 W/m). Der Verlust allein ist also ein **mäßiger** Grund, nicht zu groß zu bauen. Die Kosten und der Wechsel auf zwei Rohre sind in echt der größere Grund. Mit der echten Zahl 25er gegen 160er ergibt sich Faktor 3,8 beim Verlust bei Faktor 60 bei der Leistung.
- Der Verlust ist **unabhängig davon, wie viel Wärme fließt**. Eine zu große Leitung verliert genauso viel wie eine voll ausgelastete. Darum steigt der Verlust **in Prozent der übertragenen Wärme** stark, wenn die Leitung viel zu groß ist.
- Die Spielkapazitäten der Größen 25er bis 90er passen zur echten Rohrleistung bei 20 K Spreizung gut (Abweichung unter ca. 15 %, Ausnahme 25er). Ab 110er liegt das Spiel deutlich darunter (bei 160er: 61 % des Echtwerts). Das ist eine Balancing-Entscheidung, kein Fehler.

## 1. Verlust je Meter (ENERPIPE FibreFLEX / FibreFLEX PRO)

**Quelle (Primärquelle):** ENERPIPE, „Rohrsysteme – Technische Information“, Ausgabe **04/21** (Titelseite), Abruf 2026-11-30 über https://wpe.bioenergie-wellers.de/wp-content/uploads/2022/03/Rohrsysteme_ENERPIPE.pdf (Kopie auf dem Server eines Projektpartners, nicht enerpipe.de; Seiten als Bild gelesen). Ob es eine neuere Ausgabe gibt, wurde **nicht geprüft**.

**Berechnungsgrundlage (S. 14, Tab. 16):** „Verlegeart FibreFLEX double: 1 m Rohr erdverlegt pro Trassenmeter“; Überdeckungshöhe „H= 0,80 m“; Erdreichtemperatur „TE= 10 °C“; Leitfähigkeit des Bodens „λE= 1,0 W/mK“; PUR-Schaum „λPU= 0,0210 W/mK“.
**Formel (S. 14):** „Q = U [TB − TE] [W/m]“, TB = mittlere Betriebstemperatur (Mittel aus Vor- und Rücklauf). „Bei double Leitungen kann der Wert direkt von der Tabelle entnommen werden.“ Bei Einzelrohren gilt: „muss … der Wert [W/m] mit dem Faktor 2 multipliziert werden“ (S. 15).
**Eigene Probe der Formel:** 25+25/111 PLUS: 0,139 × (60 − 10) = 6,95 W/m = Tabellenwert 6,95 ✔; 0,139 × (70 − 10) = 8,34 ✔. Die Tabelle ist also exakt linear in (T_Betrieb − 10 K); für jede andere Temperatur reicht U × (T_mittel − 10).

### 1.1 Doppelrohr, Tab. 18 (S. 15), Wärmeverlust Q in W je Trassenmeter
Zitat Tabellenkopf: „Wärmeverluste Q [W/m] für ein Doppelrohr pro Trassenmeter“. Werte wörtlich aus der Tabelle (U in W/(m·K)):

| Typ (Doppelrohr) | Mantel D (mm) | U (W/(m·K)) | 40 °C | 50 °C | 60 °C | 70 °C |
|---|---|---|---|---|---|---|
| 25+25/111 PLUS | 114 | 0,139 | 4,17 | 5,56 | 6,95 | 8,34 |
| 25+25/126 PLUS (dickere Dämmung) | 129 | 0,123 | 3,70 | 4,93 | 6,16 | 7,39 |
| 32+32/126 PLUS | 129 | 0,157 | 4,70 | 6,26 | 7,83 | 9,39 |
| 32+32/142 PLUS (dickere Dämmung) | 145 | 0,136 | 4,09 | 5,46 | 6,82 | 8,18 |
| 40+40/142 PLUS | 145 | 0,175 | 5,25 | 7,00 | 8,75 | 10,49 |
| 40+40/162 PLUS (dickere Dämmung) | 165 | 0,149 | 4,46 | 5,95 | 7,44 | 8,93 |
| 50+50/162 | 165 | 0,183 | 5,50 | 7,33 | 9,17 | 11,00 |
| 50+50/182 PLUS | 185 | 0,158 | 4,74 | 6,32 | 7,90 | 9,48 |
| 63+63/182 | 185 | 0,211 | 6,32 | 8,42 | 10,53 | 12,63 |
| 63+63/202 PLUS | 205 | 0,178 | 5,34 | 7,12 | 8,90 | 10,67 |
| 75+75/202 | 205 | 0,235 | 7,04 | 9,39 | 11,73 | 14,08 |
| 90+90/225 | 228 | 0,275 | 8,24 | 10,99 | 13,73 | 16,48 |

Mantel-Außendurchmesser aus Tab. 15 (S. 13). Die Spalten 40/50/60/70 °C bedeuten „mittlere Betriebstemperatur TB“, nicht Vorlauf. Bei Vorlauf/Rücklauf 75/45 °C ist TB = (75 + 45) / 2 = 60 °C (eigene Rechnung). Bei den beiden dickeren Ausführungen trägt das Typkürzel in Tab. 15 eine Fußnote, deren Text auf der gelesenen Seite nicht sichtbar war; die Zuordnung „dickere Dämmung“ folgt aus dem größeren Mantel bei gleichem Medienrohr und den kleineren U-Werten.

FibreFLEX PRO double (S. 21, Tab. 25) nennt für 50, 63, 75 und 90 **dieselben** Werte. Doppelrohr gibt es bei ENERPIPE **nur bis 90+90/225** (Tab. 15 und Tab. 22). Zitat Tab. 14: „Hinweis: Bedenken Sie bei Berechnungen, dass zwei Single-Rohre benötigt werden.“

Sicherheit: **90 %** (Primärquelle selbst gelesen; Einschränkung: Ausgabe 04/21, Berechnungsmodell des Herstellers, Erdreich 10 °C / 0,8 m / 1,0 W/(m·K), neue Rohre). CaldoPEX-Tabellen (S. 27) wurden nicht gelesen.

### 1.2 Einzelrohre für 110er bis 160er, Tab. 17 (S. 15), je Rohr; Trassenmeter = Wert × 2
| Typ (Einzelrohr) | Medienrohr da × s (mm) | U je Rohr | Q je Rohr bei 60 °C | **Trassenmeter (2 Rohre) bei 60 °C** | bei 70 °C (2 Rohre) |
|---|---|---|---|---|---|
| 110/182 PLUS | 101,0 × 6,5 | 0,206 | 10,28 | **20,56** | 24,66 |
| 110/202 PLUS (dickere Dämmung) | 101,0 × 6,5 | 0,178 | 8,88 | 17,76 | 21,30 |
| 125/202 PLUS | 116,0 × 6,8 | 0,217 | 10,86 | **21,72** | 26,06 |
| 125/225 PLUS (dickere Dämmung) | 116,0 × 6,8 | 0,185 | 9,25 | 18,50 | 22,20 |
| 140/202 | 127,0 × 7,1 | 0,255 | 12,72 | **25,44** | 30,52 |
| 140/225 PLUS (dickere Dämmung) | 127,0 × 7,1 | 0,212 | 10,60 | 21,20 | 25,44 |
| 160/225 | 144,0 × 7,5 | 0,264 | 13,21 | **26,42** | 31,72 |

Die Spalten „Trassenmeter“ sind **eigene Rechnung** (Tabellenwert × 2, wie vom Hersteller auf S. 15 vorgegeben). Fett = kleinste Mantelgröße je Typ, Vorschlag für die Basis im Spiel. Sicherheit: 90 %. Einschränkung: Das „2 Rohre im Graben“ nimmt 0,10 m Rohrabstand an (Tab. 16, Zeile „Rohrabstand a= 0,10 m“).

### 1.3 Wovon hängt der Verlust ab?
| Aussage | Beleg | Sicherheit | Einschränkung |
|---|---|---|---|
| Verlust wächst **linear** mit (mittlerer Betriebstemperatur − Erdreichtemperatur) und ist **nicht** vom Durchfluss/der Last abhängig | Formel „Q = U [TB − TE]“ (S. 14), eigene Probe oben | 95 % | Modell stationär; Last kommt in der Formel nicht vor |
| Größeres Rohr → größerer U-Wert → mehr Verlust je Meter: Doppelrohr 25: 0,139 → 90: 0,275 W/(m·K) (Faktor 1,98, eigene Rechnung 0,275 / 0,139) | Tab. 18 | 90 % | je gleicher Dämmserie |
| **Dämmserie:** ENERPIPE kennt je Größe **zwei** Ausführungen (Standard und dickere Dämmung, bei „PLUS“-Typen mit größerem Mantel). Eine „Serie 3“ kommt in den gelesenen Tabellen **nicht** vor. Die dickere Dämmung senkt U um 11,5 % (25er), 13,4 % (32er), 14,9 % (40er), 13,7 % (50er), 15,6 % (63er) | Tab. 18; Prozente = eigene Rechnung, z. B. 1 − 0,123 / 0,139 = 0,115 | 90 % | Zusatzpreis der dickeren Dämmung **nicht gefunden** |
| Dämmserien-Namen „Serie 1/2/3“ sind kein ENERPIPE-Begriff. REHAU nennt „Standarddämmung“, „Plusdämmung“ und „Plus²-Dämmung“ (einfach/zweifach verstärkt) | REHAU/Kruse, EW Sonderdruck 09/2015, Bild 4 (S. 3) | 80 % | Hersteller, 2015 |
| Doppelrohr verliert weniger als zwei Einzelrohre: „Je nach Abmessung sind die spezifischen Wärmeverluste von Duo-Leitungen im Vergleich zu Uno-Leitungen 30 bis 35 % geringer.“ | REHAU/Kruse, S. 3 | 70 % (Hersteller, nur eine Quelle) | Eigene Probe mit ENERPIPE: 75+75/202 Doppel 11,73 W/m gegen 2 × 75/142 Einzel (8,64 × 2 = 17,28 W/m, Tab. 17) = −32 % ✔ |

### 1.4 Gegenprobe mit anderen Herstellern (unabhängig vom ENERPIPE-Datenblatt)
| Vergleich | Wert | Quelle | Bewertung |
|---|---|---|---|
| Uponor Ecoflex **VIP** Thermo Twin 2×32/140, ΔT = 50 K, Erdreich 1,0 W/(m·K), 0,8 m | „Wärmeverlust: 7,3 W/m“ | Uponor/GF „Technische Information Ecoflex“, S. 47 (Abruf 2026-11-30, https://brandportal.uponor.com/m/76f3ff1a861092c5/original/TI-Ecoflex-PDF-Version_DACH.pdf) | ENERPIPE 32+32/126 PLUS bei ΔT 50 K: 0,157 × 50 = 7,85 W/m (eigene Rechnung). Gleiche Größenordnung ✔ (VIP = Vakuumdämmung) |
| Uponor Ecoflex Thermo Twin 2×32/175, ΔT = 50 K | „Wärmeverlust: 12 W/m“ (inkl. Sicherheitsfaktor 1,05) | gleiche Quelle, S. 49 | 53 % **höher** als ENERPIPE (12 / 7,85 = 1,53, eigene Rechnung); anderer Aufbau. Der Herstellerspielraum ist also groß |
| REHAU Duo 63×5,8/182, VL/RL 80/50 (TB 65 °C) | „Wärmeverluste … 13,1 W/m“ | REHAU/Kruse, Tafel 1 (S. 2), Stand TI 03/2014 | ENERPIPE 63+63/182 bei 65 °C: 0,211 × 55 = 11,6 W/m (eigene Rechnung), also 11 % niedriger |
| REHAU Duo 75×6,8/202, VL/RL 80/60 (TB 70 °C) | „Wärmeverluste … 16,8 W/m“ | gleiche Quelle | ENERPIPE 75+75/202 bei 70 °C: 14,08 W/m, also 16 % niedriger |
| ENERPIPE-Beispielnetz (S. 40, Tab. 43): 5 Trassen, zusammen 50 + 21 + 33 + 24 + 19 = 147 m, „Gesamtwärmeverlust 15.135 kWh pro Jahr“ | gesamt: 15.135 kWh ÷ 147 m ÷ 8.760 h = 11,8 W/m im Mittel (eigene Rechnung) | ENERPIPE TI 04/21, S. 40 | Passt zur Tabelle (7–10 W/m bei TB 60–65 °C plus Sommerbetrieb); Typen dort teils anders (32+32/111) |

Fazit: ENERPIPE liegt im Herstellervergleich eher am **günstigen** Ende (andere Hersteller 11–16 % höher bis +53 %). Für das Spiel ist das unkritisch (Vereinfachung), sollte aber nicht als „so verliert jedes Rohr“ dargestellt werden. Sicherheit der Aussage „Größenordnung stimmt“: 85 %.

## 2. Warum plant man nicht überdimensioniert?

| Aussage | Wörtliches Zitat | Quelle (Seite) | Sicherheit | Einschränkung |
|---|---|---|---|---|
| Der Planer wählt die Dimension nach Volumenstrom und zulässigem Druckverlust, möglichst klein | „wird die Rohrdimension nach dem erforderlichen Volumenstrom und zulässigen Druckverlust festgelegt“; „versucht, die Rohre so klein wie möglich zu halten“ | ENERPIPE TI 04/21, S. 38 und S. 39 | 90 % | Hersteller |
| Kleinere Dimension spart Verlust *und* Investition; Pufferspeicher verkleinern die Spitze und damit die Rohre | „Dadurch wird die Rohrdimension verkleinert und somit die Kosten für das Wärmenetz und der Wärmeverlust reduziert.“ | ENERPIPE TI 04/21, S. 38 | 90 % | |
| Doppelrohr bevorzugen; **eine Größe kleiner**, wenn dadurch ein Einzelrohr vermieden wird | „Oft ist es wirtschaftlicher, eine Dimension kleiner zu verwenden, wenn ein Einzelrohr vermieden werden kann.“ | ENERPIPE TI 04/21, S. 39 | 90 % | Hersteller |
| Empfohlene Fließgeschwindigkeit | „Hausanschluß zwischen 0,4 – 0,8 m/s“; „Hauptleitung Dauerbelastung 1,5 m/s“; „Hauptleitung Kurzbelastung 2,0 m/s“ | ENERPIPE TI 04/21, S. 31 und S. 33 | 90 % | je Medienrohr |
| Gesamtbetrachtung: Investition, Pumpen und Wärmeverlust | „In der Wirtschaftlichkeitsberechnung werden die Investitionskosten … sowie Wärmeverlust und die Energieentstehungskosten einberechnet.“ | ENERPIPE TI 04/21, S. 38 | 90 % | |
| Zu große Netze sind ein bekanntes Problem | „In der Vergangenheit wurden Wärmenetze oftmals viel zu groß dimensioniert“ … „Wärmeverluste von 25 % und mehr“ | REHAU/Kruse, EW Sonderdruck 09/2015, S. 1 | 70 % | Hersteller, 2015, eine Quelle |
| Druckverlust-Richtwert 100 Pa/m für die Grobauslegung; Geschwindigkeit 1–2 m/s | aus der Vorrecherche übernommen (Fraunhofer UMSICHT, Leitfaden Nahwärme 1998, S. 46/49), in diesem Lauf **nicht neu geöffnet**; siehe `docs/recherche/leitungsfuehrung-real.md` R26 und die Gegenprüfung dazu | – | mittel (Vorrecherche) | Eine Websuche in diesem Lauf nannte als Gegenposition 200–300 Pa/m (Rehau-Hinweis) bzw. in der Schweiz 150–200 Pa/m; **nur Suchtreffer, nicht selbst geöffnet** (Sicherheit 40 %). Die 100 Pa/m sind also eine konservative Grobannahme, keine Grenze |
| Dichte entscheidet über die Verlust-Prozent | „Eine Wärmebedarfsdichte von 1,5 MWh/(m*a) wird vielfach als Mindestanforderung betrachtet.“ Netze mit 1500 / 1000 / 500 kWh/(m·a): Verlust Standard 10,4 / 14,3 / 25,0 %, optimiert 4,6 / 6,7 / 12,8 % | REHAU/Kruse, S. 1 und Tafel 2 (S. 4); „Wärmeverlust zu Wärmeerzeugung (Wärmeerzeugung = Wärmeverkauf + Wärmeverlust)“ | 70 % | Hersteller; Standardnetz mit Einzelrohren 80/60 °C. ENERPIPE nennt zusätzlich: Bei „500 kWh/Trassenmeter und Jahr oder geringer“ sei Wirtschaftlichkeit nur mit optimaler Dimensionierung erreichbar (TI S. 41, 90 %) |

**Was das für die Frage „warum nicht alles 125er?“ heißt (Auswertung, eigene Einordnung, 85 %):**
1. Das 125er gibt es bei ENERPIPE nur als Einzelrohr. Man bräuchte zwei Rohre, einen breiteren Graben und größere Biegeradien (125/202: „Minimaler Biegeradius“ 1,4 m, 125/225: 1,6 m, S. 13; 25er-Doppel: 0,9 m).
2. Verlust je Meter ist gegenüber dem passend gewählten Doppelrohr etwa doppelt so hoch: 125er 21,72 W/m gegen 63er 10,53 W/m bei 60 °C (Verhältnis 2,06, eigene Rechnung).
3. Die Kosten steigen (Spielkatalog bildet das ab; echte ENERPIPE-Meterpreise sind nicht öffentlich, siehe Lücken).
4. Eine zu große Leitung hat geringe Strömungsgeschwindigkeit. ENERPIPE empfiehlt im Hausanschluss 0,4–0,8 m/s. Ob das für Verlust oder Hygiene/Gefrierschutz im Sommer wichtig wird, ist hier nicht belegt (Fraunhofer-Hinweis „Mindestgeschwindigkeit wegen Einfriergefahr“ nur aus der Vorrecherche).

**Gegenposition/Alternativerklärung:** In echt entscheidet bei benachbarten Größen die Investition, weniger der Verlust (Verlustunterschied nur 0,4–2 W/m). Zu **kleine** Rohre kosten dagegen Pumpstrom und riskieren zu hohe Geschwindigkeit. Was zwischen beidem unterscheidet, wäre eine Wirtschaftlichkeitsrechnung mit echten Meterpreisen – die fehlen (Lücke).

## 3. Spielkapazitäten gegen reale Rohrleistung

**Quelle:** ENERPIPE TI 04/21, S. 30–33, „Druckverlust bei 20 K“ (VL 80 °C / RL 60 °C) und „bei 30 K“ (VL 80 °C / RL 50 °C). Je Medienrohr, Wasserwerte laut Tabelle (cp 4185 J/(kg·K), Dichte 977,66 bzw. 980,49 kg/m³). Die Tabellen geben je Volumenstrom die „Leistung bei Spreizung“, die Geschwindigkeit v und den Druckverlust R in Pa/m. **Die Leistung bei 100 Pa/m habe ich zwischen den beiden nächsten Tabellenzeilen linear gerechnet** (eigene Interpolation, ±3 %). Die Schwelle 100 Pa/m ist eine **Annahme** (Fraunhofer-Grobauslegung), nicht die Herstellergrenze.

| Spielgröße | Spiel kW (`kapazitaet_kw`) | echt bei 20 K, 100 Pa/m (kW) | Verhältnis Spiel / echt | v dort (m/s) | echt bei 30 K, 100 Pa/m (kW) |
|---|---|---|---|---|---|
| 25er | 15 | 11 | 1,36 | 0,41 | 16 |
| 32er | 25 | 23 | 1,09 | 0,49 | 34 |
| 40er | 40 | 44 | 0,91 | 0,58 | 65 |
| 50er | 60 | 68 | 0,89 | 0,64 | 100 |
| 63er | 120 | 122 | 0,98 | 0,75 | 182 |
| 75er | 180 | 196 | 0,92 | 0,84 | 293 |
| 90er | 270 | 315 | 0,86 | 0,94 | 468 |
| 110er | 400 | 536 | 0,75 | 1,07 | 798 |
| 125er | 550 | 801 | 0,69 | 1,18 | 1.191 |
| 140er | 700 | 1.035 | 0,68 | 1,27 | 1.538 |
| 160er | 900 | 1.475 | 0,61 | 1,38 | 2.205 |

Beispiel-Beleg für die Interpolation (20 K, 90er, Tab. 36 S. 31): „3,80 … 311,0 … 0,93 … 97,7“ (l/s, kW, m/s, Pa/m) und „4,00 … 327,3 … 0,98 … 107,3“ → bei 100 Pa/m ≈ 315 kW. Die Spielkapazität nutzt eine Spreizung von 20 K als Basis (`SPREIZUNG_BASIS_K = 20`); deshalb ist die 20-K-Spalte der Vergleich.

Hinweise zu Abweichungen (Sicherheit 85 %):
- **25er:** Spiel (15 kW) liegt 36 % über dem Echtwert bei 100 Pa/m (11 kW). Real wäre das ein Hausanschluss mit 0,4 m/s, 15 kW bräuchte bei 20 K etwa 0,18 l/s (aus Tab. 35: „0,18 … 14,7 kW … 0,54 m/s … 166,9 Pa/m“, also rund 167 Pa/m, die obere Grenze der Tabelle für 25er ist 1,35 m/s).
- **110er bis 160er:** Spiel liegt 25–39 % unter dem Echtwert; im Spiel wäre die Leitung früher ausgelastet. Das ist als Spielvereinfachung vertretbar, darf aber nicht als Herstellerwert erscheinen.
- Bei Spreizung 30 K steigt die echte Leistung auf das 1,5-fache (Physik, P = ṁ·c·ΔT; Tabellen bestätigen: 25er 0,45 l/s = 36,8 kW bei 20 K und 55,4 kW bei 30 K).
- Alle Rohrleistungen gelten je Rohrpaar (Vor- und Rücklauf getrennt gerechnet), für 110er und größer also für **zwei Einzelrohre**.

## 4. Vorschlag für die Spielformel (SPIELVEREINFACHUNG, nicht kalibriert)

### 4.1 Eingangsdaten je Größe (U-Wert je Trassenmeter)
Nur Zahlen aus Abschnitt 1, Basis = kleinste Mantelgröße je Typ. Mapping der Spielnamen auf ENERPIPE-Typen: Der Spielname ist der Außendurchmesser des Medienrohrs in mm, wie bei ENERPIPE im Typnamen („63+63/182“ = Medienrohr 2 × Ø 58,5 mm mit Namen 63, Tab. 15). So passt „25er … 90er“ auf die Doppelrohr-Typen „25+25 … 90+90“. „110er … 160er“ passen nur auf **Einzelrohre**, daher zwei Rohre je Trasse (Faktor 2).

| Spielgröße | Bezug bei ENERPIPE | `u_trasse_w_je_mk` (W/(m·K)) | Verlust bei 60 °C (W/m) | Verlust bei 70 °C (W/m) |
|---|---|---|---|---|
| 25er | 25+25/111 PLUS | 0,139 | 6,95 | 8,34 |
| 32er | 32+32/126 PLUS | 0,157 | 7,83 | 9,39 |
| 40er | 40+40/142 PLUS | 0,175 | 8,75 | 10,49 |
| 50er | 50+50/162 | 0,183 | 9,17 | 11,00 |
| 63er | 63+63/182 | 0,211 | 10,53 | 12,63 |
| 75er | 75+75/202 | 0,235 | 11,73 | 14,08 |
| 90er | 90+90/225 | 0,275 | 13,73 | 16,48 |
| 110er | 2 × 110/182 PLUS | 0,412 (= 2 × 0,206) | 20,56 | 24,66 |
| 125er | 2 × 125/202 PLUS | 0,434 (= 2 × 0,217) | 21,72 | 26,06 |
| 140er | 2 × 140/202 | 0,510 (= 2 × 0,255) | 25,44 | 30,52 |
| 160er | 2 × 160/225 | 0,528 (= 2 × 0,264) | 26,42 | 31,72 |

Die Verdopplung für 110er bis 160er und die Werte bei 60/70 °C sind eigene Rechnung nach Herstellervorgabe; die U-Werte je Rohr stehen in Tab. 17/18. Sicherheit der Zahlen: 90 %. Sicherheit der Zuordnung Spielname → Typ: 85 % (Namenslogik belegt, die Wahl „kleinste Mantelgröße“ ist Annahme).

### 4.2 Formel
```
t_mittel_c        = vorlauf_c − spreizung_k / 2          // Spiel kennt Vorlauf und Spreizung (VORLAUF, SPREIZUNG_BASIS_K)
verlust_kw_feld   = u_trasse_w_je_mk[typ] × (t_mittel_c − 10) × feldlaenge_m / 1000
                    // Erdreich 10 °C (ENERPIPE-Annahme); feldlaenge_m = 10 (KONSTANTEN)
verlust_kw_netz   = Summe verlust_kw_feld über alle gebauten Leitungsfelder
verlust_kwh_a     = verlust_kw_netz × 8760
verlust_pct       = verlust_kwh_a / (abgabe_kwh_a + verlust_kwh_a) × 100
                    // Definition wie REHAU/Kruse Tafel 2: Erzeugung = Verkauf + Verlust
```
Beispiel (eigene Rechnung): 25er-Feld bei Vorlauf 75 °C und Spreizung 20 K → t_mittel = 65 °C: 0,139 × (65 − 10) × 10 / 1000 = 0,0765 kW je Feld (76,5 W). 125er-Feld: 0,434 × 55 × 10 / 1000 = 0,239 kW je Feld.

Das ist nur die **Verlustleistung der Rohre**; die Last kommt nicht vor. Genau das ist fachlich richtig (Abschnitt 1.3) und erzeugt den Überdimensionierungs-Effekt von selbst: Wer für 11 kW Last ein 160er baut, verliert 26,42 W/m ≙ 24 % je 100 m, mit 25er nur 6,3 % je 100 m (eigene Rechnung: 26,42 × 100 / 11.000 bzw. 6,95 × 100 / 11.000, Last 11 kW = echte Kapazität des 25er bei 20 K).

### 4.3 Kostenwirkung im bestehenden Betriebskostenmodell
Ausgangsbeobachtung aus dem Code (nur gelesen, Spiel nicht gestartet): In `src/core/netz.ts` (Z. 437–463) laufen die Betriebskosten über `genutzt_kw × €/(kW·min)` der günstigsten freien Quelle, die Einnahmen über Jahres-kWh × Preis, „verteilt aufs Spieljahr“ (= 120 min, `SPIELJAHR_MS`). Die Anschlussleistung ist `verbrauch_kwh_a / 1500 h`. Daraus folgt (eigene Rechnung): 1 kW·Spielminute entspricht 1.500 h ÷ 120 min = 12,5 kWh. Damit sind die Spielkosten des Hackschnitzelkessels 0,4 €/(kW·min) ÷ 12,5 kWh = 3,2 ct/kWh, Gas 8,0 ct/kWh, Power-to-Heat 7,2 ct/kWh – plausible Größenordnungen, also stimmig kalibriert.

**Vorschlag A (empfohlen, keine neuen Preiszahlen):** Der Verlust erhöht die zu erzeugende Leistung der Quellen:
```
genutzt_kw_zusatz = verlust_kw_netz × 8760 / 1500     // = × 5,84, rechnet die Dauerlast auf die Spiel-Zeitskala
genutzt_kw        = Summe Bedarf warmer Kunden + genutzt_kw_zusatz
```
Dann zahlt der Spieler den Verlust automatisch über die Quelle, die gerade an der Reihe ist (billig bis teuer), und bei knapper Quellenleistung bleiben zuerst Kunden kalt – das ist das echte Verhalten. Prüfrechnung am Beispiel (eigene Rechnung): 10 Felder 125er statt 40er bei 60 °C: Mehrverlust (21,72 − 8,75) W/m × 100 m = 1,297 kW. Echt: 1,297 kW × 8760 h = 11.361 kWh/a, bei 3,2 ct/kWh = 364 €/a. Spiel: 1,297 × 5,84 = 7,57 kW × 0,4 €/(kW·min) × 120 min = 364 €/Spieljahr ✔ (identisch).

**Wichtig – Größenordnung (eigene Rechnung, ehrlich):** Ein einzelnes Feld 125er statt 40er kostet im Spiel nur etwa 36 € je Spieljahr (364 € / 10 Felder) an Mehrverlust, gegenüber ca. 3.800 € Mehr-Baupreis je Feld (Katalog 115 − 20 = 95 Rohkosten × Faktor 40). Der Verlust ist also **kleiner als die Baukostenwirkung**, wie in der Realität; er macht sich vor allem im **Verlust-Prozent** und bei großen Netzen bemerkbar. Beispiel (Annahme: 1.000 m Trasse, 600 MWh/a verkauft = 0,6 MWh/(m·a), Vorlauf 75/45): alles 125er → 21,72 kW → 190 MWh/a → Verlust 190 / (600 + 190) = 24,1 %; alles 40er → 8,75 kW → 77 MWh/a → 77 / (600 + 77) = 11,3 % (eigene Rechnung). Das liegt im Bereich der REHAU-Beispielnetze (10–25 %, Tafel 2).

**Vorschlag B (nur falls der Verlust spürbarer sein soll):** Zusätzlichen Spielfaktor auf `verlust_kw_netz` (z. B. ×2) einführen und im Spiel ausdrücklich als „vereinfacht/verstärkt“ kennzeichnen. Das ist eine reine Balancing-Entscheidung und nicht durch eine Quelle gedeckt.

**Nicht empfohlen:** Verlust als fester Prozentsatz der durchgeleiteten Wärme je Größe. Das wäre fachlich falsch (Verlust hängt nicht von der Last ab) und würde zu große Leitungen mit wenig Last sogar belohnen.

### 4.4 Folgen und Prüfpunkte für die Umsetzung (Hinweise an den Projektleiter)
1. **Vorlauf-Ersparnis:** `VORLAUF.ersparnis_je_k = 0,012` senkt heute **alle** Betriebskosten um 1,2 % je Kelvin (`netz.ts` Z. 454, Kommentar „Pumpen, Netzverluste“). Mit eigenem Verlustmodell wäre das doppelt gezählt. Physik: 1 K weniger Vorlauf senkt t_mittel um 0,5 K, also den Verlust um 0,5 / 55 ≈ 0,9 % (eigene Rechnung, bei t_mittel 65 °C und 10 °C Erdreich). Wirkt aber nur auf den Verlustanteil, nicht auf die gesamte Erzeugung. Empfehlung: den Faktor auf den Verlustanteil beschränken oder streichen. Sicherheit 80 % (Code-Lesen, Spiel nicht gestartet).
2. **Spreizung und Rücklauf** wirken über t_mittel schon in der Formel. Ein Haus-Upgrade, das den Rücklauf um 5 K senkt, senkt t_mittel um etwa 2,5 K (bei gleichem Vorlauf), also den Verlust um ca. 4,5 % (2,5 / 55, eigene Rechnung, ohne Quelle für den Netzmittelwert).
3. **Jahreszeit:** Verlust ist konstant, die Heizlast im Sommer nicht (Monatsanteil Juni–August je 13,3 ‰). Das Spiel rechnet mit Jahresmittel; der Sommerverlust-Effekt (hoher Prozentanteil im Sommer) wäre ein späterer Ausbau. Siehe Vorrecherche `reales_netz.md`.
4. **Bestandsrohre:** Alte Netze verlieren mehr als die Neuwerte der Tabelle (die Tabellen gelten für neue Rohre). Dazu **keine belastbare Zahl gefunden**.
5. **Anzeige im Spiel:** „Verlust in %“ am Netz und „Verlust in W/m“ je Leitungsgröße im Katalog; Wissenstext nur „vereinfacht, ENERPIPE-Datenblatt 04/21 als Vorbild“. Hinweistext zum 110er und größer: „Ab hier gibt es keine Doppelrohre mehr, man verlegt zwei Einzelrohre.“ (Beleg S. 13, Sicherheit 90 %).
6. **Optionale Erweiterung „dickere Dämmung“ (PLUS):** Faktor 0,86 auf den U-Wert (Mittel der gemessenen Spanne 0,844–0,885 für 25–63, eigene Rechnung). Zusatzpreis fehlt. REHAU nennt Amortisation „nach rund zehn Jahren“ (Kruse S. 4, 60 %, Herstellerangabe). Preis für das Spiel müsste Spielwert bleiben.

## 5. Tabelle Aussage → Quelle → Sicherheit → Einschränkung (Zusammenfassung)
| Aussage | Quelle | Sicherheit | Einschränkung |
|---|---|---|---|
| U-Werte und W/m je Doppelrohr-Typ (Tab. 18) | ENERPIPE TI 04/21, S. 15 | 90 % | Ausgabe 04/21; Modellwert; Erdreich 10 °C, 0,8 m, 1,0 W/(m·K) |
| Q = U × (T_B − T_E), lastunabhängig | ENERPIPE TI 04/21, S. 14 | 95 % | stationär |
| Doppelrohr nur bis 90+90/225; 110–160 nur Einzelrohr (zwei nötig) | ENERPIPE TI 04/21, S. 13, 15 | 90 % | FibreFLEX/PRO; CaldoPEX nicht gelesen |
| Einzelrohr-Verluste 110–160 (Tab. 17), × 2 pro Trassenmeter | ENERPIPE TI 04/21, S. 15 | 90 % | Verdopplung = Herstellervorgabe |
| dickere Dämmung senkt U um 11–16 % (25–63) | Tab. 18, eigene Rechnung | 90 % | Preis fehlt |
| Auslegung nach Volumenstrom/Druckverlust, „so klein wie möglich“ | ENERPIPE TI 04/21, S. 38–39 | 90 % | Hersteller |
| v-Empfehlungen 0,4–0,8 / 1,5 / 2,0 m/s | ENERPIPE TI 04/21, S. 31, 33 | 90 % | Hersteller |
| echte Leistung je DN bei 100 Pa/m (Tabelle in Abschn. 3) | ENERPIPE TI 04/21, S. 30–33, eigene Interpolation | 85 % | 100 Pa/m = Annahme; ±3 % |
| Spielkapazität 25er–90er nahe an echt (±15 %, 25er +36 %) | eigener Vergleich | 85 % | Balancing-Entscheidung |
| Herstellervergleich Größenordnung | Uponor TI S. 47, 49; REHAU Tafel 1 | 85 % | andere Aufbauten; REHAU 2014 |
| Verlust-% steigt mit sinkender Wärmedichte | REHAU/Kruse Tafel 2 | 70 % | nur Hersteller; Vorrecherche (Fraunhofer Tab. 4.1, DUH S. 3) nennt dasselbe, in diesem Lauf nicht neu geöffnet |
| Spielformel Abschn. 4 | eigene Rechnung | 75 % (Rechnung selbst 95 %, Passung zum Spiel nur gelesen, nicht getestet) | Spielvereinfachung |

## Pflichtfragen
1. **Jede Aussage belegt (Quelle, Datum, Geltungsbereich)?** Ja für Abschnitt 1–3: ENERPIPE TI 04/21 (Seitenzahlen, wörtliche Tabellenwerte, Bildlesen der PDF-Seiten, Abruf 2026-11-30), Uponor TI (S. 46–49), REHAU/Kruse EW 09/2015 (Volltext gelesen). Eigene Rechnungen sind als solche gekennzeichnet. Nicht neu geöffnet in diesem Lauf: Fraunhofer-Werte (aus Vorrecherche übernommen, gekennzeichnet).
2. **Einheiten und Geltung?** W/m je Trassenmeter (Doppelrohr direkt, Einzelrohr × 2), U in W/(m·K), T_B = Mittel von Vor- und Rücklauf, Erdreich 10 °C. Leistung kW je Medienrohr bei 100 Pa/m (Annahme), 20 K bzw. 30 K. **Gilt nicht** für: Altnetze, andere Hersteller (Abweichung +11 % bis +53 %), CaldoPEX, andere Überdeckung/Bodenwerte.
3. **Widersprüche?** (a) ENERPIPE-Werte liegen unter REHAU (11–16 %) und Uponor Thermo Twin (+53 %); Ursache: Hersteller-Aufbau, Rechenansatz, Sicherheitsfaktor 1,05 bei Uponor; welcher Wert „richtig“ ist, ist nicht entscheidbar. (b) 100 Pa/m (Fraunhofer) gegen höhere Werte in anderen Quellen (200–300 bzw. 150–200 Pa/m, nur Suchtreffer). (c) Wärmedichte-Schwellen: REHAU 1,5 MWh/(m·a) gegen ENERPIPE 500 kWh/(m·a) als „trotzdem wirtschaftlich möglich“ (andere Aussage, kein echter Widerspruch).
4. **(Gegenprüfung)** Steht aus. Unabhängig bestätigt (Größenordnung): Uponor und REHAU. Nur eine Quelle für die genauen U-Werte (ENERPIPE-Datenblatt).
5. **Offen:** siehe Lücken.

## Lücken (offen)
1. Aktuelle ENERPIPE-Ausgabe der TI (hier 04/21 über Partnerserver); enerpipe.de war in früheren Läufen nicht erreichbar, in diesem Lauf nicht erneut versucht.
2. Echte Meterpreise je Größe und Zusatzpreis der dickeren Dämmung (nicht öffentlich; Wirtschaftlichkeitsvergleich Verlust gegen Investition damit nicht belegbar).
3. CaldoPEX-Tabellen (S. 24–29) nicht gelesen.
4. Verluste von Altrohren/gealterter Dämmung; Wirkung von Mitverlegung mehrerer Rohre; Temperaturgang im Boden (hier fix 10 °C).
5. Mindestgeschwindigkeit/Gefrierschutz bei Überdimensionierung: nur aus Vorrecherche, hier nicht neu belegt.
6. Zweite unabhängige Quelle für die exakten ENERPIPE-U-Werte (Gegenprüfung).
7. Prüfen am laufenden Spiel: Auswirkung der Formel auf Gewinn, Quellenauslastung und Balancing (hier nur gelesen, nicht getestet).

## Kandidaten für Fachregeln (nur Vorschlag, noch nicht bestätigt)
- V1: Der Wärmeverlust einer Leitung hängt von Bauart, Durchmesser und (mittlere Wassertemperatur − Erdreichtemperatur) ab, **nicht** von der durchgeleiteten Wärme.
- V2: Verlust je Trassenmeter wächst mit dem Durchmesser; Doppelrohr verliert weniger als zwei Einzelrohre.
- V3: Doppelrohr (ENERPIPE FibreFLEX) gibt es nur bis 90er; ab 110er werden zwei Einzelrohre verlegt.
- V4: Rohrgröße so klein wie möglich nach Volumenstrom und zulässigem Druckverlust; Hausanschluss 0,4–0,8 m/s, Hauptleitung bis 1,5 m/s (Dauer).
- V5: Verlust in % = Verlust ÷ (Abgabe + Verlust).

## Quellenliste (alle in diesem Lauf geöffnet)
- ENERPIPE, Rohrsysteme Technische Information 04/21 (S. 12–23, 30–33, 38–41): https://wpe.bioenergie-wellers.de/wp-content/uploads/2022/03/Rohrsysteme_ENERPIPE.pdf (Abruf 2026-11-30)
- Uponor/GF, Technische Information Ecoflex Nahwärmeversorgung (S. 46–49): https://brandportal.uponor.com/m/76f3ff1a861092c5/original/TI-Ecoflex-PDF-Version_DACH.pdf (Abruf 2026-11-30)
- REHAU/Olaf Kruse, „Überdimensionierung vermeiden“, EURO Heat & Power, Sonderdruck 7307, 09/2015: https://www.Rehau.com/downloads/1016388/massnahmen-fuer-mehr-netzeffizienz.pdf (Abruf 2026-11-30)
- Katalog des Spiels: `/home/user/W-rmenetz-Dorf/src/core/katalog.ts`, `/home/user/W-rmenetz-Dorf/src/core/netz.ts` (gelesen)
- Nicht selbst geöffnet, nur Suchtreffer: Faktenblatt Wärmedämmung erdverlegter Fernwärmeleitungen (endk.ch, URL lieferte 404); Radius-Kelit-Produktkatalog 2023 (energiforetagen.se, Text nicht lesbar abgerufen); Rehau-Seite mit 200–300 Pa/m (ingenieur.de / Rehau-Fachartikel, nicht geöffnet)
