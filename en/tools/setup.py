"""Creates your private my-data/ folder, once.

Usage:
    python tools/setup.py

my-data/ is listed in .gitignore, so it is never uploaded
when you push this repository to GitHub.
"""

from __future__ import annotations

import json
import sys

from diary import MY_DATA, last_sunday, number


def ask(text: str, default: str = "") -> str:
    hint = f" [{default}]" if default else ""
    answer = input(f"{text}{hint}: ").strip()
    return answer or default


def main() -> None:
    if (MY_DATA / "settings.json").exists():
        print("my-data/settings.json already exists. Edit the file directly if you want to change something.")
        return

    print("Setting up your fitness diary. Everything stays on this computer.\n")
    unit = ask("Weight unit, 'kg' or 'lb'", "kg")
    settings = {
        "title": ask("Title of your book", "My fitness diary"),
        "start_date": ask("Your start date (YYYY-MM-DD, ideally a Sunday)", last_sunday().isoformat()),
        "target_date": ask("Target date (YYYY-MM-DD)"),
        "weeks_planned": int(number(ask("How many weeks should the book cover", "30")) or 30),
        "weight_unit": unit,
        "start_weight": number(ask(f"Start weight in {unit}")),
        "target_weight": number(ask(f"Target weight in {unit}")),
        "weight_display": ask(f"Show weight in the book as '{unit}' or as 'index' (start = 100)", unit),
        "commitment": ask("Your commitment in one sentence", "I decided to stick with it."),
        "why": ask("Why do you want this"),
        "rule": ask("Your one rule for hard days", "Not perfect. Just the next good decision."),
        "calorie_app": ask("Which app do you count calories with", "Calorie app"),
        "training_points_name": ask("What are the points of your training app called (leave empty if none)", "Points"),
    }
    if settings["weight_display"] not in ("index",):
        settings["weight_display"] = unit

    (MY_DATA / "start").mkdir(parents=True, exist_ok=True)
    (MY_DATA / "weeks").mkdir(parents=True, exist_ok=True)
    with (MY_DATA / "settings.json").open("w", encoding="utf-8") as file:
        json.dump(settings, file, ensure_ascii=False, indent=2)

    print("\nDone. Now add your start photos:")
    print(f"  {MY_DATA / 'start'}  ->  start.jpg (optional), front.jpg, side.jpg")
    print("Every Sunday after that: python tools/new_checkin.py")


if __name__ == "__main__":
    sys.exit(main())
