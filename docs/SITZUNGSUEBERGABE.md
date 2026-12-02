# Sitzungsübergabe

**Übergeben am:** 2026-12-02 · **Auftrag:** NR25 (Leistungsanzeige je Trasse), NR29 (Bauvorschlag-Leitung bis zum Strangende), NR30 (Verluste je Rohrgröße, Enerpipe) · **Dev-Team-Version:** 3.33 (Grundgesetz neu: Entwurf vor Bau/Tempo – gilt für Neues; hier läuft Software mit Geld/Fachwerten: volle Besetzung)
**Durchlauf:** an

## Wo wir stehen
- **Phase:** Bau/Review je Paket · **Arbeitsbranch:** claude/hopeful-cori-3pa92y · **Letzter Commit:** af6bd14 (gepusht) · Letzter grüner Stand: Merge P4a (Schranke OK)
- Bauplan: docs/bauplaene/NR25-29-30.md (Fassung 3 + Nachträge N1–N9), Fragen docs/bauplaene/NR25-29-30-F-fragen.md, Wortlaute docs/pruefberichte/20261130-fachpruefer-texte-nr25-29-30.md (verbindlich), Design docs/DESIGN.md §16.

## Nächster Schritt
Auf die zwei Entwickler warten (P4b, P5), je Hand-back Reviewer Modus paket (Worktree/Branch aus Bericht, Diff Basis af6bd14), Fix-Runde, Merge --no-ff, Schranke `pruefe-tests.sh --basis af6bd14 --rolle merge`, Worktrees entfernen; danach Designer-Treue-Prüfung (DESIGN 16.9), Produktprüfer, Simon-Fragen.

## Pakete
| Nr. | Stand | Branch | Was fehlt |
|---|---|---|---|
| P1 Leistung/Trassenstücke | gemergt | – | – |
| P2 Bauvorschlag-Kern | gemergt (inkl. Fix-Runde W1, Leitungsgrenze kürzt) | – | – |
| P3 Verlust-Kern (VERLUST_FREIGEGEBEN=false) | gemergt | – | Freigabe nur durch Simon |
| P4a Schalter, Kennzeile-Text, Meldefläche | gemergt | – | Kennzeile erscheint erst mit P4b |
| P4b Karte (render/vorschlag.ts, leistung.ts, szene, steuerung) | Entwickler a417d97ae82941100 läuft | Worktree isoliert | Review |
| P5 Verlust-Anzeige (hinter Schalter) | Entwickler a8a326934ba7d64bc läuft | Worktree isoliert | Review |

## Nur in dieser Sitzung entschieden
- Simon F2a (a: Verlust mit eingestellter Mitteltemperatur, Rest-Doppelzählung bewusst), F2b (b: Verlust in echten kW bei „Quelle reicht“), F2c (a: echte Werte), F3 (zwei Schalter) – in ENTSCHEIDUNGEN.md. Geburtstagstafel zurückgestellt (nichts gebaut).
- Projektleiter: Vorschlag wird bei Leitungsgrenze gekürzt; Einstellungen optional; Schalter-Symbole in symbole.ts; Gruppe im Tutorial ausgeblendet+gesperrt; Kennzeile ohne 340-Deckel (Designer bestätigt in Treue-Prüfung).

## Offen für Simon
S1 (Zuleitung zu dünn: Warntext reicht oder Vorschlag nie dicker als Zuleitung?), NR30-F1 Dämmklasse, S3 Wissenssatz Verlust, Freigabezeile „NR30-Verluste“ erst nach F1, Fachtexte NR27, Spielwerte, Handy-Messung NR29, Dev-Team-Hinweis: Browser-Abnahme schon vorher rot (14), T-Stück abgeschnitten ab Stufe 4, vite.config-Warnung (alles in docs/OFFENE_FRAGEN.md).

## Fallstricke
- Entwickler laufen oft in „Kontext voll“: Pakete klein, früh committen; frischer Entwickler für Selbstprüfung: `git checkout -B <name> <Commit>` im eigenen Worktree (fremde Worktrees gehen nicht).
- tests/nr30-altstand.test.ts + tests/referenz/nr30/ nie ändern. tests/zz-probe… nicht einchecken. Stop-Hook verlangt Committen von AGENTEN_LOG/TESTNACHWEIS/pruefberichte – mit expliziten Pfaden.
- Alte Worktrees agent-a586dd9a520a8faa3, agent-a9c0155f74d34eb99 stammen aus früheren Sitzungen (nicht anfassen ohne Prüfung).

## Erst lesen
docs/STATUS.md, docs/ENTSCHEIDUNGEN.md, docs/OFFENE_FRAGEN.md, docs/bauplaene/NR25-29-30.md
