# Instructions for AI agents

Before starting work, pull the latest changes from the tracked upstream with `git pull --ff-only`. Preserve local edits if the pull cannot fast-forward.

This repository holds the draft of the Korean book 『대동강 물을 판 사람들』 (Selling the River).

**Before writing or editing any part of the book, read [`WRITING_GUIDE.md`](WRITING_GUIDE.md) in full and follow it.** The single most important rule: never write a story without its core — every story must show what was priced and how the money came in, with a worked number example. Check your work against section 5 of the guide, and record any new author feedback in section 6 as a rule.

- Manuscript: `manuscript/*.md` (one file per chapter; Korean book prose in ~다 style).
- After editing, rebuild the web book with `python3 tools/build.py` (needs the `markdown` package) and commit `index.html` together with the changed chapters.
- Do not add internal 집필 메모 (fact-check notes) to this public repository.
