"""Legt einmalig deinen privaten Ordner meine-daten/ an.

Aufruf:
    python werkzeuge/einrichten.py

Der Ordner meine-daten/ steht in .gitignore. Er wird also nicht mit
hochgeladen, wenn du dieses Repository auf GitHub pushst.
"""

from __future__ import annotations

import json
import sys

from tagebuch import MEINE_DATEN, letzter_sonntag, zahl


def frage(text: str, vorgabe: str = "") -> str:
    hinweis = f" [{vorgabe}]" if vorgabe else ""
    antwort = input(f"{text}{hinweis}: ").strip()
    return antwort or vorgabe


def main() -> None:
    if (MEINE_DATEN / "einstellungen.json").exists():
        print("meine-daten/einstellungen.json gibt es schon. Bearbeite die Datei direkt, wenn du etwas aendern willst.")
        return

    print("Einrichtung deines Fitness-Tagebuchs. Alles bleibt auf diesem Rechner.\n")
    einstellungen = {
        "titel": frage("Titel deines Buchs", "Mein Fitness-Tagebuch"),
        "start_datum": frage("Datum deines Starts (JJJJ-MM-TT, am besten ein Sonntag)", letzter_sonntag().isoformat()),
        "ziel_datum": frage("Zieldatum (JJJJ-MM-TT)"),
        "wochen_geplant": int(zahl(frage("Wie viele Wochen soll das Buch umfassen", "30")) or 30),
        "start_gewicht_kg": zahl(frage("Startgewicht in kg")),
        "ziel_gewicht_kg": zahl(frage("Zielgewicht in kg")),
        "gewicht_anzeige": frage("Gewicht im Buch als 'kg' oder als 'index' (Start = 100) zeigen", "kg"),
        "entschluss": frage("Dein Entschluss in einem Satz", "Ich habe beschlossen, dranzubleiben."),
        "warum": frage("Warum willst du das"),
        "regel": frage("Deine eine Regel fuer schwierige Tage", "Nicht perfekt. Nur die naechste gute Entscheidung."),
        "kalorien_app": frage("Mit welcher App zaehlst du Kalorien", "Kalorien-App"),
        "training_punkte_name": frage("Wie heissen die Punkte deines Trainingsgeraets (leer lassen, wenn keine)", "Punkte"),
    }

    (MEINE_DATEN / "start").mkdir(parents=True, exist_ok=True)
    (MEINE_DATEN / "wochen").mkdir(parents=True, exist_ok=True)
    with (MEINE_DATEN / "einstellungen.json").open("w", encoding="utf-8") as datei:
        json.dump(einstellungen, datei, ensure_ascii=False, indent=2)

    print("\nFertig. Lege jetzt deine Startfotos ab:")
    print(f"  {MEINE_DATEN / 'start'}  ->  start.jpg (optional), front.jpg, side.jpg")
    print("Jeden Sonntag dann: python werkzeuge/neuer_checkin.py")


if __name__ == "__main__":
    sys.exit(main())
