# Designer – Treue NR25 / NR29 / NR30 (Stand 538aa8c, geprüft auf c21cd23)

**Ampel: GELB.** Gebaut ist, was entworfen war: Bauvorschlag, Schilder, Schalter, Kennzeile und Meldung sitzen richtig. Es gibt 5 Mängel, keiner blockiert. Der wichtigste: Die Ausrufezeichen-Blasen der Häuser verdecken auf der Karte oft genau die Zahl im Leistungsschild.

## Für Simon in Kürze
- Wer eine Leitung zeichnet, sieht danach einen hellen, durchscheinenden Weg. Wo die Rohrgröße wechselt, steht ein runder Kreis mit der Größe (zum Beispiel „32“). Über den Gleisen ist der Weg gestrichelt.
- Unten links stehen drei Knöpfe übereinander: Verbrauch der Häuser (kW), Leistung je Leitung und Bauvorschlag. Daneben steht eine kurze Zeile wie „Vorschlag: 6 Häuser bis zum Strangende“.
- Das klappt am großen und am kleinen Handy, auch mit gedrehter Karte und mit „Weniger Bewegung“.
- Zu verbessern:
  - Die Zahlen auf den Leitungsschildern werden oft von den Hausblasen verdeckt.
  - Der Größenkreis verschwindet manchmal hinter einem Haus.
  - Im Tutorial erscheinen die Schilder, obwohl der Knopf zum Ausschalten dort versteckt ist.
  - Die Heizzentrale zeigt den Rohrverlust in zwei Zeilen mit gleichem Namen. Das wirkt widersprüchlich: „unter 1 kW“ neben „9 %“.

## Wie geprüft (getestet)
- Echte Spielstände, im Browser **wirklich gezeichnet** (Leitung mit dem Finger gezogen, Knöpfe angetippt). Nichts wurde nachgestellt.
- Playwright Chromium mit Gerätefaktor 2. Größen 844×390 und 667×375, Zoom 3 und 2,2, Kamera um 45° gedreht, einmal mit `reducedMotion` und „Weniger Bewegung“.
- Die Schrift Manrope hat geladen (`document.fonts.check` = true). Waagrechtes Scrollen gab es in keinem Foto. Seitenfehler: keine.
- Die Verlust-Anzeige (NR30) habe ich nur in einem Wegwerf-Dev-Server fotografiert. Dort war der Schalter per Vite-Umschreiben eingeschaltet, der Spielcode blieb unverändert (Skript `p5-fotos.cjs`).
- Fotos und Skripte (Scratchpad, nicht im Projekt): `/tmp/claude-0/-home-user-W-rmenetz-Dorf/b330a515-19bd-564d-a1f6-8ffbaea13bac/scratchpad/treue/f2/` (t-*.png, 44 Stück), `/tmp/claude-0/-home-user-W-rmenetz-Dorf/b330a515-19bd-564d-a1f6-8ffbaea13bac/scratchpad/treue/v/` (p5-*.png), Skripte `treue2.cjs`, `bau.cjs`, `hilfe.cjs`, `zieh.cjs` daneben.
- Nach der Token-Änderung (siehe unten) lief `npm test`: 189 Dateien, 3070 Tests bestanden.

## Vergleich mit DESIGN 16 (gemessen bzw. auf Foto gesehen)
| Punkt | Soll | Ist | Beleg |
|---|---|---|---|
| Bauvorschlag hell und halbtransparent, ohne Kante, Raute oder Pfeil | 16.1/16.2 | erfüllt; die Läufe sind je Größe farbig, mit hellem Saum | t-844-b-zeichnen-vorschlag, t-667-d-duenn |
| Größenmarken | Scheibe mit Zahl, ab 36 px | erfüllt („32“, „63“, „110“, „50“ lesbar), aber teils hinter Häusern oder Blasen (M3) | t-844-b, t-844-d-bahn, t-667-j |
| Gestrichelt über Gleisen | Strichellinie, Marke vor den Gleisen | erfüllt: Strichellinie über beide Gleiszeilen, Marke „63“ auf dem Feld davor (nur Standbild) | t-844-d-bahn |
| Leistungsschild „x / y kW“ mit Farbfahne | 16.3 | erfüllt: Format, Fahne in Rohrfarbe, Text waagrecht auch bei 45° | t-844-a-normal-leistung-z3, t-667-j-gedreht-beides |
| Schilder ab 44 px, nach Last sortiert, Haus-Schild weicht | 16.3 | erfüllt; bei Zoom 2,2 auf 667 noch sichtbar | t-667-a-normal-leistung-z22 |
| Schalter-Spalte | von unten kW · Leistung · Vorschlag; 48 px, Lücke 8 | gemessen: kW y 333, Leistung 277, Vorschlag 221 (844). Der Vorschlag-Knopf erscheint nur bei offener Zeichenleiste. Beim Umschalten stellt sich `aria-pressed` um, der Knopf steht 3 px tiefer und zeigt einen Schrägstrich | Messwerte im Log |
| Kennzeile | 2 Zeilen, nicht tippbar | **365 × 50 px, 2 Zeilen** bei 844 und 667 mit dem geprüften Wortlaut („… zu dünn – erst ersetzen.“). Bei 667 sind 6 px Reserve zur Grenze 371 und 18 px Luft zur Leiste. **Bestätigt**, keine Breitenänderung | t-667-d-duenn |
| Meldefläche ab x = 72, Kennzeile blendet aus | 16.6 | gemessen: Meldung mittig in 72…628 (844) bzw. 72…451 (667), Mitte 350 bzw. 261,5 genau. Kennzeile hat Deckkraft 0, solange die Meldung steht | t-*-h-meldung-* |
| Tutorial-Ausschluss | Schalter weg, kein Vorschlag | erfüllt: alle drei Schalter versteckt, der Vorschlag-Knopf ist zusätzlich gesperrt. Aber: **Schilder erscheinen** (M2) | t-844-l-tutorial-leistung-z3 |
| T-Stück / Radierer | kein Vorschlag, keine Kennzeile | erfüllt | t-*-i-tstueck, t-*-i-radierer |
| Gedrehte Kamera | Schildtext waagrecht | erfüllt | t-*-j-gedreht-beides |
| Weniger Bewegung | Meldung nur blenden, Kennzeile sofort weg | erfüllt: nach 100 ms Deckkraft 0,92 ohne Gleiten, Kennzeile sofort 0 | t-*-k-rm-meldung |
| Verlust-Zeile (NR30) | 16.7 | Etikett „Rohrverlust (vereinfacht)“ wortgleich, Hinweis aufklappbar, bei 667 höchstens 3 Zeilen. Abweichungen siehe M4/M5 | v/p5-*-offen.png |

## Mängelliste (nach Schwere, je mit Abhilfe)
**M1 – Hausblasen und Warndreieck verdecken die Schildzahl.** Schwere 3, Sicherheit 85.
- Wo: normale Karte und gedrehte Karte, beide Größen.
- Auf den Fotos: „10 / ?0 kW“ unter einer roten Blase, „32 / 270 kW“ halb verdeckt, „42 / 40 kW“ unter dem Stiel des Warndreiecks (t-844-a-normal-leistung-z3). Bei Drehung stehen „10 ⊗ kW“ und „20 ! kW“ (t-667-j).
- Folge: Die wichtigste Zahl, die Last, ist genau dort unlesbar, wo es Probleme gibt.
- Abhilfe (in DESIGN 16.3 als T1 eingetragen):
  - Berührt das Schild-Rechteck + `luecke_px` 4 eine Blase oder ein Dreieck, weicht das Schild auf das nächste Feld desselben Trassenstücks aus (von der Mitte nach außen). Ist keins frei, entfällt es.
  - Die Steuerung liefert dafür je Stück die Feldliste (additiv zu `mitte`). Die Wahl ist reine Bildlage in `render/leistung.ts`.

**M2 – Schilder im Tutorial, Schalter dort versteckt.** Schwere 2, Sicherheit 80.
- Ist die Einstellung „Leistung je Leitung“ aus einem früheren Spiel noch an, zeigt das Tutorial alle Trassenschilder. Man kann sie dort nicht ausschalten, und sie lenken vom Spotlight ab (t-844-l-tutorial-leistung-z3).
- Ursache (gelesen): `src/steuerung.ts` `leistungSchilder()` prüft `anleitung` nicht, `vorschlagSzene()` tut es.
- Abhilfe (DESIGN 16.3 T2): im Tutorial `leistung_schilder` = undefined, wie beim Vorschlag. Dazu ein Test.

**M3 – Größenmarke verschwindet hinter Häusern oder Blasen.** Schwere 2, Sicherheit 80.
- In t-844-b-zeichnen-vorschlag liegt die Marke „32“ unter einem Haus mit „!“-Blase. Die Größe des Vorschlags ist dann nur noch an der Farbe zu erkennen, das schließt Farbschwache aus.
- Abhilfe (DESIGN 16.2, Ausnahme Größenmarke): Die Band-Ebene bleibt, wie sie ist. Die Marke wandert auf die Schild-Ebene (über Gebäuden, unter Blasen). Optional weicht die Marke wie T1 aus, wenn eine Blase sie berührt.

**M4 – HZ-Blatt: zwei gleich benannte Zeilen „Rohrverlust (vereinfacht)“ mit zwei Info-Knöpfen.** Schwere 2, Sicherheit 90.
- Auf dem Foto (v/p5-844-hz-zu.png): „unter 1 kW“ und darunter „9 %“ bei „Davon genutzt 20 kW“. Wer rechnet, erwartet mit 9 % rund 1,8 kW.
- Beides stimmt, die Bezugsgrößen sind aber verschieden (gelesen in `src/core/verlust-anzeige.ts`): % = Jahresverlust geteilt durch Jahresabgabe, kW = Leistung.
- **Entscheidung (deine offene Frage): zusammenlegen.** Eine Zeile, ein Info-Knopf, rechts ein zweizeiliger Wert: oben „9 %“ (15/800, wie Haus und Leitung), darunter gedämpft „unter 1 kW“ (13/600). Steht in DESIGN 16.7 als T4.
- **Bitte an PL → Fachprüfer:** Braucht der %-Wert einen Zusatz zur Bezugsgröße (etwa „übers Jahr“), damit er neben der kW-Zahl nicht falsch wirkt? Ohne seine Freigabe bleibt der Wortlaut, wie er ist.

**M5 – Info-Knopf rutscht bei 667 unter das Etikett.** Schwere 1, Sicherheit 90.
- Das HZ-Blatt bei 667 zeigt drei Ebenen: Etikett, darunter (?) links und der Wert rechts (v/p5-667-hz-offen.png). Haus- und Leitungsblatt passen in eine Zeile.
- Abhilfe (DESIGN 16.7 T5): Die Etikett-Spalte wird eine Flex-Reihe, der Text bekommt `min-width:0` und darf umbrechen („Rohrverlust“ / „(vereinfacht)“). Der Knopf bekommt `flex:none` und steht rechts daneben, senkrecht mittig. Mit M4 („9 %“ als Hauptwert) passt die HZ-Zeile bei 667 wahrscheinlich wieder einzeilig (nicht gemessen).

## Antworten auf die offenen Punkte des PL
- **Kennzeile 365×50 bei 667 mit 6 px Reserve:** bestätigt, die Breite bleibt. Den Token `kennzeile_max` habe ich von 340 auf 380 gesetzt (365 + Reserve). Den Code berührt das nicht: Die CSS nutzt den Token mit Absicht nicht, ein Test prüft das. DESIGN 16.5 ist nachgezogen, mit gemessenem Wert und dem Hinweis, neue längere Warnungen vorher bei 667 zu messen.
- **Zwei Verlust-Zeilen im HZ-Blatt:** zusammenlegen (M4).
- **Info-Knopf bei 667:** M5.
- **110er-Lauf blass:** nicht eigens geprüft, siehe „Unsichere Beobachtungen“.
- **DESIGN 16.7 alte Etiketten:** auf „Rohrverlust (vereinfacht)“ nachgezogen, mit Verweis auf den Fachprüfer-Bericht.
- **Schilder im Tutorial:** nein (M2).
- **Reviewer K1 (Ebene des Vorschlags):** „unter eingezeichneten Leitungen“ ist richtig und auf dem Foto unauffällig. DESIGN 16.2 ist entsprechend berichtigt, der Kommentar in `szene.ts:417` sollte dazu passen.

## Video-Bewertung
- Kein Video aufgenommen. Bewegung kommt hier kaum vor: Der Vorschlag hat keine Animation (`einblenden_ms` 0). Geprüft sind Bildfolgen mit Abständen (Meldung bei 350 ms und 4,5 s, Weniger Bewegung bei 100 ms).
- Rückmeldung auf jeden Knopfdruck ist da: eine Meldung, der Knopf eingedrückt bzw. durchgestrichen, die Kennzeile weg und wieder da.
- Harte Sprünge habe ich nicht gesehen. Die Kennzeile blendet aus statt wegzuspringen.
- „Würde man es teilen?“ Den Zeichenmodus mit Vorschlag ja. Die volle Karte mit Schildern und Blasen ist zu voll, bis M1 behoben ist.

## Screenshot-Test und Strenge-Bewertung (1–10, im Zweifel niedriger)
| Bildschirm | Gesamtwirkung | Eigenständigkeit | Handwerk | Bedienbarkeit |
|---|---|---|---|---|
| Karte mit Leistungsschildern | 6 | 7 | 5 (Überdeckung M1) | 6 |
| Zeichnen mit Vorschlag + Kennzeile | 7 | 7 | 7 | 7 |
| Blätter mit Rohrverlust | 6 | 6 | 5 (M4/M5) | 6 |

Screenshot-Test im Zeichnen-Modus bestanden: Produkt, Hauptaktion und Zustand sind erkennbar. Auf der Karte mit Schildern ist die Last-Zahl nicht immer lesbar, deshalb nur teilweise bestanden.

## 3 Wow-Stellen für den Feinschliff
1. **Vorschlag nach dem Loslassen** (16.2 „kann später“): ein einmaliger heller Lauf vom Start zum Ende, 600 ms, Kurve `menue.kurve-weich`, bei Weniger Bewegung nie. Er zeigt, wohin es geht, ohne dass man lesen muss.
2. **Schilder bei Überlast:** Das Schild selbst bekommt den Saum `ueberlast_zeichen` (1,5 px), statt dass das Dreieck es verdeckt. Zusammen mit T1 werden Problemstellen auf einen Blick lesbar.
3. **Kennzeile mit Häuserzahl als Zählerwechsel:** Ändert sich die Zahl der Häuser (z. B. 6 → 8), rollt sie in 140 ms durch (gleich breite Ziffern, Weniger Bewegung = sofort). Das ist eine kleine, echte Rückmeldung auf das Zeichnen.

## Unsichere Beobachtungen (unter 80)
- **110er-/dunkle Läufe blass** (Sicherheit 60, auf t-667-j nur klein gesehen):
  - Dunkle Rohrfarben (110 #1f6b3a, 50 #1f4fa8, 90 #8a5a2b) wirken bei 45 % auf Schnee mittelgrau.
  - Vorschlag, falls es beim Spielen auffällt: Deckkraft 0,45 → 0,55 für alle. Mehr nicht, sonst ist der Vorschlag nicht mehr von geplanten Leitungen (60 % mit blauer Raute) zu unterscheiden.
  - Erst mit einem eigenen Foto 110er-Lauf bei Zoom 2,2 entscheiden.
- **HZ-Info-Knopf öffnete bei 844 einmal nicht** (Sicherheit 45). Im Skript blieb der Hinweis nach dem Antippen zu (`offen:false`), bei 667 und in den anderen Blättern ging er auf. Das kann ein Zeitproblem im Skript sein. Bitte von Hand einmal antippen.
- **Vorschlag nach einem Strich über einen Hausanschluss hinaus** (Sicherheit 40, nur im Kern-Probeskript gesehen): Bei Leitungen, die ohne Ziehen (`platzieren` je Feld) gelegt wurden, kam kein Vorschlag, weil das Startfeld nicht in `netz.tiefe` lag. Im echten Zeichnen kam er immer. Wahrscheinlich ein Artefakt meines Probeskripts.

## Geänderte Dateien
- `docs/DESIGN.md`: Kopfzeile Nachtrag 16, 16.2 Ebene + Ausnahme Marke, 16.3 T1/T2, 16.5 Breite/Deckel/Messung, 16.7 Etikett, HZ-Zeile (T4), Info-Knopf (T5), Fotoverweis.
- `design/tokens.json`: `menue.mass_px.kennzeile_max` 340 → 380.
- Dieser Bericht.

## Übergabe an den Bau (nächstes Paket)
| Teil | Datei (Vorschlag) | Zu bauen | Test |
|---|---|---|---|
| T1 Schild weicht Blase/Dreieck aus | `render/leistung.ts`, Steuerung liefert Feldliste je Stück | Ausweichen, sonst entfällt das Schild | Blase auf `mitte` → Schild auf Nachbarfeld bzw. weg |
| T2 keine Schilder im Tutorial | `src/steuerung.ts` `leistungSchilder()` | `anleitung` prüfen | Tutorial + Einstellung an → `leistung_schilder` undefined |
| T3 Marke auf Schild-Ebene | `render/vorschlag.ts`/`szene.ts` | Marke nach den Gebäuden zeichnen | Reihenfolge-Test wie nr12-ebenen |
| T4 HZ eine Verlust-Zeile | `src/ui/kontext.ts` | eine Zeile, zweizeiliger Wert, ein Info-Knopf | ein `verlust_info` im HZ-Blatt |
| T5 Info-Knopf neben Etikett | `src/ui/stil.css` (Zeilen-Etikett) | Flex-Reihe | Browser 667: Knopf-Oberkante ≈ Etikett-Oberkante |
