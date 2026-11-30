# Kritiker-Prüfung Bauplan NR25 · NR29 · NR30 (Fassung 1) – 🟡 GELB
Gelesen, nichts ausgeführt. Vom Projektleiter abgelegt (Kritiker hat kein Schreibwerkzeug).

## Befunde (Sicherheit ≥ 80)
- **B1 (90)** P4 schreibt `bauVorschlagText()` in `rohrvorschau.ts` (Plan Z. 170), die nicht in der P4-Dateiliste steht (Z. 57, 167). → Datei + Kern-Test in P4 aufnehmen oder Text nach P2.
- **B2 (85)** P1: Leitungsblatt für geplante/unverbundene Leitungen offen (kontext.ts:488/513; `leitungsLeistung` liefert dort null, Plan Z. 78; alter Rechenweg als Rückfall wäre AE-NR25-1-Verstoß). → `moeglich_kw` auch ohne Verbindung liefern oder Anzeige festlegen.
- **B3 (80, Fachregel)** Vorlauf-Doppelzählung nur verschoben: `ersparnis_je_k` (netz.ts:453 „Pumpen, Netzverluste“) bleibt voll auf Kundenkosten, Verlust bekommt T_mittel zusätzlich. → F2 Alternativen a/b/c an Simon.
- **B4 (85, Fachregel)** Plan weicht von Simons Zusage „Aufschlag auf genutzt_kw“ ab (ENTSCHEIDUNGEN 30.11.): Verlust wirkt nur in Kosten, nicht in „Quelle reicht“. → F2 fragt (a) nur Kosten / (b) zusätzlich L kW ohne Faktor in der Leistungsprüfung.
- **B5 (80)** NR29-Laufzeit 50 ms in Node ist kein Bildbudget (16,7 ms); Ausbaureserve-Sperre (spiel.ts:468–478, 502) je Feld teuer. → Grenze ~8 ms, Reserve/Belegung einmal je Berechnung vorrechnen, Handy-Messung als „Nur Simon“-Punkt.

## Weitere Punkte
Zwei Schalter statt „zusammen mit NR25“ (70) benennen; Verstärkungsfaktor (Recherche 4.3 B) als Option in F2; Auslöser „Speicherformat“ ab Freigabe auf ja; Undo-Start bei T-Stücken; Zuleitung zu dünn / W1-Bild im Vorschlag; Wortlaut `bauVorschlagText` vor dem Bau durch Fachprüfer; Test `test_nr25_aus_heutiges_bild` präzisieren; Schalter-Gruppe HUD vs. Einstellungen; Leitungsblatt-Prozent bei geplanten Leitungen; Umbruch auf 667×375; `werteReparieren` und `mit_verlust`; Überdimensionierung „sichtbar teurer“ ca. +10 % (60).

## Rückfragen je Paket
P1 geplante Leitungen im Blatt; trassenStuecke bei Quellen/Großabnehmern. P2 Reserve-Sperre in feldFrei; max_luecke bei billigstem Haus; Zuleitung zu dünn; Start bei T-Stücken. P3 „teuerste laufende Innenquelle“ (istAktiv?); Kommentar netz.ts:453; werteReparieren. P4 Aufrufzeitpunkt/Koordinate; Wortlaut Text; Schlüsseltest; Schalter-Ort. P5 welches Stück; Umbruch.
