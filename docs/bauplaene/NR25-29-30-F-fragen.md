# Fragen an Simon zu NR30 (Verluste) und NR25/NR29 (Schalter) – Stand 2026-11-30

Vom Architekten vorbereitet, nach der Kritiker-Prüfung (Befunde B3, B4). Das sind **Fachregeln** – der Architekt entscheidet sie nicht. Bis du antwortest, bleibt die Verlustrechnung im Spiel ausgeschaltet (`VERLUST_FREIGEGEBEN = false`, Spieler merkt nichts). Gebaut werden kann trotzdem schon.

Kurz zur Erinnerung, was schon steht (deine Zusage vom 30.11.): Verlust nur für neu gebaute Leitungen, Altstände unverändert, Verlust kostet über die laufenden Quellen, Anzeige „Verlust in %“ je Haus und Trasse. Formel nach ENERPIPE: Verlust je Meter = U-Wert × (mittlere Wassertemperatur − 10 °C Erdreich), mittlere Temperatur = Vorlauf − Spreizung/2.

F1 (Dämmklasse) steht unverändert im Bauplan Abschnitt 2 und ist weiter offen.

---

## F2a – Vorlauftemperatur: wird der Verlust doppelt belohnt?

**Worum es geht.** Das Spiel hat heute schon eine Regel: Je Grad weniger Vorlauf sinken **alle** Betriebskosten um 1,2 % (`VORLAUF.ersparnis_je_k`, begründet mit „Pumpen, Netzverluste“). Die neue Verlustrechnung hängt aber selbst an der Temperatur: Weniger Vorlauf → kältere Leitung → weniger Verlust. Senkt der Spieler den Vorlauf, wirkt der Netzverlust also zweimal: einmal in den 1,2 %, einmal in der neuen Formel.

Zum Vergleich der Größenordnung (Recherche 4.3, Punkt 1): physikalisch senkt 1 K weniger Vorlauf den Rohrverlust um etwa 0,9 % – aber nur den Verlust, nicht die ganze Erzeugung. Die 1,2 % auf alles sind also schon heute eine großzügige Spielvereinfachung.

| | Was passiert | Vorteil | Nachteil |
|---|---|---|---|
| **(a)** So lassen wie geplant | 1,2 % je Grad bleiben auf den Kundenkosten, der Verlust bekommt die Temperatur zusätzlich über die Formel | einfach, Altstände bitgleich | Netzverlust zählt beim Vorlauf doppelt (bei neuen Leitungen); der Kommentar „Netzverluste“ an den 1,2 % stimmt dann nicht mehr ganz |
| **(b)** 1,2 % kleiner machen bzw. Begründung auf „Pumpen und Erzeugung“ beschränken, Netzverlust nur noch über die Formel | fachlich sauber getrennt | **ändert Altstände**: Wer heute mit niedrigem Vorlauf spielt, zahlt nach dem Update mehr. Widerspricht „Altstände unverändert“, außer man schaltet es nur für Spiele mit Verlust-Leitungen um (dann zwei Regeln nebeneinander) |
| **(c)** Verlust mit **fester** mittlerer Temperatur rechnen (aus dem Startvorlauf 75 °C), die Vorlauf-Wirkung bleibt allein bei den 1,2 % | keine Doppelzählung, Altstände bitgleich, eine einzige Vorlauf-Regel | Verlust im Spiel hängt nicht vom eingestellten Vorlauf ab – das ist eine Vereinfachung; das Spiel darf dann nirgends sagen, „Vorlauf beeinflusst den Rohrverlust nicht“ |

**Empfehlung des Architekten (nur als Hinweis, du entscheidest):** (c) – am wenigsten Regeln, nichts doppelt, nichts an Altständen. Wenn dir wichtig ist, dass der Spieler den Temperatureinfluss auf den Verlust direkt sieht: (a).

**Deine Antwort:** a / b / c

---

## F2b – Zählt der Verlust auch bei „Reicht die Quelle?“

**Worum es geht.** Deine Zusage war „Aufschlag auf genutzt_kw“. Der Bauplan hat das eingeschränkt: Der Verlust kostet nur Geld, er nimmt aber keinem Kunden Wärme weg. Grund: Zwei verschiedene Dinge stecken in einer Zahl.

- **Für die Kosten** (Energie übers Jahr) zählt jedes Kilowatt Verlust etwa 5,8-mal so viel wie ein Kilowatt Kundenlast. Der Verlust läuft 8.760 Stunden im Jahr, ein Haus braucht seine Höchstlast rechnerisch nur 1.500 Stunden (Faktor 8.760 ÷ 1.500 = 5,84; Probe in Recherche 4.3: 364 € je Jahr echt = 364 € je Spieljahr).
- **Für „Reicht die Quelle?“** (Leistung im kältesten Moment) zählt der Verlust nur mit seinen echten Kilowatt, **ohne** den Faktor 5,84. Würde man den Faktor auch hier nehmen, würden Kunden viel zu früh kalt.

| | Was passiert | Vorteil | Nachteil |
|---|---|---|---|
| **(a)** Verlust **nur in den Kosten** (so geplant) | Kunden werden nie wegen Rohrverlust kalt; „genutzt“ im HUD bleibt der Wärmeverkauf | einfach, Ausbauziele und HUD unverändert | die Quelle muss im Spiel die Verlustleistung nicht zusätzlich schaffen – fachlich ungenau bei knapper Quelle |
| **(b)** Zusätzlich: Die Quellen müssen Kundenlast **plus Verlust in echten kW (ohne Faktor)** schaffen; reicht es nicht, wird zuerst der letzte Kunde kalt | entspricht deiner Zusage und der Wirklichkeit: verlorene Wärme muss im kältesten Moment mit erzeugt werden | bei knapper Quelle wird ein Kunde etwas früher kalt als heute (nur in Netzen mit neuen Leitungen); eine Regel mehr. „Genutzt“ im HUD und das Ausbauziel bleiben trotzdem der reine Wärmeverkauf |

Größenordnung: 1.000 m Trasse aus 125er-Rohr verlieren rund 22 kW (Recherche 4.3), aus 40er rund 9 kW – bei einer Heizzentrale mit einigen hundert kW also wenige Prozent.

**Empfehlung des Architekten (nur Hinweis):** (b) – es ist das, was du zugesagt hast, und ohne den Faktor bleibt die Wirkung klein und richtig.

**Deine Antwort:** a / b

---

## F2c – Soll der Verlust im Spiel verstärkt werden?

**Worum es geht.** Mit echten Zahlen ist der Verlust im Spiel eher klein: Ein Feld 125er statt 40er kostet etwa 36 € Verlust je Spieljahr, aber rund 3.800 € mehr beim Bau (Recherche 4.3). Wie in echt ist also der Baupreis der Hauptgrund, nicht zu groß zu bauen; der Verlust fällt vor allem im „Verlust in %“ auf.

| | Was passiert | Vorteil | Nachteil |
|---|---|---|---|
| **(a)** Echte Werte, kein Faktor (so geplant) | Verlust wie ENERPIPE | durch Quelle gedeckt, nichts zu erklären | der Spieler spürt den Verlust in den Kosten kaum |
| **(b)** Spielfaktor (z. B. × 2) auf den Verlust, im Spiel als „vereinfacht/verstärkt“ gekennzeichnet (Recherche 4.3, Vorschlag B) | Überdimensionierung wird spürbarer | reine Spielbalance, **nicht** durch eine Quelle gedeckt; die angezeigten Prozente wären dann keine echten Werte mehr und müssten so beschriftet sein |

**Empfehlung des Architekten (nur Hinweis):** (a). Ein Faktor lässt sich später als eine Zahl nachrüsten, ohne dass Spielstände betroffen sind.

**Deine Antwort:** a / b (wenn b: welcher Faktor?)

---

## F3 – Hinweis zu den Schaltern (NR25/NR29) – bitte nur kurz bestätigen

Du hast gesagt: Bauvorschlag „schaltbar, zusammen mit der Leistungsanzeige“. Der Bauplan sieht **zwei getrennte Schalter** vor, weil die beiden verschiedene Grundeinstellungen brauchen:

- **Bauvorschlag:** am Anfang **an** (du: „soll gezeigt werden“), im Tutorial gesperrt.
- **Leistung je Trasse:** am Anfang **aus** (Abnahme NR25: ausgeschaltet sieht das Spiel aus wie heute).

Mit einem gemeinsamen Schalter müsste man eins von beiden aufgeben. Beide Schalter stehen nebeneinander in derselben Gruppe neben dem kW-Schalter.

**Deine Antwort:** passt (zwei Schalter) / lieber ein gemeinsamer Schalter (dann: am Anfang an oder aus?)

---

## Nach deiner Antwort
Der Projektleiter trägt deine Antworten in `docs/ENTSCHEIDUNGEN.md` ein. Erst danach – und nach dem Fachprüfer – kommt die Freigabezeile „NR30-Verluste … Simon“ in `.claude/freigaben.md`, und die Verlustrechnung wird eingeschaltet. Je nach Antwort ändern sich nur Teile von Paket P3 (F2a c: eine Zeile; F2b b: die Prüfung „Quelle reicht“ in `netz.ts` plus zwei Tests; F2c b: ein Faktor).
