"""Sunday check-in without AI: asks about your week in the terminal and writes check-in.md.

Usage:
    python tools/new_checkin.py
    python tools/new_checkin.py --date 2026-01-18

The week runs from Sunday to the Saturday before the check-in Sunday.
Calories: a positive number = that many kcal under your daily target,
a negative number = that many kcal over it.
"""

from __future__ import annotations

import argparse
import datetime as dt
import sys

from diary import MY_DATA, WEEKDAYS, fmt, last_sunday, load_settings, number, week_totals
import build_book


def ask(text: str, default: str = "") -> str:
    hint = f" [{default}]" if default else ""
    answer = input(f"{text}{hint}: ").strip()
    return answer or default


def multiline(text: str) -> str:
    print(f"{text} (an empty line ends the input)")
    lines = []
    while True:
        line = input("  ")
        if not line.strip():
            break
        lines.append(line)
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--date", help="check-in Sunday (YYYY-MM-DD), default: last Sunday")
    args = parser.parse_args()

    if not (MY_DATA / "settings.json").exists():
        print("Set up first: python tools/setup.py")
        return
    unit = load_settings(MY_DATA).get("weight_unit", "kg")

    sunday = dt.date.fromisoformat(args.date) if args.date else last_sunday()
    folder = MY_DATA / "weeks" / sunday.isoformat()
    if (folder / "check-in.md").exists():
        print(f"{folder / 'check-in.md'} already exists. Edit the file directly or delete it first.")
        return
    folder.mkdir(parents=True, exist_ok=True)
    print(f"Check-in {sunday.isoformat()}. Put your photos here as front.jpg and side.jpg:\n  {folder}\n")

    values = {
        "Weight": ask(f"Weight this morning in {unit}"),
        "Body fat": ask("Body fat in % (leave empty if you don't have it)"),
    }

    days = []
    print("\nNow day by day. Leave empty what you don't know.")
    for offset in range(7, 0, -1):
        day = sunday - dt.timedelta(days=offset)
        short = WEEKDAYS[day.weekday()]
        print(f"\n{short} {day.isoformat()}")
        days.append(
            {
                "date": day.isoformat(),
                "day": short,
                "steps": ask("  Steps"),
                "calories": ask("  Calories under target (+) or over (-)"),
                "minutes": ask("  Training minutes"),
                "points": ask("  Training points"),
            }
        )

    print()
    values["Satisfaction"] = ask("How satisfied are you with the week, 1 to 10")
    values["Energy"] = ask("Energy, 1 to 10")
    values["Challenge"] = ask("This week's challenge (leave empty if none)")
    if values["Challenge"]:
        values["Challenge done"] = ask("Done? yes/no", "yes")
    values["Headline"] = ask("Headline for this week in the book")
    texts = {
        "Went well": multiline("What went well?"),
        "Was hard": multiline("What was hard?"),
        "Learning": multiline("Most important learning?"),
        "Focus": multiline("Focus for next week?"),
        "Aches": multiline("Any aches or signs of overload?"),
    }

    lines = [f"# Check-in {sunday.isoformat()}", "", "## Values", ""]
    units = {"Weight": f" {unit}", "Body fat": " %", "Satisfaction": "/10", "Energy": "/10"}
    for name, value in values.items():
        if value:
            lines.append(f"- {name}: {value}{units.get(name, '')}")
    lines += [
        "",
        "## Days",
        "",
        "| Date | Day | Steps | Calories left | Training minutes | Training points |",
        "|---|---|---:|---:|---:|---:|",
    ]
    for d in days:
        lines.append(f"| {d['date']} | {d['day']} | {d['steps']} | {d['calories']} | {d['minutes']} | {d['points']} |")
    for title, text in texts.items():
        lines += ["", f"## {title}", "", text]
    (folder / "check-in.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    totals = week_totals(
        [
            {
                "steps": number(d["steps"]),
                "calories_left": number(d["calories"]),
                "training_minutes": number(d["minutes"]),
                "training_points": number(d["points"]),
            }
            for d in days
        ]
    )
    print("\nYour week:")
    print(f"  Average steps:          {fmt(totals['steps_average'])}")
    print(f"  Calories left:          {fmt(totals['calories_left_total'])} kcal")
    print(f"  Training sessions:      {totals['training_sessions']} / {totals['training_minutes']} min")
    print(f"\nSaved: {folder / 'check-in.md'}")

    sys.argv = [sys.argv[0]]
    build_book.main()


if __name__ == "__main__":
    sys.exit(main())
