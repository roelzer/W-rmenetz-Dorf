# NR31 – Heizzentrale Stufe 7 und 8

Auftrag Simon 2026-12-02 (Werte von ihm bestätigt, Spielwerte, er kann ändern). Architekt-Entwurf: docs/ARCHITEKTUR.md (AE-NR31-1 … 4), Architekturtest tests/architektur/nr31-hz-stufen.test.ts, Bericht docs/pruefberichte/20261202-165950-architekt-a0c254beea622f1bc.md. Gebaut im Solo-Modus am 2026-12-02.

- KATALOG.hz: grenze 8×1, kosten_eur [..,40000,60000] (Tabellenwerte, wie alle Kosten mit KONSTANTEN.kosten_faktor multipliziert), bauzeit_s [..,800,1000], plaetze [..,8,8] (Simon 2026-12-03: keine weiteren Plätze; stattdessen Modell 6 und 7 je Wärmeerzeuger ab Heizzentrale Stufe 7/8)
- HZ_ZIELE: Stufe 7: 19 Anschlüsse, 350 kW, 30 K; Stufe 8: 24, 450 kW, 30 K
- DACH_PV.kw_je_stufe: 75 kWp auch auf Stufe 7 und 8 (Heizhaus bleibt 3×3)
- KONSTANTEN.heizzentrale_hoechststufe 8; neu neubaugebiet_ab_hz_stufe 6 (Auslöser des Neubaugebiets, damit Altstände gleich bleiben)
- Spiel.grenzeSteigtAb(t): kleinste höhere Stufe mit größerer Stückzahl-Grenze, sonst null; Meldungen „Höchstzahl“ / „ab Heizzentrale Stufe n“ / „höchste Stufe“
- Leitungsgrenze bleibt 360 Felder (test_nr27_balance_leitungen)
- Tests: tests/nr31-hz-stufe-7-8.test.ts; angepasst (Solo): nr27-bahnquerung (Höchststufe 8, Stufe 6/7 „Höchstzahl“), nr27-p5a3-ui
- Offen für den Designer: Heizhaus auf Stufe 8 im Bild (8 Sterne, Gebäudehöhe wächst mit der Stufe) – Foto 844×390 prüfen
