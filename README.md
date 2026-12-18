# Fitness-Tagebuch als Buch

> **English:** The English edition (book, scripts, Claude instructions, example data) is in the [`en`](en/) folder. Start with [en/README.md](en/README.md).

Eine Vorlage für ein persönliches Fitness- und Abnehm-Tagebuch. Jeden Sonntag trägst du deine Woche ein, und daraus entsteht ein Buch, das du im Browser durchblättern kannst: pro Woche eine Doppelseite mit Fotos, Kennzahlen und ein paar Sätzen dazu, am Ende Verlauf, Vergleich und eine „Körperreise“ aus freigestellten Seitenansichten.

![Eine Wochen-Doppelseite mit Beispieldaten](docs/vorschau-woche.png)

Alles in diesem Repository sind **Beispieldaten und Platzhalter-Silhouetten**. Keine echte Person, keine echten Werte.

## Zwei Wege

| | Ohne KI | Mit Claude |
|---|---|---|
| Wer fragt die Woche ab? | Ein Skript im Terminal | Claude im Gespräch |
| Wer baut das Buch? | `buch_bauen.py` | dasselbe Skript, Claude startet es |
| Verlassen Daten den Rechner? | Nein | Ja, deine Antworten gehen an Claude |
| Fotos | bleiben lokal | bleiben lokal (Claude darf sie nicht öffnen, siehe unten) |

Beide Wege schreiben dieselben Dateien. Du kannst jederzeit wechseln.

## Was du brauchst

- Python 3.9 oder neuer (nur Standardbibliothek, keine Installation nötig)
- einen Browser
- optional für die freigestellten Seitenansichten: `pip install -r werkzeuge/freistellen-requirements.txt`
- optional für Weg B: [Claude Code](https://claude.com/claude-code)

## Erst mal anschauen

Öffne `buch/index.html` im Browser. Du siehst das Beispielbuch. Blättern mit den Pfeiltasten.

## Weg A: ganz ohne KI

```bash
python werkzeuge/einrichten.py      # einmalig: legt meine-daten/ an
python werkzeuge/neuer_checkin.py   # jeden Sonntag
```

1. `einrichten.py` fragt Startgewicht, Ziel, Zieldatum, wie viele Wochen das Buch haben soll (Standard 30), deinen Entschluss und dein Warum. Lege danach deine Startfotos nach `meine-daten/start/` (`front.jpg`, `side.jpg`, optional `start.jpg`).
2. Jeden Sonntag fragt `neuer_checkin.py` die letzte Woche (Sonntag bis Samstag) ab: Gewicht, pro Tag Schritte, Kalorien und Training, dazu Zufriedenheit, Energie, Challenge, was gut lief, was schwierig war, Learning, Fokus. Es schreibt `meine-daten/wochen/JJJJ-MM-TT/check-in.md`, rechnet Summen und baut das Buch neu.
3. Lege `front.jpg` und `side.jpg` in den Wochenordner. Wenn du sie später ablegst: `python werkzeuge/buch_bauen.py`.
4. Optional für die Körperreise: `python werkzeuge/seite_freistellen.py`. Das stellt dich auf `side.jpg` frei, lokal mit [rembg](https://github.com/danielgatis/rembg). Beim ersten Start lädt rembg einmal ein Modell herunter, deine Fotos bleiben auf dem Rechner.

Du kannst `check-in.md` auch einfach von Hand schreiben, Vorlage: `vorlagen/check-in.md`.

## Weg B: mit Claude

Öffne den Ordner in Claude Code und sag: „Lies CLAUDE.md und richte mein Fitness-Tagebuch ein.“ Für jeden Sonntag liegt ein fertiger Prompt in `claude/sonntags-checkin.md`, den du als geplante Aufgabe anlegen oder von Hand einfügen kannst.

Claude fragt dann die Woche im Gespräch ab, schreibt `check-in.md`, startet `buch_bauen.py` und fasst die Woche kurz zusammen. Gut für alle, die lieber reden als Formulare ausfüllen, und für ehrliches Feedback zur Woche.

**Was Claude dabei sieht:** alles, was du im Gespräch erzählst (Gewicht, Kalorien, Beschwerden, Gefühle), und die Dateien in `meine-daten/`, die es liest. **Fotos:** `CLAUDE.md` verbietet Claude, Bilder zu öffnen, und `.claude/settings.json` sperrt das Lesen von Bilddateien in `meine-daten/`. Das ist eine Sperre in Claude Code, keine Verschlüsselung. Wer ganz sicher gehen will, nimmt Weg A.

## Datenschutz

- Deine Daten liegen nur in `meine-daten/` und `buch/daten.js`. Beides steht in `.gitignore`, wird also nicht mit hochgeladen, wenn du dein Repository pushst.
- Das Buch ist eine lokale HTML-Datei. Es lädt nichts aus dem Internet und schickt nichts weg.
- Wenn du dein eigenes Tagebuch auf GitHub sicherst, dann in einem **privaten** Repository und nur, wenn du das wirklich willst.

## Dateien

```text
buch/                    Das Buch im Browser (index.html, buch.js, styles.css)
  daten-beispiel.js      Beispieldaten (im Repository)
  daten.js               Deine Daten (entsteht lokal, nie im Repository)
beispiel/                Beispielperson mit 6 Wochen und Platzhalter-Silhouetten
meine-daten/             Deine Daten (entsteht mit einrichten.py, nie im Repository)
  einstellungen.json
  start/                 front.jpg, side.jpg, optional start.jpg
  wochen/JJJJ-MM-TT/     check-in.md, front.jpg, side.jpg
vorlagen/check-in.md     Format eines Check-ins
werkzeuge/               Skripte (Python)
claude/                  Prompt für den Sonntags-Check-in mit Claude
CLAUDE.md                Anweisung für Claude (Weg B)
```

## Gut zu wissen

- **Kalorien:** positive Zahl = so viel unter deinem Tagesziel geblieben, negative Zahl = so viel darüber.
- **Trainingspunkte:** Viele Geräte und Apps vergeben Punkte pro Einheit. Wie sie heißen, stellst du in `einstellungen.json` unter `training_punkte_name` ein. Ohne Punkte einfach leer lassen.
- **Gewicht als Index:** Mit `"gewicht_anzeige": "index"` zeigt das Buch dein Gewicht als Index (Start = 100). Praktisch, wenn du Screenshots teilen willst, ohne Kilos zu zeigen.
- **Challenges:** Eine kleine Wette pro Woche, zum Beispiel „im Schnitt 10.000 Schritte pro Tag“. Sie stehen auf der Wochenseite und gesammelt auf einer eigenen Seite.
- Das Buch ersetzt keine ärztliche Beratung.

## Lizenz

MIT, siehe [LICENSE](LICENSE). Nutzen, anpassen und weitergeben ausdrücklich erwünscht.
