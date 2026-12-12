"""Sonntags-Check-in ohne KI: fragt die Woche im Terminal ab und schreibt check-in.md.

Aufruf:
    python werkzeuge/neuer_checkin.py
    python werkzeuge/neuer_checkin.py --datum 2026-01-18

Die Woche reicht von Sonntag bis Samstag vor dem Check-in-Sonntag.
Kalorien: positive Zahl = so viele kcal unter deinem Tagesziel geblieben,
negative Zahl = so viele kcal darueber.
"""

from __future__ import annotations

import argparse
import datetime as dt
import sys

from tagebuch import MEINE_DATEN, WOCHENTAGE, deutsch, letzter_sonntag, wochenwerte, zahl
import buch_bauen


def frage(text: str, vorgabe: str = "") -> str:
    hinweis = f" [{vorgabe}]" if vorgabe else ""
    antwort = input(f"{text}{hinweis}: ").strip()
    return antwort or vorgabe


def mehrzeilig(text: str) -> str:
    print(f"{text} (leere Zeile beendet die Eingabe)")
    zeilen = []
    while True:
        zeile = input("  ")
        if not zeile.strip():
            break
        zeilen.append(zeile)
    return "\n".join(zeilen)


def zelle(wert) -> str:
    return "" if wert is None else str(wert)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--datum", help="Check-in-Sonntag (JJJJ-MM-TT), Standard: letzter Sonntag")
    args = parser.parse_args()

    if not (MEINE_DATEN / "einstellungen.json").exists():
        print("Zuerst einmal einrichten: python werkzeuge/einrichten.py")
        return

    sonntag = dt.date.fromisoformat(args.datum) if args.datum else letzter_sonntag()
    ordner = MEINE_DATEN / "wochen" / sonntag.isoformat()
    if (ordner / "check-in.md").exists():
        print(f"{ordner / 'check-in.md'} gibt es schon. Bearbeite die Datei direkt oder loesche sie zuerst.")
        return
    ordner.mkdir(parents=True, exist_ok=True)
    print(f"Check-in {sonntag.isoformat()}. Lege deine Fotos als front.jpg und side.jpg hier ab:\n  {ordner}\n")

    werte = {
        "Gewicht": frage("Gewicht heute Morgen in kg"),
        "Körperfett": frage("Körperfett in % (leer lassen, wenn keins)"),
    }

    tage = []
    print("\nJetzt Tag fuer Tag. Leer lassen, was du nicht weisst.")
    for abstand in range(7, 0, -1):
        tag = sonntag - dt.timedelta(days=abstand)
        kurz = WOCHENTAGE[tag.weekday()]
        print(f"\n{kurz} {tag.isoformat()}")
        tage.append(
            {
                "datum": tag.isoformat(),
                "tag": kurz,
                "schritte": frage("  Schritte"),
                "kalorien": frage("  Kalorien unter Ziel (+) oder drueber (-)"),
                "minuten": frage("  Trainingsminuten"),
                "punkte": frage("  Trainingspunkte"),
            }
        )

    print()
    werte["Zufriedenheit"] = frage("Zufriedenheit mit der Woche, 1 bis 10")
    werte["Energie"] = frage("Energie, 1 bis 10")
    werte["Challenge"] = frage("Challenge dieser Woche (leer lassen, wenn keine)")
    if werte["Challenge"]:
        werte["Challenge geschafft"] = frage("Geschafft? ja/nein", "ja")
    werte["Motto"] = frage("Ueberschrift fuer diese Woche im Buch")
    texte = {
        "Gut lief": mehrzeilig("Was lief gut?"),
        "Schwierig war": mehrzeilig("Was war schwierig?"),
        "Learning": mehrzeilig("Wichtigstes Learning?"),
        "Fokus": mehrzeilig("Fokus fuer die naechste Woche?"),
        "Beschwerden": mehrzeilig("Beschwerden oder Ueberlastungszeichen?"),
    }

    zeilen = [f"# Check-in {sonntag.isoformat()}", "", "## Werte", ""]
    einheiten = {"Gewicht": " kg", "Körperfett": " %", "Zufriedenheit": "/10", "Energie": "/10"}
    for name, wert in werte.items():
        if wert:
            zeilen.append(f"- {name}: {wert}{einheiten.get(name, '')}")
    zeilen += [
        "",
        "## Tage",
        "",
        "| Datum | Tag | Schritte | Kalorien übrig | Training Minuten | Training Punkte |",
        "|---|---|---:|---:|---:|---:|",
    ]
    for t in tage:
        zeilen.append(
            f"| {t['datum']} | {t['tag']} | {t['schritte']} | {t['kalorien']} | {t['minuten']} | {t['punkte']} |"
        )
    for titel, text in texte.items():
        zeilen += ["", f"## {titel}", "", text]
    (ordner / "check-in.md").write_text("\n".join(zeilen) + "\n", encoding="utf-8")

    summen = wochenwerte(
        [
            {
                "schritte": zahl(t["schritte"]),
                "kalorien_uebrig": zahl(t["kalorien"]),
                "training_minuten": zahl(t["minuten"]),
                "training_punkte": zahl(t["punkte"]),
            }
            for t in tage
        ]
    )
    print("\nDeine Woche:")
    print(f"  Schritte im Schnitt:  {deutsch(summen['schritte_schnitt'])}")
    print(f"  Kalorien unter Ziel:  {deutsch(summen['kalorien_uebrig_gesamt'])} kcal")
    print(f"  Trainingseinheiten:   {summen['trainingseinheiten']} / {summen['trainingsminuten']} min")
    print(f"\nGespeichert: {ordner / 'check-in.md'}")

    sys.argv = [sys.argv[0]]
    buch_bauen.main()


if __name__ == "__main__":
    sys.exit(main())
