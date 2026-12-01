#!/usr/bin/env bash
set -euo pipefail

echo "Running pre-push checks..."

# 1. Delegate to turbo (including TanStack root tree regeneration)
echo "→ Running turbo pre-push..."
pnpm turbo run pre-push

# 2. Check for uncommitted tracked changes
# This must happen AFTER turbo pre-push because regeneration might modify the worktree
if [[ -n $(git status --porcelain | grep -v '^??') ]]; then
  echo "Error: You have uncommitted tracked changes (possibly from regeneration). Please commit or stash them before pushing."
  git status --porcelain | grep -v '^??'
  exit 1
fi

echo "✓ Pre-push checks passed."
