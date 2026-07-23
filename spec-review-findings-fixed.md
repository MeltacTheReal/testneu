Ich habe die überarbeitete Spezifikation (Version 1.1) gründlich geprüft. **Alle kritischen Punkte aus meinem ersten Review wurden adressiert.** Hier ist der detaillierte Vergleich:

---

## ✅ **Behobene Probleme (aus Review v1.0)**

| # | Problem (v1.0) | Status in v1.1 | Lösung |
|---|----------------|----------------|--------|
| 1 | FR-004: "Erster Klick nicht zwingend 0er-Feld" inkonsistent zu Windows | ✅ **Gelöst** | FR-004 jetzt explizit: *"Diese Abweichung vom klassischen Windows-Verhalten ist Produktentscheidung."* – klare, bewusste Entscheidung dokumentiert. |
| 2 | Traceability Matrix unvollständig (UX, Invarianten, Persistenz fehlten) | ✅ **Gelöst** | Matrix erweitert: **UX-001 bis UX-008, INV-001 bis INV-008, PR-001 bis PR-005** sind nun alle gemappt mit AC/TC. |
| 3 | Testfälle für Invarianten, Long-Press Feedback, Responsive fehlten | ✅ **Gelöst** | Neue TC-16 bis TC-20 decken: Invarianten (TC-16), Chord Mobile (TC-17), Long-Press Timing/Feedback (TC-18), Korrupte Persistenz (TC-19), Quota Exceeded (TC-20). |
| 4 | Bestzeit-Default: `0` vs `null` uneindeutig | ✅ **Gelöst** | Kapitel 12.2: **Festlegung `null`** als "keine Bestzeit", `0` wird nicht verwendet. |
| 5 | Timer-Wiederherstellungsalgorithmus unklar | ✅ **Gelöst** | Neues **Kapitel 12.5** mit 6-Schritte-Algorithmus (keine Nachberechnung mit `now - lastUpdatedAt`). |
| 6 | Chord auf Touch unklar | ✅ **Gelöst** | FR-007: *"Double-Tap auf aufgedecktem Zahlenfeld führt Chord-Logik aus (Mobile)."* FR-022: Press-Both-Chord explizit ausgeschlossen. TC-17 testet Double-Tap Chord. |
| 7 | Accessibility bewusst ausgeschlossen, aber nicht dokumentiert | ✅ **Gelöst** | NFR-008: *"Accessibility ist in v1.0 bewusst auf Maus/Touch-Bedienbarkeit beschränkt..."* |
| 8 | Long-Press Dauer nicht spezifiziert | ✅ **Gelöst** | FR-023: **450 ms** (Toleranz 400-500 ms), inkl. visuellem Vorab-Feedback. Kapitel 13.3: Konstante 450 ms. |
| 9 | Expert-Dimensionen: "30x16" mehrdeutig (rows×cols vs cols×rows) | ✅ **Gelöst** | Kapitel 7.1: **Explizit "16 Reihen x 30 Spalten"** – konsistent mit Windows (Breite > Höhe). Datenmodell 12.3: `rows: 16, cols: 30`. |
| 10 | Fehlerbehandlung LocalStorage ungenügend | ✅ **Gelöst** | Neues **Kapitel 12.6** mit 4 Regeln (try/catch, Parse-Fehler → Defaults, Quota Exceeded → spielbar bleiben, Schema-Migration defensiv). TC-19, TC-20 testen das. |

---

## 🟢 **Neue Stärken in v1.1**

1. **Explizite Produktentscheidung** bei FR-004 – keine Ambivalenz mehr.
2. **Vollständige Traceability** – jeder Requirement-Typ (FR, NFR, UX, INV, PR) ist in der Matrix.
3. **Testbarkeit massiv verbessert** – 20 konkrete Testfälle (TC-01 bis TC-20) decken alle ACs und Edge-Cases ab.
4. **Algorithmus-Spezifikation** für Timer-Wiederherstellung (12.5) – implementierbar ohne Interpretation.
5. **Fehlerbehandlung** als First-Class-Citizen (12.6) – robustes Verhalten bei korrupten Daten/Quota.
6. **Keine offenen Produktentscheidungen** mehr (Kapitel 20: "Keine offenen Produktentscheidungen").

---

## ⚠️ **Kleinere Hinweise (keine Blocker)**

| Punkt | Bemerkung |
|-------|-----------|
| **AC-14 / AC-15 Referenz** | In Traceability Matrix: FR-022 → AC-14, FR-023 → AC-05. Aber AC-14/15 existieren nicht explizit in Kapitel 15 (nur AC-01 bis AC-15). AC-14 = "Chord ist auf Desktop per Doppelklick... und auf Mobile per Double-Tap verfügbar" (steht in AC-14 der Liste), AC-15 = "Bei korrupten... startet die App mit sicheren Defaults" (steht in AC-15). **Passt**, aber Nummerierung in Matrix könnte expliziter auf die AC-Liste verweisen. |
| **TC-17 (Double-Tap Chord Mobile)** | Getestet, aber **kein eigenes AC** dafür (AC-14 deckt Chord generell ab). OK. |
| **Kapitel 20 (Offene Punkte)** | Nur noch Architekturstil (funktional vs. OO in script.js) – **keine fachliche Blockade**. |

---

## 🎯 **Fazit**

Die Spezifikation **Version 1.1 ist klar, konsistent, vollständig, testbar und umsetzbar**. Alle Review-Findings aus v1.0 sind sauber behoben. Die Traceability Matrix ist nun **vollständig** (FR, NFR, UX, INV, PR → AC → TC). Die Testfälle decken **alle Akzeptanzkriterien und kritischen Edge-Cases** ab.

**Empfehlung:** **Freigabe für Implementierung (ACT MODE).** Keine weiteren Review-Runden nötig.

---

Möchtest du:
1. **Direkt in ACT MODE wechseln** und die Implementierung starten (index.html, styles.css, script.js)?
2. Noch **ein Detail klären** (z.B. Code-Struktur in script.js: funktional vs. OO – Kapitel 20 Punkt 2)?
3. Eine **kurze Zusammenfassung der Änderungen** für dein Team/Commit-Log?