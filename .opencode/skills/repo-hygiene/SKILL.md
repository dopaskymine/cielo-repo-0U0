---
name: repo-hygiene
description: Decide what belongs in a Git repository, keep the working tree clean, and commit selectively so that a push carries exactly the intended change. Use whenever a repository feels messy or oversized — one folder holding many unrelated projects, a Changes list full of personal files, "dirty repo" warnings, confusion about whether a branch contains the whole repo, wanting to share only one file or subfolder with a teammate, writing or fixing .gitignore, adding a README, choosing commit message style, or setting up repo boundaries inside a single shared company repository. Also read this before recommending "just create a branch" or "just create another repo" as a fix for clutter.
license: MIT
metadata:
  author: jt
  version: "1.0.0"
  copilot-enabled-agents: claude,codex,opencode
---

# Repository Hygiene

Most "my Git is a mess" problems are not Git problems. They are **boundary** problems (too many unrelated things live in one repository) and **selection** problems (committing everything in the working tree instead of only the intended change). This skill fixes both, without restructuring a repository other people depend on.

## The model

Three objects, and two consequences that dissolve most confusion:

| Object | What it actually is | Consequence |
| --- | --- | --- |
| **Repository** | The whole tracked tree — one "ledger" | Git has no concept of "manage only this subfolder". Everything under the repo root is one unit of versioning. |
| **Commit** | A snapshot of what you *staged* | **Push transmits commits, never files or folders.** Anything uncommitted ("dirty") is invisible to teammates no matter how many times you push. Being dirty is normal, not an error. |
| **Branch** | A pointer to one timeline in the repo | A branch is not a container that can hold only some folders. Creating branches costs nothing and duplicates no files. |

Two rules that follow:

1. **You cannot isolate a subfolder with a branch. You can isolate a change by staging.** To share only one file: stage only that file, commit, push. The remote shows exactly that file changed; every other folder stays at its last committed state — it is *present*, not *new*.
2. **Teammates consume the diff, not the file tree.** On a branch or PR, people read the list of changed files. Folders that didn't change are background noise they never open. So "the whole repo is visible" is not the problem it feels like.

Because of these, fixing clutter means changing **what Git tracks** and **what you stage** — not adding branches.

## Workflow

### 1. Audit before touching anything

Run the bundled read-only audit; it prints repo shape, remote protocol, and where the noise comes from:

```bash
scripts/repo_audit.sh [path]
```

If Git isn't available (GUI-only users, VS Code), read the same facts from the Source Control panel: branch name in the status bar, the Changes list, and the number of entries there.

Ask yourself from the output: how many unrelated projects live here? Which top-level paths are modified/untracked but almost never belong in a commit? Is the remote reachable (HTTPS vs SSH — enterprise firewalls often block SSH's port 22)?

### 2. Decide the boundary

**Repo boundary = collaboration boundary.** The people who need to see each other's changes share a repository; everyone else belongs elsewhere.

The one-line test for any path:

> Would I want to roll this back if it broke? Does anyone else need to see it?

Both yes → track it. Neither → keep it out of Git entirely.

Ideal shape is one repository per project. When you can't get that (a single company-wide repo you don't own), don't fight it — push the boundary down into ignore rules and staging discipline. See `references/repo-layout.md`, which also covers how personal knowledge folders (memory / context / scratch / artifacts) relate to this boundary and why they usually shouldn't live inside a shared repo at all.

### 3. Gate the noise

Put the not-worth-sharing paths out of Git's sight. `references/gitignore-decision.md` covers which gate to use — team-wide `.gitignore`, local-only `.git/info/exclude` (the right answer when you can't or shouldn't change a shared file), global ignore, or physically moving the folder out of the repo.

Prefer gating **before** files get tracked. Un-tracking files a team already pulls has visible effects on their machines and needs a heads-up first.

### 4. Commit selectively

Stage per intent, not per working-tree state:

```bash
git add path/to/intended-file        # only what this change is about
git diff --cached --stat             # confirm what is about to be shared
git commit -m "docs: update project A handoff notes"
```

One commit = one intent. Use Conventional Commits prefixes (`feat:` `fix:` `docs:` `chore:` `refactor:` `test:`) so a log reads like a changelog; the table and examples are in `references/repo-layout.md`. This matters beyond tidiness: commit history is the artifact teammates and future-you actually read, and it is what activity metrics inspect — so each commit should correspond to a real, describable change.

### 5. Verify before pushing

```bash
git status --short                      # what is still local-only
git log --oneline @{u}..HEAD            # exactly what this push will send
git push
```

If `git log --oneline @{u}..HEAD` shows commits you didn't mean to send, stop and reassess before pushing. Pull (or `git pull --rebase`) before pushing when teammates share the branch.

### 6. Branch discipline

Branch per task, short-lived: create → work → commit → merge → delete. Branch naming `update/<what>`, `fix/<what>`, `<name>/<experiment>`. Accumulated old branches are the same clutter as untracked files, just harder to see.

## Safety rails

- **Don't rewrite shared history.** `reset --hard`, `rebase` on branches others pull, and `filter-branch`/`filter-repo` can destroy teammates' work. Require explicit confirmation naming the exact command.
- **Un-tracking is visible to others.** `git rm -r --cached <path>` plus a `.gitignore` entry keeps your local file, but the next teammate pull removes theirs from their working copy. Explain that before doing it in a shared repo.
- **Never commit secrets.** Check `git diff --cached` for tokens, keys, `.env` contents before committing. Anything already committed is exposed: rotate the credential, don't just delete the file.
- **Don't move or rename directories teammates depend on.** It produces path-change noise across the shared history for zero benefit. Gating with ignore rules achieves the same tidiness safely.
- **Keep history honest.** Don't fabricate, split, or backdate commits to inflate activity counts; mismatched commit timestamps and content are easy to spot and hard to explain.

## What to deliver

When asked to clean up a repository, answer in this order:

1. **Audit summary** — repo shape, how many unrelated projects live inside it, the loudest noise sources.
2. **Boundary table** — each top-level path marked `track` / `ignore-team` / `ignore-local` / `move-out`, with the reason from the two-question test.
3. **The exact change** — ignore rules to add, and the next commit plan (files to stage + message).
4. **Ask before executing** anything that teammates will see: un-tracking files, deleting branches, changing shared ignore files, pushing.

## References

- `references/repo-layout.md` — boundary patterns (per-project repo, shared company repo, monorepo caveats), personal-vs-shared folder separation, README template, commit prefix table, VS Code UI map for non-terminal users.
- `references/gitignore-decision.md` — choosing between `.gitignore`, `.git/info/exclude`, global ignore, and moving files out; starter template; safe un-tracking; secret handling; why ignore rules don't affect already-tracked files.
