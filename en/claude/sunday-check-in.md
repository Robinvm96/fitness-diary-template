# Prompt for the Sunday check-in with Claude

Use this text as a scheduled task in Claude (for example every Sunday at 9 am),
or paste it by hand into a new Claude Code session in this folder.

---

It's Sunday, time for my weekly check-in in the fitness diary.

1. Read CLAUDE.md and the newest folder under my-data/weeks/ so you know where I stand.
2. Create the folder my-data/weeks/<today's date>/ and tell me to put front.jpg and side.jpg there. Don't open the photos.
3. Ask me for the week's values (Sunday to Saturday) as described in CLAUDE.md. Better in two or three blocks than all at once.
4. Write my-data/weeks/<date>/check-in.md in the format of templates/check-in.md.
5. Run `python tools/build_book.py`.
6. Sum up the week in three or four sentences: what went well, what the focus for next week is, and whether a small challenge fits. Friendly, honest, not judgmental.
