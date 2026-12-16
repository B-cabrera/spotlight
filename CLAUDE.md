# Spotlight

See `README.md` for the repo layout and setup.

## Workflow

- Work on a branch, in small logical commits.
- Run `pnpm check` before every push.
- One PR per step, small enough to review in about 10 minutes. The description covers what changed, what to test in the simulator, and the risks.
- Never push to or merge into `main`. The owner merges.
- Answer review comments by pushing to the same branch.
- Stop and ask before Supabase migrations, dashboard settings, `.env` or secrets, new dependencies, or big design decisions.
- For anything bigger than a small fix, post a short plan before writing code.
