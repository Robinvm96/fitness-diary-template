"""Shared helpers for the fitness diary.

Python standard library only. Nothing here sends data anywhere:
everything is read and written locally.
"""

from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MY_DATA = ROOT / "my-data"
EXAMPLE = ROOT / "example"
BOOK = ROOT / "book"

IMAGE_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp", ".svg")
TEXT_SECTIONS = {
    "went well": "went_well",
    "was hard": "was_hard",
    "learning": "learning",
    "focus": "focus",
    "aches": "aches",
}
VALUES = {
    "weight": "weight",
    "body fat": "body_fat_percent",
    "satisfaction": "satisfaction",
    "energy": "energy",
    "headline": "headline",
    "challenge": "challenge",
    "challenge done": "challenge_done",
}
TEXT_VALUES = {"headline", "challenge", "challenge_done"}
WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


def data_folder(example: bool = False) -> Path:
    """my-data/ if it exists, otherwise the example data."""
    if example or not MY_DATA.exists():
        return EXAMPLE
    return MY_DATA


def number(text: str | None) -> float | None:
    """Reads numbers like '95.1 kg', '10,000', '+326', '-120 kcal', '45:30'."""
    if text is None:
        return None
    t = text.strip()
    if t in ("", "-", "–"):
        return None
    duration = re.fullmatch(r"(\d+):(\d{2})(?::(\d{2}))?", t)
    if duration:  # duration in minutes
        a, b, c = duration.groups()
        if c is not None:
            return int(a) * 60 + int(b) + int(c) / 60
        return int(a) + int(b) / 60
    m = re.search(r"[+-]?\d[\d.,]*", t)
    if not m:
        return None
    raw = m.group(0)
    sign = -1 if raw.startswith("-") else 1
    raw = raw.lstrip("+-").replace(",", "")  # commas are thousands separators
    try:
        return sign * float(raw)
    except ValueError:
        return None


def fmt(value: float | None, digits: int = 0) -> str:
    """1234.5 -> '1,234.5'."""
    if value is None:
        return "-"
    return f"{value:,.{digits}f}"


def load_settings(folder: Path) -> dict:
    with (folder / "settings.json").open(encoding="utf-8") as file:
        return json.load(file)


def find_image(folder: Path, name: str) -> Path | None:
    for extension in IMAGE_EXTENSIONS:
        path = folder / f"{name}{extension}"
        if path.exists():
            return path
    return None


def read_checkin(path: Path) -> dict:
    """Reads a check-in.md in the format of templates/check-in.md."""
    week: dict = {"days": []}
    section = ""
    text_buffer: dict[str, list[str]] = {}

    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("## "):
            section = line[3:].strip().lower()
            continue
        if section == "values" and line.startswith("- ") and ":" in line:
            key, value = line[2:].split(":", 1)
            field = VALUES.get(key.strip().lower())
            if field in TEXT_VALUES:
                week[field] = value.strip()
            elif field:
                week[field] = number(value)
        elif section == "days" and line.startswith("|"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", cells[0]):
                continue  # header or separator
            cells += [""] * (6 - len(cells))
            week["days"].append(
                {
                    "date": cells[0],
                    "steps": number(cells[2]),
                    "calories_left": number(cells[3]),
                    "training_minutes": number(cells[4]),
                    "training_points": number(cells[5]),
                }
            )
        elif section in TEXT_SECTIONS:
            text_buffer.setdefault(TEXT_SECTIONS[section], []).append(line)

    for field, lines in text_buffer.items():
        week[field] = "\n".join(lines).strip()
    return week


def week_totals(days: list[dict]) -> dict:
    """Sums and averages from the daily values."""
    steps = [d["steps"] for d in days if d.get("steps") is not None]
    calories = [d["calories_left"] for d in days if d.get("calories_left") is not None]
    sessions = [d for d in days if (d.get("training_minutes") or 0) > 0]
    points = [d["training_points"] for d in sessions if d.get("training_points") is not None]
    return {
        "steps_total": sum(steps) if steps else None,
        "steps_average": round(sum(steps) / len(steps)) if steps else None,
        "calories_left_total": sum(calories) if calories else None,
        "training_sessions": len(sessions),
        "training_minutes": round(sum(d["training_minutes"] for d in sessions)),
        "points_total": sum(points) if points else None,
        "points_per_session": round(sum(points) / len(points), 1) if points else None,
    }


def date(text: str) -> dt.date:
    return dt.date.fromisoformat(text)


def last_sunday(today: dt.date | None = None) -> dt.date:
    today = today or dt.date.today()
    return today - dt.timedelta(days=(today.weekday() + 1) % 7)
