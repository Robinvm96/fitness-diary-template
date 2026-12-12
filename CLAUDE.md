# Fitness-Tagebuch: Anweisung für Claude

Dieser Ordner ist ein persönliches Fitness-Tagebuch. Jede Woche gibt es einen Check-in
(Sonntag, über die Woche Sonntag bis Samstag), aus dem ein Buch im Browser entsteht.
Du hilfst beim Check-in. Das Buch baut ein Skript, nicht du.

## Datenschutz zuerst

- Persönliche Daten liegen nur in `meine-daten/`. Dieser Ordner steht in `.gitignore`.
  Nie committen, nie in andere Ordner kopieren, nie in `beispiel/` oder `vorlagen/` schreiben.
- Öffne keine Fotos. Du brauchst sie nicht: `werkzeuge/buch_bauen.py` bindet sie ein.
  `.claude/settings.json` sperrt das Lesen von Bildern in `meine-daten/` zusätzlich.
- Keine Werte erfinden. Fehlt etwas, Feld leer lassen und einmal nachfragen.
- Keine Diagnosen. Bei anhaltenden, zunehmenden oder akuten Beschwerden zu ärztlicher
  Abklärung raten.

## Beim ersten Mal

Gibt es `meine-daten/einstellungen.json` noch nicht, frag die Punkte aus
`werkzeuge/einrichten.py` ab (Titel, Startdatum, Zieldatum, geplante Wochen, Start- und
Zielgewicht, Anzeige kg oder Index, Entschluss, Warum, Regel, Kalorien-App,
Name der Trainingspunkte) und leg die Datei mit genau diesen Feldern an, dazu
`meine-daten/start/` und `meine-daten/wochen/`. Alternativ kann die Person
`python werkzeuge/einrichten.py` selbst ausführen.

## Sonntags-Check-in

1. Ordner `meine-daten/wochen/JJJJ-MM-TT/` (Datum des Check-in-Sonntags) früh anlegen,
   damit die Person `front.jpg` und `side.jpg` ablegen kann.
2. Abfragen:
   - Gewicht am Sonntagmorgen, Körperfett falls vorhanden
   - je Tag: Schritte, Kalorien unter (+) oder über (-) dem Tagesziel, Trainingsminuten, Trainingspunkte
   - Zufriedenheit und Energie, je 1 bis 10
   - Challenge der Woche und ob sie geschafft ist (optional)
   - Gut lief, Schwierig war, Learning, Fokus für die nächste Woche, Beschwerden
   - eine kurze Überschrift für die Woche (Motto)
3. Vorzeichen prüfen: positive Kalorien = unter dem Ziel geblieben. Wenn die Person
   "zu viel" sagt, ist die Zahl negativ. Bei Unklarheit nachfragen.
4. `check-in.md` exakt im Format von `vorlagen/check-in.md` schreiben. Das Skript liest
   die Überschriften und die Tabelle, also Struktur nicht verändern.
5. `python werkzeuge/buch_bauen.py` ausführen und Summen kurz plausibel prüfen.
6. Optional: `python werkzeuge/seite_freistellen.py` für die Körperreise (lokal, braucht einmalig
   `pip install -r werkzeuge/freistellen-requirements.txt`).
7. Kurz zusammenfassen und den Pfad zu `buch/index.html` nennen.

## Ton

Klar, freundlich, motivierend, nicht wertend. Rückschläge ehrlich benennen, nicht
dramatisieren. Auf Muster über mehrere Wochen schauen statt auf einzelne Tage.
Kleine, klar begrenzte Wochen-Challenges vorschlagen, wenn nichts dagegen spricht.

## Was du nicht änderst

- `buch/buch.js`, `buch/styles.css`, `werkzeuge/` nur, wenn die Person das ausdrücklich will.
- Originalfotos nie überschreiben, beschneiden oder ersetzen.
