#!/usr/bin/env bash
# repo_audit.sh — read-only Git repository audit (repo-hygiene skill).
#
# Prints the facts needed to decide repository boundaries and staging scope:
# remote + protocol, branches, what is tracked vs untracked vs ignored,
# likely-personal folders, oversized files, secret-looking files, and sync state.
#
# It makes no changes: no writes, no network, no state mutation.
# Usage: scripts/repo_audit.sh [path-inside-a-repo]

set -uo pipefail

if ! command -v git >/dev/null 2>&1; then
  echo "git not found on PATH. Use the GUI instead (VS Code Source Control panel)."
  exit 1
fi

ROOT="$(git -C "${1:-.}" rev-parse --show-toplevel 2>/dev/null)"
if [ -z "$ROOT" ]; then
  echo "Not inside a Git repository: ${1:-$PWD}"
  echo "Fix: cd into a repo, or decide whether this folder should be one at all."
  exit 1
fi

cd "$ROOT" || exit 1
section() { printf '\n=== %s ===\n' "$1"; }

printf 'Repository: %s\n' "$ROOT"

section "REMOTE (how this repo reaches the cloud)"
if git remote -v 2>/dev/null | grep -q .; then
  git remote -v | sed 's/^/  /'
  FIRST_URL="$(git remote get-url origin 2>/dev/null)"
  case "$FIRST_URL" in
    git@*|ssh://*)
      echo "  Protocol: SSH (port 22). Enterprise/bank firewalls often block this."
      echo "  If pushes fail: git remote set-url origin https://<host>/<path>.git" ;;
    https://*|http://*)
      echo "  Protocol: HTTPS (port 443). Usually the one that survives a firewall." ;;
    "")
      echo "  Remote named 'origin' not found — other remote names above." ;;
    *)
      echo "  Protocol: unrecognized URL form above." ;;
  esac
else
  echo "  No remote configured. Nothing here is backed up or shared yet."
fi

section "BRANCHES"
CUR="$(git branch --show-current 2>/dev/null)"
echo "  Current: ${CUR:-DETACHED}"
echo "  Local:";  git branch --format='    %(refname:short)' 2>/dev/null
echo "  Remote:"; git branch -r --format='    %(refname:short)' 2>/dev/null | head -20
LOCAL_COUNT="$(git for-each-ref --format=x refs/heads | wc -l | tr -d ' ')"
if [ "${LOCAL_COUNT:-0}" -gt 8 ]; then
  echo "  Note: $LOCAL_COUNT local branches. Branches are disposable drafts — delete merged ones."
fi

section "SYNC STATE (what a push would send)"
if git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
  COUNTS="$(git rev-list --left-right --count '@{u}...HEAD' 2>/dev/null)"
  BEHIND=$(echo "$COUNTS" | awk '{print $1}'); AHEAD=$(echo "$COUNTS" | awk '{print $2}')
  echo "  Ahead of upstream: ${AHEAD:-?} commit(s)   Behind: ${BEHIND:-?} commit(s)"
  [ "${AHEAD:-0}" -gt 0 ] && git log --oneline '@{u}..HEAD' | sed 's/^/    /'
  [ "${BEHIND:-0}" -gt 0 ] && echo "  Pull (or pull --rebase) before pushing."
else
  echo "  Current branch has no upstream — first push needs: git push -u origin ${CUR:-<branch>}"
fi

section "WORKING TREE (dirty is normal; this is a candidate list, not a to-do)"
git status --porcelain | awk '{print substr($0,1,2)}' | sort | uniq -c | \
  awk '{printf "  %s %s\n", $1, $2}'
echo "  Legend: M modified  A added  D deleted  ?? untracked  !! ignored"

section "WHAT GIT ACTUALLY TRACKS (top-level)"
git ls-files | cut -d/ -f1 | sort | uniq -c | sort -rn | head -25 | sed 's/^/ /'
TRACKED_TOTAL="$(git ls-files | wc -l | tr -d ' ')"
echo "  Tracked files: $TRACKED_TOTAL"

section "UNTRACKED TOP-LEVEL PATHS (your real noise source)"
git ls-files --others --exclude-standard | cut -d/ -f1 | sort | uniq -c | sort -rn | head -25 | sed 's/^/ /'

section "IGNORED TOP-LEVEL PATHS (already gated)"
git status --porcelain --ignored | awk '$1=="!!"{print $2}' | cut -d/ -f1 | sort | uniq -c | sort -rn | head -15 | sed 's/^/ /'

section "BOUNDARY HINTS"
if [ -f .gitignore ]; then
  G="$(grep -cEv '^[[:space:]]*(#|$)' .gitignore 2>/dev/null || true)"
  G="${G//[!0-9]/}"
  echo "  .gitignore present (${G:-0} active rule(s))."
else
  echo "  No .gitignore. Personal/build output is probably showing up as untracked noise."
fi
if [ -f .git/info/exclude ]; then
  N="$(grep -cEv '^[[:space:]]*(#|$)' .git/info/exclude 2>/dev/null || true)"
  N="${N//[!0-9]/}"
  if [ -n "$N" ] && [ "$N" -gt 0 ]; then
    echo "  .git/info/exclude has $N local-only rule(s) (not shared with team)."
  fi
fi
# Personal-knowledge and tooling folders that usually should not live in a shared repo.
git ls-files | cut -d/ -f1 | sort -u | grep -iE '^(memory|memories|context|notes|scratch|tmp|temp|vault|personal|private|skills?|prompts?|drafts?|archive[s]?|exports?|legacy|backup[s]?)$' | \
  sed 's/^/  tracked, looks personal: /'
git ls-files --others --exclude-standard | cut -d/ -f1 | sort -u | grep -iE '^(memory|memories|context|notes|scratch|tmp|temp|vault|personal|private|drafts?|archive[s]?|exports?|legacy|backup[s]?)$' | \
  sed 's/^/  untracked, gate it:     /'
git ls-files | awk -F/ 'NF>2{print $1"/"$2}' | sort | uniq -c | sort -rn | head -8 | \
  sed 's/^/  tracked cluster: /'

section "SIZE & SAFETY SWEEP"
echo "  .git directory: $(du -sh .git 2>/dev/null | awk '{print $1}')"
find . -path ./.git -prune -o -type f -size +20M -print 2>/dev/null | head -10 | \
  sed 's/^/  large file (>20M, consider LFS or ignore): /'
git ls-files | grep -iE '(^|/)(\.env(\..*)?|.*\.(pem|key|p12|pfx)|id_rsa.*|.*credential.*|secrets?\..*|.*\.secret)$' | \
  head -10 | sed 's/^/  SECRET-LIKE, tracked (rotate if real): /'
git ls-files --others --exclude-standard | grep -iE '(^|/)(\.env(\..*)?|.*\.(pem|key|p12|pfx)|id_rsa.*|.*credential.*)$' | \
  head -10 | sed 's/^/  SECRET-LIKE, untracked (do not stage): /'
[ -f README.md ] || echo "  No README.md at repo root — teammates have no door sign."

section "AUTHOR IDENTITY (what GitHub attributes commits to)"
echo "  user.name : $(git config user.name || echo '<unset>')"
echo "  user.email: $(git config user.email || echo '<unset>')"
echo "  Commits count toward your GitHub profile only when user.email matches an email"
echo "  verified on that account, and only after they are pushed."
git log -5 --pretty='  %h %an <%ae> %ad %s' --date=short 2>/dev/null

section "SUGGESTED NEXT STEPS"
cat <<'EOF'
  1. For each top-level path: would I roll it back if it broke? does anyone need it?
     Both yes -> keep tracked. Neither -> gate it (see gitignore-decision.md).
  2. If a personal folder is already tracked, un-tracking it changes teammates' checkouts.
     Confirm with them; for your own local-only gate use .git/info/exclude.
  3. Share only one change? Stage just those files: git add <file> && git diff --cached --stat.
  4. Never move or rename folders teammates depend on to "tidy up".
EOF
