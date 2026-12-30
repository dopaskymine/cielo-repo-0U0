# Gating Files Out of Git

Referenced from `SKILL.md` step 3. Git offers four ways to make it ignore something. The difference is **who else is affected** — pick the narrowest gate that solves the problem.

## Choosing a gate

| Mechanism | Where it lives | Who it affects | Use when |
| --- | --- | --- | --- |
| **`.gitignore`** | Repo root / subdirs, **committed** | Everyone who clones or pulls the repo | The whole team should never track this kind of path (build output, deps, OS junk) |
| **`.git/info/exclude`** | Inside your `.git/`, **never pushed** | Only your local clone | You want your own folders out of sight but must not change a shared file — the usual answer in a company repo you don't own |
| **Global core.excludesFile** | Your machine config | Every repo on your machine | Personal habits: editors' temp files, `.DS_Store`, your own scratch naming |
| **Move it out of the repo** | Filesystem | Only you, plus nothing else | The content was never meant for this repo (personal knowledge base, exports, downloads) |
| **`git update-index --skip-worktree <file>`** | Local index bit | Only your clone | A tracked config file you must edit locally without ever committing it (`assume-unchanged` is the weaker variant — prefer skip-worktree) |

Precedence note: an explicit `git add` of an ignored path fails unless forced with `-f`. Ignored-but-tracked files stay tracked (see the trap below).

## The classic trap

**`.gitignore` does nothing to files Git already tracks.** Adding `logs/` to `.gitignore` when `logs/app.log` is committed changes nothing — it keeps showing up in Changes. Un-track first:

```bash
git rm -r --cached logs/         # removes from index, keeps files on disk
echo "logs/" >> .gitignore
git commit -m "chore: stop tracking local logs"
```

Confirm the ignore actually applies:

```bash
git check-ignore -v path/to/file   # prints the matching rule and its source file
```

`-r` on `git rm --cached` is for directories; drop `--cached` only if deleting the files for real is intended.

## What belongs in which category

**Ignore (team-wide):** build and package output (`dist/`, `build/`, `target/`, `out/`), dependency folders (`node_modules/`, `.venv/`, `__pycache__/`), caches and logs, editor state (`.idea/`, `.vscode/` unless deliberately shared), OS junk (`.DS_Store`, `Thumbs.db`), local env files (`.env.local`).

**Never ignore, never commit:** files whose *presence* matters but content is machine-local — commit `.env.example` with placeholder keys and ignore `.env`.

**Never commit at all:** credentials, private keys, tokens, customer data. Ignoring them after a commit is not remediation — see below.

**Do not ignore to hide work you're ashamed of.** If a folder keeps being noise, the right question is the two-question test in `SKILL.md`, not a cleverer pattern.

## Starter `.gitignore` for a mixed document/project repo

```gitignore
# --- OS ---
.DS_Store
Thumbs.db

# --- editors ---
.idea/
*.swp

# --- local/personal working areas (adjust to your layout) ---
scratch/
tmp/
exports/
*.local.md

# --- secrets & machine-local config ---
.env
.env.local
*.pem
*.key

# --- build output / dependencies (add what your stack produces) ---
dist/
build/
node_modules/
__pycache__/

# --- large binaries, if not using Git LFS ---
*.zip
media/raw/
```

Keep comments sparse but present, and group by intent: a future reader needs to know *why* a path is excluded, and that's cheaper to write now than to deduce in six months. For language-specific templates, github/gitignore is the reference collection.

## Secrets already committed

`git rm` and a new commit do **not** remove history — the old commit still contains the secret, and anything pushed to a remote is already exposed.

1. **Rotate the credential** first. That is the actual fix.
2. Then remove it from the working tree and ignore the path.
3. Purging history (`filter-repo`, force-push) rewrites shared commits: it needs everyone's agreement and coordination, so flag it rather than doing it. For a repo with real exposure, escalate to whoever owns it.

## Large files

Big binaries make every clone and every fetch heavier forever, and Git can't diff them. Options, in order of preference: move them outside the repo, use Git LFS (`git lfs track "*.psd"`), or ignore them. Anything in the tens-of-megabytes range that's already committed is worth an explicit decision rather than inertia.

## Verifying the gate worked

```bash
git status --short              # noise list should shrink
git ls-files | grep <path>      # empty output = no longer tracked
git check-ignore -v <path>      # shows which rule gates it
```

`git ls-files --others --exclude-standard` lists what Git currently sees as untracked-and-not-gated — the true remaining candidate list.
