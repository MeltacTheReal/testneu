# Implementation Specification

## 1. Dokumenteninfo
- Produktname: Minesweeper Web-App
- Version: 1.1
- Status: Approved
- Datum: 2026-07-24
- Autor: GitHub Copilot

## 2. Produktueberblick
Eine browserbasierte Minesweeper Web-App wird als Single-Page-Anwendung mit reinem HTML, CSS und JavaScript umgesetzt. Die Anwendung soll ohne Framework, Build-Tool oder Backend lokal im Browser lauffaehig sein und klassische Minesweeper-Mechanik mit moderner, mobiltauglicher Benutzeroberflaeche verbinden.

## 3. Problem & Nutzen
- Problem: Vorhandene Minesweeper-Implementierungen sind haeufig entweder technisch schwergewichtiger als noetig, mobil unzureichend bedienbar oder nicht konsequent auf direktes lokales Starten ausgelegt.
- Nutzen: Die Anwendung bietet eine sofort nutzbare, leichtgewichtige und vertraute Minesweeper-Erfahrung mit sauberer Touch-Bedienung, lokal gespeicherten Bestzeiten und Wiederherstellung laufender Spiele.

## 4. Ziele (Goals)
1. Klassische Minesweeper-Regeln korrekt und konsistent implementieren.
2. Desktop- und Mobile-Bedienung in einer gemeinsamen Web-App unterstuetzen.
3. Drei feste Schwierigkeitsstufen mit stabiler Spielmechanik anbieten.
4. Bestzeiten und laufende Spiele lokal im Browser speichern.
5. Eine direkt startbare Codebasis mit drei klar getrennten Dateien bereitstellen.

## 5. Nicht-Ziele (Non-Goals)
1. Kein Backend, keine Benutzerkonten und keine Cloud-Synchronisierung.
2. Keine Mehrspieler- oder Online-Features.
3. Keine Tastatursteuerung im ersten Release.
4. Keine benutzerdefinierten Brettgroessen im ersten Release.
5. Keine Soundeffekte, Achievements oder Replay-Funktionen im ersten Release.

## 6. Zielgruppe
- Casual-Spieler, die Minesweeper ohne Installation direkt im Browser spielen wollen.
- Desktop-Nutzer mit Maus.
- Mobile-Nutzer mit Touch-Bedienung.

## 7. Scope
### 7.1 In Scope
1. Single-Page-Struktur mit [index.html](index.html), [styles.css](styles.css) und [script.js](script.js).
2. Drei Schwierigkeitsstufen:
   - Beginner: 9 Reihen x 9 Spalten, 10 Minen
   - Intermediate: 16 Reihen x 16 Spalten, 40 Minen
   - Expert: 16 Reihen x 30 Spalten, 99 Minen
3. Klassische Interaktionen:
   - Linksklick oder Tap deckt ein Feld auf.
   - Rechtsklick toggelt Flagge auf Desktop.
   - Long-Press toggelt Flagge auf Mobile.
   - Doppelklick oder Zahlenklick auf aufgedecktem Zahlenfeld fuehrt Chord-Logik aus (Desktop).
   - Double-Tap auf aufgedecktem Zahlenfeld fuehrt Chord-Logik aus (Mobile).
4. Erster Klick ist sicher und darf nie auf eine Mine fuehren.
5. Rekursives Oeffnen zusammenhaengender leerer Bereiche.
6. HUD mit Timer, verbleibenden Minen/Flaggen, Schwierigkeit und Neustart.
7. Gewinn- und Verlustlogik mit klarer visueller Rueckmeldung.
8. Speicherung von Bestzeiten pro Schwierigkeitsstufe in LocalStorage.
9. Speicherung und automatische Wiederherstellung eines laufenden Spiels in LocalStorage.
10. Responsives Layout mit automatischer Verkleinerung des Spielfelds auf kleinen Displays.
11. Moderne, minimalistische UI mit dezenten Animationen.
12. Robuste Fehlerbehandlung fuer LocalStorage-Lese-/Schreibfehler und ungültige gespeicherte Daten.

### 7.2 Out of Scope
1. Benutzerdefinierte Spielmodi oder Feldgroessen.
2. Export/Import von Spielstaenden oder Bestzeiten.
3. Synchronisation zwischen Browsern oder Geraeten.
4. Wiederherstellung abgeschlossener Spiele nach Reload.
5. Erweiterte Accessibility-Funktionen jenseits solider Maus- und Touch-Nutzung.

## 8. Funktionale Anforderungen
- FR-001: Die App muss ein neues Spiel fuer jede der drei definierten Schwierigkeitsstufen starten koennen.
- FR-002: Minen duerfen erst nach dem ersten gueltigen Aufdeck-Klick verteilt werden.
- FR-003: Das beim ersten Klick gewaehlte Feld darf keine Mine enthalten.
- FR-004: Es ist bewusst nicht erforderlich, dass das erste Feld zwingend ein leeres 0er-Feld ist; diese Abweichung vom klassischen Windows-Verhalten ist Produktentscheidung.
- FR-005: Aufdecken eines 0er-Felds muss alle zusammenhaengenden leeren Felder und deren Randzahlen aufdecken.
- FR-006: Rechtsklick auf Desktop und Long-Press auf Mobile muessen den Flaggenstatus eines verdeckten Felds toggeln.
- FR-007: Ein bereits aufgedecktes Zahlenfeld muss per Doppelklick oder Zahlenklick (Desktop) sowie per Double-Tap (Mobile) die Nachbarfelder aufdecken, wenn die Anzahl benachbarter Flaggen exakt der Zahl entspricht.
- FR-008: Ein falsch ausgefuehrter Chord-Zug, bei dem eine unmarkierte Mine in den betroffenen Nachbarfeldern liegt, muss eine Niederlage ausloesen.
- FR-009: Bei Verlust muessen alle Minen sichtbar werden, der Ausloeser klar markiert sein und falsch gesetzte Flaggen explizit als falsch erkennbar sein.
- FR-010: Gewinn tritt genau dann ein, wenn alle Nicht-Minen-Felder aufgedeckt sind, unabhaengig davon, ob alle Minen markiert wurden.
- FR-011: Der Timer startet mit dem ersten gueltigen Aufdeck-Zug und stoppt bei Gewinn oder Verlust.
- FR-012: Nur aktiv gespielte Zeit zaehlt; Offline-Zeit zwischen Schliessen und Wiederherstellen darf nicht addiert werden.
- FR-013: Der Minenzaehler zeigt verbleibende Minen als `gesamtMinen - gesetzteFlaggen` an.
- FR-014: Ein laufendes Spiel muss automatisch gespeichert werden, sobald sich relevanter Zustand aendert.
- FR-015: Beim Laden der App muss ein gespeichertes laufendes Spiel automatisch wiederhergestellt werden.
- FR-016: Ein gewonnenes oder verlorenes Spiel darf nicht als laufendes Spiel fuer spaetere automatische Wiederherstellung erhalten bleiben.
- FR-017: Ein Neustart muss bei vorhandenem laufenden Spiel eine kurze Bestaetigung vor dem Verwerfen verlangen.
- FR-018: Ein Schwierigkeitswechsel muss bei vorhandenem laufenden Spiel ebenfalls eine kurze Bestaetigung vor dem Verwerfen verlangen.
- FR-019: Nach einem gewonnenen Spiel muss die Bestzeit der betreffenden Schwierigkeitsstufe aktualisiert werden, falls die neue Zeit besser ist.
- FR-020: Bestzeiten muessen nur lokal im aktuellen Browser/Geraet gespeichert werden.
- FR-021: Long-Press auf Mobile muss vor dem Ausloesen visuelles Feedback geben.
- FR-022: Simultane Linksklick+Rechtsklick-Interaktion (klassisches Press-Both-Chord) wird in v1.0 nicht unterstuetzt; Chord wird ausschliesslich ueber Doppelklick/Zahlenklick (Desktop) und Double-Tap (Mobile) ausgeloest.
- FR-023: Die Long-Press-Dauer fuer Flaggen auf Mobile betraegt 450 ms (Toleranzbereich 400-500 ms), inklusive sichtbarem Vorab-Feedback.
- FR-024: Bei LocalStorage-Fehlern (z. B. Quota Exceeded, Parse-Fehler, ungueltiges Schema) faellt die App auf sichere Defaults zurueck und bleibt spielbar.

## 9. Nicht-funktionale Anforderungen
- NFR-001: Die Anwendung muss ohne Build-Prozess lokal im Browser lauffaehig sein.
- NFR-002: Die Kerninteraktionen Aufdecken, Flaggen und Chord muessen subjektiv unmittelbar reagieren.
- NFR-003: Das Layout muss ab ca. 360 px Breite funktional bleiben.
- NFR-004: Das Expertenfeld soll auf kleinen Displays automatisch verkleinert werden, statt horizontal zu scrollen.
- NFR-005: Zellen muessen auch in verkleinerter Darstellung visuell klar unterscheidbar und bedienbar bleiben.
- NFR-006: Persistente Daten duerfen ausschliesslich lokal im Browser gespeichert werden.
- NFR-007: Die Loesung soll mit wartbarem, modular gegliedertem Vanilla-JavaScript umgesetzt werden.
- NFR-008: Accessibility ist in v1.0 bewusst auf Maus/Touch-Bedienbarkeit beschraenkt; vollstaendige Tastatursteuerung und Screenreader-Optimierung sind nicht Bestandteil dieses Releases.

## 10. UX/UI Anforderungen
UX-001: Das Interface soll modern-minimalistisch sein und keine Retro-Optik nachahmen muessen.
UX-002: Headerbereich soll Schwierigkeit, Timer, Minenzaehler, Bestzeit und Neustart sichtbar enthalten.
UX-003: Das Spielfeld soll klar im Fokus stehen und visuell vom umgebenden Layout abgegrenzt sein.
UX-004: Verschiedene Zellzustaende muessen klar unterscheidbar sein: verborgen, aufgedeckt, flaggt, mine, explodiert, falsch markiert.
UX-005: Die Zahlenfarben fuer 1 bis 8 sollen kontrastreich und untereinander gut unterscheidbar sein.
UX-006: Long-Press auf Touch-Geraeten soll vor Ausloesung eine kurze visuelle Rueckmeldung zeigen.
UX-007: Animationen sollen sparsam eingesetzt werden, etwa fuer Reveal, Statuswechsel oder Feedback, ohne den Spielfluss zu bremsen.
UX-008: Auf kleinen Displays soll das Brett automatisch skaliert werden, ohne dass wichtige HUD-Elemente verdeckt oder unlesbar werden.

## 11. Invarianten
INV-001: Jedes Feld ist zu jedem Zeitpunkt in genau einem Sichtbarkeitszustand: verborgen oder aufgedeckt.
INV-002: Ein aufgedecktes Feld darf nicht erneut verborgen oder geflaggt werden.
INV-003: Eine Flagge darf nur auf einem nicht aufgedeckten Feld gesetzt werden.
INV-004: Die Anzahl platzierter Minen entspricht immer exakt dem fuer die Schwierigkeit definierten Wert.
INV-005: Nach der initialen Minengenerierung bleibt das Minenlayout fuer das laufende Spiel unveraendert.
INV-006: Das erste aufgedeckte Feld ist niemals eine Mine.
INV-007: Gewinn und Verlust sind terminale Zustaende; nach Eintritt duerfen keine weiteren Spielzuege den Brettzustand veraendern.
INV-008: Ein gespeicherter laufender Zustand darf nur dann wiederhergestellt werden, wenn er den Status `running` oder `idle-vor-erster-klick` repraesentiert.

## 12. Datenmodell (Persistenz)
### 12.1 LocalStorage Keys
- `minesweeper.bestTimes`
- `minesweeper.currentGame`
- `minesweeper.lastDifficulty`

### 12.2 Bestzeiten
```json
{
   "beginner": null,
   "intermediate": null,
   "expert": null
}
```
Festlegung: `null` repraesentiert "keine Bestzeit gesetzt". `0` wird nicht als leerer Standardwert verwendet.

### 12.3 Laufendes Spiel
```json
{
  "difficulty": "beginner",
  "rows": 9,
  "cols": 9,
  "mines": 10,
  "elapsedSeconds": 12,
  "status": "idle|running",
  "firstMoveMade": false,
  "board": [
    [{"mine": false, "adjacent": 1, "revealed": false, "flagged": false}]
  ],
  "lastUpdatedAt": "2026-07-23T12:00:00.000Z"
}
```

### 12.4 Persistenzregeln
PR-001: Bestzeiten werden nur nach gewonnenem Spiel aktualisiert.
PR-002: Der laufende Spielstand wird bei jedem relevanten Zustandwechsel gespeichert.
PR-003: Bei Gewinn oder Verlust wird `minesweeper.currentGame` geloescht.
PR-004: Die zuletzt gewaehlte Schwierigkeit kann separat gespeichert werden, auch wenn kein laufendes Spiel existiert.
PR-005: Offline-Zeit wird fuer den Timer ignoriert; `lastUpdatedAt` dient nur technischen Zwecken und nicht zur Zeitfortschreibung.

### 12.5 Timer- und Wiederherstellungsalgorithmus
1. Im laufenden Spiel wird `elapsedSeconds` als einzig verbindlicher Zeitwert gespeichert.
2. Der Timer-Inkrementprozess erhoeht `elapsedSeconds` nur waehrend aktivem Spiel in Echtzeit (z. B. 1x pro Sekunde).
3. Beim Persistieren wird `elapsedSeconds` unveraendert gespeichert; `lastUpdatedAt` wird nur als Metadatum aktualisiert.
4. Beim Reload wird `elapsedSeconds` exakt aus dem gespeicherten Stand uebernommen.
5. Es erfolgt keine Nachberechnung mit `now - lastUpdatedAt`.
6. Nach Wiederherstellung startet der Timer ab dem gespeicherten `elapsedSeconds` weiter, solange der Status `running` ist.

### 12.6 Fehlerbehandlung Persistenz
1. Alle LocalStorage-Lese- und Schreibvorgaenge erfolgen in `try/catch`.
2. Bei JSON-Parse-Fehlern oder ungueltigem Schema wird der betroffene Eintrag verworfen und auf Default gesetzt.
3. Bei Schreibfehlern (z. B. Quota Exceeded) bleibt das aktuelle In-Memory-Spiel lauffaehig; die App zeigt optional einen nicht-blockierenden Hinweis.
4. Schema-Migrationen werden defensiv behandelt: unbekannte Felder werden ignoriert, fehlende Pflichtfelder mit Defaultwerten initialisiert.

## 13. Architektur und Tech-Stack
### 13.1 Tech-Stack
- HTML5 fuer Struktur
- CSS3 fuer Layout, Responsivitaet und Animationen
- Vanilla JavaScript fuer State, Spiellogik, Rendering und Persistenz
- LocalStorage fuer lokale Datenspeicherung

### 13.2 Dateistruktur
- [index.html](index.html): App-Shell, HUD, Spielfeld-Container, Templates falls benoetigt
- [styles.css](styles.css): Theme, Layout, Zell-Styles, Responsive-Regeln, Touch-Feedback
- [script.js](script.js): Spielzustand, Logik, DOM-Rendering, Event-Handling, Persistenz

### 13.3 Empfohlene logische Modultrennung innerhalb von script.js
1. Konfiguration:
   - Schwierigkeitsdefinitionen
   - Konstanten fuer Storage Keys und Long-Press-Dauer (450 ms)
2. State:
   - Aktuelle Schwierigkeit
   - Brettzustand
   - Timerstatus
   - Persistenzstatus
3. Board-Logik:
   - Brett erzeugen
   - Minen nach erstem Klick platzieren
   - Nachbarzahlen berechnen
   - Flood-Fill
   - Gewinnpruefung
4. UI-Rendering:
   - HUD rendern
   - Brett rendern oder inkrementell aktualisieren
   - Endstatus und Feedback anzeigen
5. Interaktion:
   - Maus-Events
   - Contextmenu-Unterdrueckung fuer Spielfeld
   - Touch/Long-Press-Handling
   - Doppelklick- bzw. Chord-Logik
6. Persistenz:
   - Save/Load/Clear fuer Bestzeiten und aktuelles Spiel

## 14. Erfolgsmessung (KPIs)
1. Ein Nutzer kann ein Spiel ohne Anleitung in unter 30 Sekunden starten.
2. Ein laufendes Spiel wird nach Browser-Reload ohne manuellen Dialog wiederhergestellt.
3. Bestzeiten bleiben nach Reload erhalten.
4. Kernspielregeln verhalten sich in definierten Testfaellen fehlerfrei.
5. Mobile-Nutzer koennen Felder verlaesslich aufdecken und flaggen.

## 15. Akzeptanzkriterien
1. Der erste Aufdeck-Klick endet nie auf einer Mine.
2. Beginner-, Intermediate- und Expert-Modus verwenden exakt 9 Reihen x 9 Spalten/10, 16 Reihen x 16 Spalten/40 und 16 Reihen x 30 Spalten/99.
3. Leere Bereiche werden rekursiv korrekt geoeffnet.
4. Rechtsklick toggelt Flaggen auf Desktop korrekt.
5. Long-Press toggelt Flaggen auf Mobile korrekt und zeigt vorher visuelles Feedback.
6. Doppelklick oder Zahlenklick deckt Nachbarfelder nur bei passender Flaggenanzahl auf.
7. Falsch gesetzte Flaggen werden nach Niederlage sichtbar als falsch markiert.
8. Timer startet beim ersten Aufdecken und zaehlt nach Wiederherstellung ohne Offline-Zeit weiter.
9. Ein laufendes Spiel wird automatisch gespeichert und nach Reload automatisch wiederhergestellt.
10. Gewinn- oder Verlustspiele werden nicht als laufende Spiele wiederhergestellt.
11. Neustart und Schwierigkeitswechsel fragen bestaetigend nach, wenn dadurch ein laufendes Spiel verworfen wird.
12. Expertenmodus bleibt auch auf kleinem Bildschirm spielbar, ohne horizontales Scrollen zu erzwingen.
13. Nach Spielende (Gewinn/Verlust) sind keine statusveraendernden Zuege mehr moeglich.
14. Chord ist auf Desktop per Doppelklick/Zahlenklick und auf Mobile per Double-Tap verfuegbar.
15. Bei korrupten oder nicht lesbaren Persistenzdaten startet die App mit sicheren Defaults statt mit Fehlerabbruch.

## 16. Teststrategie und Testfaelle
### 16.1 Teststrategie
1. Spiellogik soll isoliert in klaren Funktionen implementiert werden, sodass sie manuell oder spaeter automatisiert pruefbar ist.
2. Kernregeln werden durch gezielte manuelle Szenarien validiert.
3. Persistenz und Touch-Interaktionen werden in Browsern praktisch getestet.

### 16.2 Minimale Testfaelle
1. Erster Klick auf neues Spiel erzeugt nie Mine am Startfeld.
2. Mine count pro Schwierigkeit stimmt exakt.
3. Aufdecken eines 0er-Felds oeffnet zusammenhaengende Leerräume und Randzahlen.
4. Flaggen koennen nur auf verdeckte Felder gesetzt werden.
5. Doppelklick mit korrekter Flaggenzahl oeffnet erlaubte Nachbarfelder.
6. Doppelklick mit falsch gesetzten Flaggen kann korrekt in Niederlage enden.
7. Niederlage zeigt Explosionsfeld, alle Minen und falsche Flaggen.
8. Gewinn wird erkannt, wenn alle sicheren Felder offen sind.
9. Reload waehrend laufendem Spiel stellt Brett, Zeit, Flaggen und Schwierigkeit wieder her.
10. Reload nach Gewinn oder Verlust startet kein abgeschlossenes Spiel erneut.
11. Neustartabfrage erscheint nur dann, wenn tatsaechlich ein laufendes Spiel existiert.
12. Schwierigkeitswechselabfrage erscheint nur dann, wenn tatsaechlich ein laufendes Spiel existiert.
13. Bestzeit wird nur verbessert, nie verschlechtert.
14. Expertenbrett bleibt auf kleinem Display ohne Horizontal-Scroll bedienbar.
15. Long-Press setzt auf Touch-Geraeten zuverlaessig Flaggen, ohne versehentlich aufzudecken.
16. Nach Eintritt von Gewinn oder Verlust veraendert weiterer Input den Brettzustand nicht mehr.
17. Double-Tap auf aufgedecktem Zahlenfeld fuehrt auf Mobile Chord gemaess Flaggenregel aus.
18. Long-Press wird bei 450 ms ausgeloest und zeigt vor Ausloesung visuelles Feedback.
19. Bei absichtlich korruptem Inhalt in `minesweeper.currentGame` startet die App ohne Crash mit neuem Spielzustand.
20. Bei erzwungenem LocalStorage-Schreibfehler bleibt die Session spielbar und zeigt keinen blockierenden Fehler.

## 17. Risiken & Gegenmassnahmen
1. Risiko: Long-Press kollidiert mit nativen Browser-Gesten oder Kontextmenues.
   - Gegenmassnahme: Kontextmenues im Brettbereich unterdruecken, Touch-Timing sauber steuern, auf realen Mobilgeraeten testen.
2. Risiko: Fehler in Flood-Fill- oder Chord-Logik fuehren zu inkorrekten Aufdeckungen.
   - Gegenmassnahme: Logikfunktionen klar separieren und mit gezielten Testfaellen absichern.
3. Risiko: Persistenz speichert inkonsistente Zustaende.
   - Gegenmassnahme: Nur serialisierbaren, normalisierten Zustand speichern und Endspiele aktiv loeschen.
4. Risiko: Expertenlayout wird auf kleinen Screens zu klein.
   - Gegenmassnahme: Zellgroessen adaptiv skalieren, Mindestabstaende definieren und Lesbarkeit priorisieren.

## 18. Definition of Done
1. Die drei Projektdateien existieren und bilden zusammen eine lauffaehige Web-App.
2. Alle funktionalen Anforderungen sind implementiert.
3. Alle Akzeptanzkriterien sind manuell nachvollziehbar erfuellt.
4. Persistenz fuer Bestzeiten und laufendes Spiel funktioniert stabil.
5. Die App ist auf Desktop und Mobile grundlegend nutzbar.
6. Bekannte kritische Logikfehler in Kernmechaniken sind nicht offen.

## 19. Release-Kriterien
1. Smoke-Test fuer alle drei Schwierigkeitsstufen erfolgreich.
2. Erster Klick ist in allen Stufen sicher.
3. Persistenz verhaelt sich ueber Reloads konsistent.
4. Neustart- und Schwierigkeitswechsel-Bestaetigungen funktionieren.
5. Mobile Long-Press und Desktop-Rechtsklick funktionieren wie spezifiziert.
6. Keine Blocker bei Gewinn-/Verlustlogik.

## 20. Offene Punkte oder Fragen
1. Keine offenen Produktentscheidungen aus dem bisherigen Entscheidungsprozess.
2. Vor der Umsetzung kann optional noch festgelegt werden, ob innerhalb von `script.js` eine streng funktionale oder eher objektorientierte Struktur bevorzugt wird; dies ist jedoch keine fachliche Blockade.

## 21. Traceability Matrix
Requirement ID | Kapitel | Akzeptanzkriterium ID | Test Case ID
--- | --- | --- | ---
FR-001 | 7.1, 8 | AC-02 | TC-02
FR-002 | 7.1, 8, 11 | AC-01 | TC-01
FR-003 | 7.1, 8, 11 | AC-01 | TC-01
FR-004 | 8 | AC-01 | TC-01
FR-005 | 7.1, 8 | AC-03 | TC-03
FR-006 | 7.1, 8 | AC-04, AC-05 | TC-04, TC-15
FR-007 | 7.1, 8 | AC-06 | TC-05
FR-008 | 8 | AC-06, AC-07 | TC-06, TC-07
FR-009 | 7.1, 8 | AC-07 | TC-07
FR-010 | 8 | AC-10 | TC-08
FR-011 | 7.1, 8 | AC-08 | TC-08, TC-09
FR-012 | 8, 12.4 | AC-08 | TC-09
FR-013 | 7.1, 8 | AC-04, AC-05 | TC-04, TC-15
FR-014 | 8, 12.4 | AC-09 | TC-09
FR-015 | 7.1, 8 | AC-09 | TC-09
FR-016 | 7.2, 8, 12.4 | AC-10 | TC-10
FR-017 | 8 | AC-11 | TC-11
FR-018 | 8 | AC-11 | TC-12
FR-019 | 8, 12.4 | AC-12 | TC-13
FR-020 | 7.2, 8 | AC-12 | TC-13
FR-021 | 8, 10 | AC-05 | TC-15
FR-022 | 8 | AC-14 | TC-17
FR-023 | 8, 13 | AC-05 | TC-18
FR-024 | 7.1, 8, 12.6 | AC-15 | TC-19, TC-20
NFR-001 | 9, 13 | AC-02 | TC-02
NFR-002 | 9 | AC-03, AC-04, AC-05, AC-06 | TC-03, TC-04, TC-05, TC-15
NFR-003 | 9, 10 | AC-12 | TC-14
NFR-004 | 9, 10 | AC-12 | TC-14
NFR-005 | 9, 10 | AC-12 | TC-14
NFR-006 | 9, 12 | AC-09, AC-12 | TC-09, TC-13
NFR-007 | 9, 13 | AC-02 | TC-02
NFR-008 | 5, 9 | AC-14 | TC-17
UX-001 | 10 | AC-02 | TC-02
UX-002 | 10 | AC-02 | TC-02
UX-003 | 10 | AC-02 | TC-02
UX-004 | 10 | AC-07 | TC-07
UX-005 | 10 | AC-02 | TC-02
UX-006 | 10 | AC-05 | TC-18
UX-007 | 10 | AC-02 | TC-02
UX-008 | 10 | AC-12 | TC-14
INV-001 | 11 | AC-03 | TC-03
INV-002 | 11 | AC-13 | TC-16
INV-003 | 11 | AC-04 | TC-04
INV-004 | 11 | AC-02 | TC-02
INV-005 | 11 | AC-09 | TC-09
INV-006 | 11 | AC-01 | TC-01
INV-007 | 11 | AC-13 | TC-16
INV-008 | 11 | AC-09, AC-10 | TC-09, TC-10
PR-001 | 12.4 | AC-12 | TC-13
PR-002 | 12.4 | AC-09 | TC-09
PR-003 | 12.4 | AC-10 | TC-10
PR-004 | 12.4 | AC-09 | TC-09
PR-005 | 12.4, 12.5 | AC-08 | TC-09

Legende:
- AC-01 bis AC-15 entsprechen den nummerierten Punkten in Kapitel 15 Akzeptanzkriterien.
- TC-01 bis TC-20 entsprechen den nummerierten Punkten in Kapitel 16.2 Minimale Testfaelle.
