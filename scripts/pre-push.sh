#!/usr/bin/env bash
set -euo pipefail

echo "Running pre-push checks..."

# 1. Check for uncommitted tracked changes
# git status --porcelain lists all changes.
# We filter for tracked files (anything not starting with '??').
if [[ -n $(git status --porcelain | grep -v '^??') ]]; then
  echo "Error: You have uncommitted tracked changes. Please commit or stash them before pushing."
  git status --porcelain | grep -v '^??'
  exit 1
fi

# 2. Delegate to turbo
echo "→ Running turbo pre-push..."
pnpm turbo run pre-push

echo "✓ Pre-push checks passed."
