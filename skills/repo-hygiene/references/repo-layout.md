# Repository Layout & Commit Conventions

Referenced from `SKILL.md` steps 2, 4, 6.

## Choosing the boundary

**Repo boundary = collaboration boundary.** Pick the smallest structure that matches how people actually need to see each other's changes.

| Shape | When it's right | What it costs |
| --- | --- | --- |
| **One repo per project** (default) | Projects don't need each other's history or atomic changes | More repos to manage; cross-project refactors need multiple PRs |
| **One shared company repo, many branches** | The org mandates a single repo; teammates work on related things | Unrelated work appears in every status list — gate with ignore rules, stage deliberately |
| **Monorepo (one repo, many products)** | Real shared dependencies, atomic cross-project changes, and a tooling investment (task runner, affected-targets CI, CODEOWNERS) | Without that tooling it degrades into a dumping ground; don't imitate this to "simplify" |
| **Personal repo + company repo** | Your knowledge base, notes, prompts, scratch work | Two remotes; personal content never leaks into company history |

If you don't own the repository (typical company case), you cannot move the boundary. Then the goal is different: **make your slice of it behave like a clean repo** — gate non-collaboration paths, stage per intent, keep branches short-lived.

## Where personal folders belong

Folders like `memory/`, `context/`, `notes/`, `scratch/`, `prompts/`, `skills/`, `artifacts/`, `exports/` are personal working material, not collaboration output. They show up in status lists and make every repo feel dirty.

Two questions settle each one:

- **Would I want to roll it back if it broke?** (needs history)
- **Does anyone else need to see it?** (needs sharing)

Both yes → belongs tracked in the repo, alongside the project it serves.
Neither → belongs **outside** the repository directory entirely, or at minimum gated (see `gitignore-decision.md`).

Personal-but-versioned material (your notes, your knowledge base) fits a **separate repository under your own account, private**, and a personal taxonomy such as PARA (Projects / Areas / Resources / Archives) to organize it. Git gives it history; the taxonomy gives it location; the company repo gives it nothing. Keeping the two apart means a company exit, an audit, or a permission change never touches personal material — and vice versa.

Practical split:

```
~/work/company-repo/          # shared: tracked project deliverables only
~/vault/personal/             # private: PARA or similar, own git repo if wanted
```

## Repository door sign: README.md

Every repo gets a README at the root. Its job is to answer the first three questions a stranger has, in about five lines:

```markdown
# <name>

What this is: <one sentence>
Status: <active | maintenance | archived>

## Layout
- `project-a/` — <what it is, who owns it>
- `project-b/` — <what it is, who owns it>
- `docs/` — <where decisions are recorded>

## Working here
Branch per task (`update/<what>`, `fix/<what>`), merge via Pull Request.
Questions: <owner / channel>
```

In a large shared repo this is the highest-leverage tidy-up available: it tells people which folders are the "real" ones without moving a single file.

## Commit message conventions

Prefix + short imperative description. The log then reads like a changelog, and reviewers can filter by kind.

| Prefix | Meaning | Example |
| --- | --- | --- |
| `feat:` | New capability | `feat: add CSV export to report page` |
| `fix:` | Bug fix | `fix: correct date offset in weekly rollup` |
| `docs:` | Documentation, including prompts/READMEs | `docs: update project A handoff notes` |
| `refactor:` | Structure change, same behavior | `refactor: extract pricing calc into helper` |
| `test:` | Adding/repairing tests | `test: cover empty-input case` |
| `chore:` | Tooling, config, housekeeping | `chore: add .gitignore for local scratch dirs` |
| `perf:` | Performance-only change | `perf: batch queries in export` |
| `revert:` | Undoing a prior commit | `revert: "feat: add autosave"` |

Optional scope in parentheses: `fix(auth): reject expired tokens`.

Rules that hold up in practice:

- One commit = one intent. Mixed "docs + refactor + formatting" commits are unreviewable and unrevertable.
- Subject ≤ ~72 characters; say *what changed*, not *that* something changed. Avoid `update`, `wip`, `misc`, `final`, `fixes`.
- Body when the reason isn't obvious: why, constraints, and what was considered and rejected.
- Frequency: commit at each meaningful stopping point rather than once per week. Small commits make "share only this change" and "roll back that change" both possible.

## Branch conventions

- Naming: `update/<what>`, `feature/<what>`, `fix/<what>`, `<name>/<experiment>`. Hyphens or slashes, never spaces.
- Lifetime: create → work → commit → merge → delete. Branches are drafts, not archives.
- Shared branches (`main`/`master`): no direct development; changes arrive via PR so the diff is reviewed.
- Before switching branches, clear the working tree (`commit` or `git stash`) so unfinished work doesn't bleed across timelines.

## VS Code UI map

For people who never open a terminal — every step above has a click path:

| Task | Where |
| --- | --- |
| Open version control | Left activity bar branch icon; `⌃⇧G` / `Ctrl+Shift+G` |
| See / switch / create branch | Branch name in bottom-left status bar |
| Stage only selected files | Hover a file in **Changes** → `+` (moves to Staged Changes) |
| Discard a local change | Hover → ↩︎ (destructive; not in history) |
| Commit | Message box → Commit |
| Push / sync | Sync Changes button |
| Merge | Command palette → `Git: Merge Branch…` |
| Delete branch | Command palette → `Git: Delete Branch…` |
| Stash unfinished work | Command palette → `Git: Stash` / `Git: Pop Stash` |
| Who changed this line | GitLens extension (install from Extensions view) |

The panel's Changes list is a **candidate roster**, not a queue. Items stay local until staged and committed — which is precisely the mechanism for "share only this one file".
