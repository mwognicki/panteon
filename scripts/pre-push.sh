#!/usr/bin/env bash
set -euo pipefail

echo "Running pre-push checks..."

# Fix lint across the entire monorepo via turbo
echo "→ Running lint --fix..."
pnpm turbo run lint -- --fix

# Typecheck across the entire monorepo via turbo
echo "→ Running typecheck..."
pnpm turbo run typecheck

echo "✓ Pre-push checks passed."
