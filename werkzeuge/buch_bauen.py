"""Baut aus deinen Check-ins die Datei buch/daten.js fuer das Buch im Browser.

Aufruf:
    python werkzeuge/buch_bauen.py              # deine Daten aus meine-daten/
    python werkzeuge/buch_bauen.py --beispiel   # Beispieldaten -> buch/daten-beispiel.js

Danach buch/index.html im Browser oeffnen. Es wird nichts hochgeladen.
"""

from __future__ import annotations

import argparse
import json
import os
import sys

from tagebuch import BUCH, datenordner, datum, finde_bild, lade_einstellungen, lies_checkin, wochenwerte


def relativ(pfad) -> str | None:
    if pfad is None:
        return None
    return os.path.relpath(pfad, BUCH).replace(os.sep, "/")


def baue(beispiel: bool) -> dict:
    ordner = datenordner(beispiel)
    einstellungen = lade_einstellungen(ordner)
    start_datum = datum(einstellungen["start_datum"])

    start_ordner = ordner / "start"
    start = {
        "foto": relativ(finde_bild(start_ordner, "start")),
        "front": relativ(finde_bild(start_ordner, "front")),
        "seite": relativ(finde_bild(start_ordner, "side")),
        "seite_freigestellt": relativ(finde_bild(start_ordner, "seite-freigestellt")),
    }

    wochen = []
    wochen_ordner = ordner / "wochen"
    for unterordner in sorted(wochen_ordner.iterdir() if wochen_ordner.exists() else []):
        checkin = unterordner / "check-in.md"
        if not checkin.exists():
            continue
        woche = lies_checkin(checkin)
        tag = datum(unterordner.name)
        woche["datum"] = unterordner.name
        woche["nummer"] = (tag - start_datum).days // 7
        woche["fotos"] = {
            "front": relativ(finde_bild(unterordner, "front")),
            "seite": relativ(finde_bild(unterordner, "side")),
            "seite_freigestellt": relativ(finde_bild(unterordner, "seite-freigestellt")),
        }
        woche["werte"] = wochenwerte(woche["tage"])
        wochen.append(woche)

    return {
        "beispiel": ordner.name == "beispiel",
        "einstellungen": einstellungen,
        "start": start,
        "wochen": wochen,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--beispiel", action="store_true", help="Beispieldaten statt meine-daten/ verwenden")
    args = parser.parse_args()

    daten = baue(args.beispiel)
    ziel = BUCH / ("daten-beispiel.js" if daten["beispiel"] else "daten.js")
    variable = "BUCH_BEISPIEL" if daten["beispiel"] else "BUCH"
    inhalt = json.dumps(daten, ensure_ascii=False, indent=2)
    ziel.write_text(
        "// Automatisch erzeugt von werkzeuge/buch_bauen.py. Nicht von Hand bearbeiten.\n"
        f"window.{variable} = {inhalt};\n",
        encoding="utf-8",
    )
    quelle = "Beispieldaten" if daten["beispiel"] else "meine-daten/"
    print(f"{len(daten['wochen'])} Wochen aus {quelle} -> {ziel.relative_to(BUCH.parent)}")
    print(f"Jetzt im Browser oeffnen: {BUCH / 'index.html'}")
    if daten["beispiel"] and not args.beispiel:
        print("Hinweis: Es gibt noch keinen Ordner meine-daten/. Lege ihn mit 'python werkzeuge/einrichten.py' an.")


if __name__ == "__main__":
    sys.exit(main())
