"""Gemeinsame Hilfsfunktionen fuer das Fitness-Tagebuch.

Nur Python-Standardbibliothek. Nichts hier schickt Daten irgendwohin:
Alles wird lokal gelesen und lokal geschrieben.
"""

from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[1]
MEINE_DATEN = WURZEL / "meine-daten"
BEISPIEL = WURZEL / "beispiel"
BUCH = WURZEL / "buch"

BILD_ENDUNGEN = (".jpg", ".jpeg", ".png", ".webp", ".svg")
TEXT_ABSCHNITTE = {
    "gut lief": "gut_lief",
    "schwierig war": "schwierig_war",
    "learning": "learning",
    "fokus": "fokus",
    "beschwerden": "beschwerden",
}
WERTE = {
    "gewicht": "gewicht_kg",
    "körperfett": "koerperfett_prozent",
    "koerperfett": "koerperfett_prozent",
    "zufriedenheit": "zufriedenheit",
    "energie": "energie",
    "motto": "motto",
    "challenge": "challenge",
    "challenge geschafft": "challenge_geschafft",
}
TEXT_WERTE = {"motto", "challenge", "challenge_geschafft"}
WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]


def datenordner(beispiel: bool = False) -> Path:
    """meine-daten/, wenn vorhanden, sonst die Beispieldaten."""
    if beispiel or not MEINE_DATEN.exists():
        return BEISPIEL
    return MEINE_DATEN


def zahl(text: str | None) -> float | None:
    """Liest Zahlen wie '98,4 kg', '10.000', '+326', '-120 kcal', '45:30'."""
    if text is None:
        return None
    t = text.strip()
    if t in ("", "-", "–"):
        return None
    zeit = re.fullmatch(r"(\d+):(\d{2})(?::(\d{2}))?", t)
    if zeit:  # Dauer in Minuten
        a, b, c = zeit.groups()
        if c is not None:
            return int(a) * 60 + int(b) + int(c) / 60
        return int(a) + int(b) / 60
    m = re.search(r"[+-]?\d[\d.,]*", t)
    if not m:
        return None
    roh = m.group(0)
    vorzeichen = -1 if roh.startswith("-") else 1
    roh = roh.lstrip("+-")
    if re.fullmatch(r"\d{1,3}(\.\d{3})+", roh):  # Tausenderpunkte
        roh = roh.replace(".", "")
    roh = roh.replace(".", "").replace(",", ".") if "," in roh else roh
    try:
        return vorzeichen * float(roh)
    except ValueError:
        return None


def deutsch(wert: float | None, stellen: int = 0) -> str:
    """1234.5 -> '1.234,5' (deutsches Zahlenformat)."""
    if wert is None:
        return "-"
    text = f"{wert:,.{stellen}f}"
    return text.replace(",", "X").replace(".", ",").replace("X", ".")


def lade_einstellungen(ordner: Path) -> dict:
    with (ordner / "einstellungen.json").open(encoding="utf-8") as datei:
        return json.load(datei)


def finde_bild(ordner: Path, name: str) -> Path | None:
    for endung in BILD_ENDUNGEN:
        pfad = ordner / f"{name}{endung}"
        if pfad.exists():
            return pfad
    return None


def lies_checkin(pfad: Path) -> dict:
    """Liest eine check-in.md im Format von vorlagen/check-in.md."""
    woche: dict = {"tage": []}
    abschnitt = ""
    textpuffer: dict[str, list[str]] = {}

    for zeile in pfad.read_text(encoding="utf-8").splitlines():
        if zeile.startswith("## "):
            abschnitt = zeile[3:].strip().lower()
            continue
        if abschnitt == "werte" and zeile.startswith("- ") and ":" in zeile:
            schluessel, wert = zeile[2:].split(":", 1)
            feld = WERTE.get(schluessel.strip().lower())
            if feld in TEXT_WERTE:
                woche[feld] = wert.strip()
            elif feld:
                woche[feld] = zahl(wert)
        elif abschnitt == "tage" and zeile.startswith("|"):
            zellen = [z.strip() for z in zeile.strip().strip("|").split("|")]
            if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", zellen[0]):
                continue  # Kopfzeile oder Trennlinie
            zellen += [""] * (6 - len(zellen))
            woche["tage"].append(
                {
                    "datum": zellen[0],
                    "schritte": zahl(zellen[2]),
                    "kalorien_uebrig": zahl(zellen[3]),
                    "training_minuten": zahl(zellen[4]),
                    "training_punkte": zahl(zellen[5]),
                }
            )
        elif abschnitt in TEXT_ABSCHNITTE:
            textpuffer.setdefault(TEXT_ABSCHNITTE[abschnitt], []).append(zeile)

    for feld, zeilen in textpuffer.items():
        woche[feld] = "\n".join(zeilen).strip()
    return woche


def wochenwerte(tage: list[dict]) -> dict:
    """Summen und Schnitte aus den Tageswerten."""
    schritte = [t["schritte"] for t in tage if t.get("schritte") is not None]
    kalorien = [t["kalorien_uebrig"] for t in tage if t.get("kalorien_uebrig") is not None]
    einheiten = [t for t in tage if (t.get("training_minuten") or 0) > 0]
    punkte = [t["training_punkte"] for t in einheiten if t.get("training_punkte") is not None]
    return {
        "schritte_gesamt": sum(schritte) if schritte else None,
        "schritte_schnitt": round(sum(schritte) / len(schritte)) if schritte else None,
        "kalorien_uebrig_gesamt": sum(kalorien) if kalorien else None,
        "trainingseinheiten": len(einheiten),
        "trainingsminuten": round(sum(t["training_minuten"] for t in einheiten)),
        "punkte_gesamt": sum(punkte) if punkte else None,
        "punkte_je_einheit": round(sum(punkte) / len(punkte), 1) if punkte else None,
    }


def datum(text: str) -> dt.date:
    return dt.date.fromisoformat(text)


def letzter_sonntag(heute: dt.date | None = None) -> dt.date:
    heute = heute or dt.date.today()
    return heute - dt.timedelta(days=(heute.weekday() + 1) % 7)
