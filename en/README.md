# Fitness diary as a book

A template for a personal fitness and weight-loss diary. Every Sunday you log your week, and it turns into a book you can flip through in your browser: one spread per week with photos, numbers and a few sentences, and at the end your trend, a before-and-after page and a "body journey" made of cut-out side views.

![One week as a spread, with example data](docs/preview-week.png)

Everything in this folder is **example data and placeholder silhouettes**. No real person, no real values.

> This is the English edition. The German one is in the repository root.

## Two ways

| | Without AI | With Claude |
|---|---|---|
| Who asks about your week? | A script in the terminal | Claude, in a conversation |
| Who builds the book? | `build_book.py` | the same script, Claude runs it |
| Does data leave your computer? | No | Yes, your answers go to Claude |
| Photos | stay local | stay local (Claude is not allowed to open them, see below) |

Both ways write the same files. You can switch at any time.

## What you need

- Python 3.9 or newer (standard library only, nothing to install)
- a browser
- optional, for the cut-out side views: `pip install -r tools/cutout-requirements.txt`
- optional, for way B: [Claude Code](https://claude.com/claude-code)

## Get the template

Click **Code → Download ZIP** on GitHub (or `git clone`), unzip it and open the `en` folder. All commands below run inside `en`.

## Have a look first

Open `book/index.html` in your browser. You see the example book. Turn pages with the arrow keys.

## Way A: no AI at all

```bash
python tools/setup.py         # once: creates my-data/
python tools/new_checkin.py   # every Sunday
```

1. `setup.py` asks for your weight unit (kg or lb), start weight, target, target date, how many weeks the book should cover (default 30), your commitment and your why. Then put your start photos in `my-data/start/` (`front.jpg`, `side.jpg`, optional `start.jpg`).
2. Every Sunday `new_checkin.py` asks about the past week (Sunday to Saturday): weight, steps, calories and training per day, plus satisfaction, energy, challenge, what went well, what was hard, learning and focus. It writes `my-data/weeks/YYYY-MM-DD/check-in.md`, adds everything up and rebuilds the book.
3. Put `front.jpg` and `side.jpg` into the week's folder. If you add them later: `python tools/build_book.py`.
4. Optional for the body journey: `python tools/cutout_side.py`. It cuts you out of `side.jpg`, locally, with [rembg](https://github.com/danielgatis/rembg). On the first run rembg downloads a model once. Your photos stay on your computer.

You can also write `check-in.md` by hand. Template: `templates/check-in.md`.

## Way B: with Claude

Open the `en` folder in Claude Code and say: "Read CLAUDE.md and set up my fitness diary." For every Sunday there's a ready prompt in `claude/sunday-check-in.md` that you can set up as a scheduled task or paste by hand.

Claude then asks about your week in a conversation, writes `check-in.md`, runs `build_book.py` and sums up the week. Good for anyone who'd rather talk than fill in forms, and for honest feedback on the week.

**What Claude sees:** everything you tell it in the conversation (weight, calories, aches, feelings) and the files in `my-data/` that it reads. **Photos:** `CLAUDE.md` tells Claude not to open images, and `.claude/settings.json` blocks reading image files in `my-data/`. That's a lock inside Claude Code, not encryption. If you want to be completely sure, use way A.

## Privacy

- Your data lives only in `my-data/` and `book/data.js`. Both are in `.gitignore`, so they are not uploaded when you push your repository.
- The book is a local HTML file. It loads nothing from the internet and sends nothing anywhere.
- If you back up your own diary on GitHub, use a **private** repository, and only if you really want to.

## Files

```text
book/                    The book in your browser (index.html, book.js, styles.css)
  data-example.js        Example data (in the repository)
  data.js                Your data (created locally, never in the repository)
example/                 Example person with 6 weeks and placeholder silhouettes
my-data/                 Your data (created by setup.py, never in the repository)
  settings.json
  start/                 front.jpg, side.jpg, optional start.jpg
  weeks/YYYY-MM-DD/      check-in.md, front.jpg, side.jpg
templates/check-in.md    Format of a check-in
tools/                   Scripts (Python)
claude/                  Prompt for the Sunday check-in with Claude
CLAUDE.md                Instructions for Claude (way B)
```

## Good to know

- **Calories:** a positive number = that much under your daily target, a negative number = that much over it.
- **Numbers:** write them the English way, `95.1` and `10,234`.
- **Training points:** many machines and apps give points per session. Set their name in `settings.json` under `training_points_name`. No points? Just leave the column empty.
- **Weight as an index:** with `"weight_display": "index"` the book shows your weight as an index (start = 100). Handy if you want to share screenshots without showing your weight.
- **Challenges:** one small bet per week, for example "average 10,000 steps a day". They appear on the week's page and together on their own page.
- The book is not medical advice.

## License

MIT, see [LICENSE](LICENSE). Use it, change it and pass it on.
