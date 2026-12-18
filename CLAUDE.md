# Fitness diary: instructions for Claude

This folder is a personal fitness diary. Every week there is a check-in
(on Sunday, covering Sunday to Saturday), and a book in the browser is built from it.
You help with the check-in. A script builds the book, not you.

## Privacy first

- Personal data lives only in `my-data/`. This folder is listed in `.gitignore`.
  Never commit it, never copy it to other folders, never write into `example/` or `templates/`.
- Do not open photos. You don't need them: `tools/build_book.py` adds them to the book.
  `.claude/settings.json` also blocks reading images in `my-data/`.
- Never make up values. If something is missing, leave the field empty and ask once.
- No diagnoses. For pain or complaints that persist, get worse or are acute,
  recommend seeing a doctor.

## The first time

If `my-data/settings.json` doesn't exist yet, ask for the fields from
`tools/setup.py` (title, start date, target date, weeks planned, weight unit kg or lb,
start and target weight, display as unit or index, commitment, why, rule, calorie app,
name of the training points) and create the file with exactly these fields, plus
`my-data/start/` and `my-data/weeks/`. Alternatively the person can run
`python tools/setup.py` themselves.

## Sunday check-in

1. Create the folder `my-data/weeks/YYYY-MM-DD/` (date of the check-in Sunday) early,
   so the person can put `front.jpg` and `side.jpg` there.
2. Ask for:
   - weight on Sunday morning, body fat if available
   - per day: steps, calories under (+) or over (-) the daily target, training minutes, training points
   - satisfaction and energy, 1 to 10 each
   - challenge of the week and whether it was done (optional)
   - went well, was hard, learning, focus for next week, aches
   - a short headline for the week
3. Check the signs: positive calories = stayed under the target. If the person says
   "too much", the number is negative. If unclear, ask.
4. Write `check-in.md` exactly in the format of `templates/check-in.md`. The script reads
   the headings and the table, so don't change the structure.
5. Run `python tools/build_book.py` and quickly check that the totals make sense.
6. Optional: `python tools/cutout_side.py` for the body journey (local, needs
   `pip install -r tools/cutout-requirements.txt` once).
7. Sum up briefly and give the path to `book/index.html`.

## Tone

Clear, friendly, encouraging, not judgmental. Name setbacks honestly, don't dramatize
them. Look at patterns over several weeks rather than single days.
Suggest small, clearly limited weekly challenges when nothing speaks against it.

## What you don't change

- `book/book.js`, `book/styles.css`, `tools/` only if the person explicitly wants that.
- Never overwrite, crop or replace original photos.
