---
name: python-best-practices
description: Load when writing, reviewing, refactoring, analyzing, or researching Python code. Restates architecture rules in Python-idiomatic form; may override individual rules.
---

# Python Best Practices

Project-agnostic style and structure for Python work. Applies whenever Python is being written, reviewed, or refactored in a project where this skill is installed. Pair with the project's own `AGENTS.md` / `CLAUDE.md` for the local package layout and the project's settings surface.

## When To Use

Load this skill for any Python change that touches:

- public helpers re-exported from package `__init__.py` files
- domain logic, runtime configuration, persistence, transport, or tooling seams
- tests under the project's test directory
- environment setup, dependency manifests, or interpreter selection

If the project has a `deep-research` skill installed, follow it for any research-shaped work before applying the rules here. This skill assumes the architecture and the current state of the codebase are already known.

## Core Rules

### Preserve the public API

Anything re-exported from a top-level package `__init__.py` or a subpackage `__init__.py` is treated as stable unless the maintainer asks for a breaking change.

- Do not rename public symbols casually.
- Do not reorder positional arguments on public callables.
- Prefer additive changes through optional parameters, new helpers, or new exports.
- If a refactor is internal-only, keep the public call shape intact.

### Prefer small, typed helpers

The repo favors narrow functions and explicit types over large implicit flows.

- Add type hints on public functions and important internal seams.
- Prefer small helpers with one job over multi-mode functions with hidden branching.
- Use `dataclass(frozen=True)` value objects for small immutable domain values when the surrounding code models them that way.
- Use `pydantic` models (or equivalent) for structured external inputs: tool args, settings, payload contracts, anything crossing a trust boundary.

### Prefer classes over loose functions

Strong preference for **classes with methods** over dangling public or private functions at module level.

- Group related functions as methods on a class. Keeps related behavior encapsulated and the call shape stable across changes.
- Use `__init__` to enforce invariants and validate inputs at construction.
- Methods should operate on `self` state. Free functions are for truly standalone operations.
- Avoid module-level functions that share state or operate on the same data structures — those belong in a class.
- Private helpers (`_helper`) are acceptable as module-level only when they are reusable across multiple classes in the same module.

Example shape: `JwtHandle.issue()` and `JwtHandle.verify()` are methods on a `JwtHandle` class, not module-level `issue_jwt()` and `verify_jwt()` functions. The class is the unit; the methods are its verbs.

### Keep file size under control

Prefer files to stay under roughly 500 lines of code.

- For new files, this rule is binding.
- For edits to existing files still below that size, keep them below it if reasonably possible.
- For edits that would push a file past that size, split the work into smaller modules or helpers instead of letting the file grow casually.
- If a file lands at 502 or 505 lines after a change, that is still acceptable when the overage is minor or mostly comments, blank lines, or other low-density content.
- Treat the limit as a reasonable cap, not as a rigid hard stop.

For files that already exceed that limit before the current change:

- do not treat that alone as a reason to refactor
- do not proactively split or restructure them unless the maintainer explicitly asks
- keep the requested change focused unless the maintainer wants cleanup as part of the task

### Prefer the package pattern for files likely to grow large

When a file is expected to accumulate significant logic — because its domain is naturally broad, or because the maintainer has asked for an explicit split — prefer the **package pattern** (a directory with `__init__.py`) over a single flat module.

- Replace `<package>/foo.py` with `<package>/foo/__init__.py` plus focused sibling modules under that package directory.
- Use `__init__.py` to re-export the public surface so existing import paths stay stable.
- Keep `__init__.py` as lean as possible: **only re-exports**, no function or constant definitions (public or private). All logic lives in sibling modules.
- Apply this pattern when splitting an existing large file into smaller pieces, not only for greenfield work.

Underscore-prefixed sibling modules (e.g. `_schema.py`) are **not enforced** here. Use them carefully and only when the prefix will not break any existing import or tooling assumption.

### No shadowing of dependencies

A local module or package whose name matches a stdlib module, a transitive dependency, or another top-level package you also import creates an import-shadowing hazard. Python's import resolution will silently pick the local one for unqualified imports, and even when it does not, the next agent that reads the file will not know which `uuid` or `monggo` is meant. The user hit this exact shape recently: a local package named `monggo` (a misspelling of MongoDB) shadowing the third-party Mongo client that the same code also imported.

The rule is **the same in shape across all three language best-practices skills**: do not name a local unit identically to any stdlib unit, dependency, or sibling top-level package you also import. The fix is to rename the local one, not to qualify imports at every call site.

Bad name pairs to avoid by default. The local file or directory is the left column; the thing it shadows is the right column. These are illustrative, not exhaustive.

| Local name (do not use) | Shadowed unit | Common source |
|---|---|---|
| `uuid.py` / `uuid/` | stdlib `uuid` | stdlib |
| `json.py` / `json/` | stdlib `json` | stdlib |
| `typing.py` / `typing/` | stdlib `typing` | stdlib |
| `collections.py` / `collections/` | stdlib `collections` | stdlib |
| `asyncio.py` / `asyncio/` | stdlib `asyncio` | stdlib |
| `pathlib.py` / `pathlib/` | stdlib `pathlib` | stdlib |
| `monggo.py` / `monggo/` | local misspelling shadowing the third-party Mongo client (`pymongo`, `motor`, `mongoengine`) | user-hit case |
| `requests.py` / `requests/` | third-party `requests` (or local package shadowing the dependency) | dependency |
| `pydantic.py` / `pydantic/` | third-party `pydantic` | dependency |

How to fix:

- **Rename the local unit.** Suffix the disambiguating word: `_helpers`, `_internal`, `_local`, `_wrapper`, `_compat`, or a project-specific noun (`uuids.py` instead of `uuid.py`, `mongo_local.py` instead of `monggo.py`).
- **Delete the local unit when it is a thin wrapper or a placeholder.** A single-function re-export that exists only to be re-imported is almost always unnecessary; inline it at the call site and remove the file.
- **Do not paper over the shadowing with import aliases at every call site.** `from real_uuid import uuid4 as _uuid4` repeated across the codebase is a smell; rename the local module instead.

The fix is the rename or the delete, not the import alias.

### Validate inputs explicitly

Current code prefers clear early validation.

- Raise `TypeError` for wrong runtime object types.
- Raise `ValueError` for invalid values or impossible state.
- Keep error messages concrete enough for tests to target behavior.
- Validate at the boundary (transport frames, tool args, artifact loads, settings), then keep core logic straightforward.
- Persistence and tool failures must be **visible** — never silently produce a run that looks resumable when its state was not saved.

### Keep I/O seams injectable

Testability matters more here than clever abstraction.

- Prefer optional injected callables for network, model, and external I/O seams.
- Keep parsing, transformation, and routing logic separable from fetch, model invocation, and storage writes.
- Avoid introducing live network or live-model dependencies into tests when a seam can be mocked or injected.

### Route configuration through settings

Avoid scattered `os.getenv` access in feature code.

- Put runtime configuration behind the project's settings surface (a `Settings` class, a `pydantic-settings` model, or whatever the project already uses — check its `AGENTS.md` for the name).
- Keep feature modules dependent on settings values, not on raw environment lookups.
- Config is environment-driven (inference credentials, persistent-state location, queue endpoints, observability endpoints, etc.); prompt and tool-text overrides resolve from disk. Keep both behind the settings surface rather than reading the filesystem or env ad hoc in feature code.

### Use a project-local micromamba environment

This skill assumes Python is being run from a **project-local** micromamba environment, not from a shared global prefix.

**Rationale.** Per-project envs keep native-stack dependencies (CUDA, BLAS, FFI shims, anything with a `manylinux` wheel story) reproducible per repo, and let cleanup be a directory delete. A shared global env mixes native stacks across repos and turns one project's `numpy` upgrade into every project's problem.

**Fresh projects — set this up on day one.** When starting a new Python project, the first environment action is to create the env inside the project directory, not in `~/.micromamba/envs/`. The conventional layout is `.micromamba/envs/<env-name>/` at the repo root. The repo-local prefix travels with the repo; the global prefix does not.

**Existing projects that already use a global env.** Do not silently migrate them. The maintainer owns that decision; flag it in a slice retro and ask.

**Daily use.** When running Python from the shell in this project:

- Prefer `.micromamba/envs/<env-name>/bin/python` for direct Python invocations.
- Do not use bare `python ...` in shell commands for Python projects that follow this skill.
- Prefer explicit repo-local interpreter paths over assuming an activated environment.
- If a command example in older docs uses `python`, translate it to the micromamba-local interpreter before running it.

**Per-project isolation.** Do not point this project at a shared env-home micromamba prefix, and do not let other projects point at this project's env. Each project owns its `.micromamba/` directory.

### Keep agent and tool surfaces focused

When the project has agents, tools, or other pluggable surfaces, be selective.

- Give each agent only the tools it needs.
- Prefer explicit shared-tool opt-in over broad default registration.
- When agent-specific behavior grows, move it into a dedicated subpackage instead of hiding it in generic modules.
- Keep prompts and tool schemas concrete and operational.
- Keep domain logic separate from persistence, transport, and adapter layers — those boundaries are load-bearing for testing and for swapping implementations.

## Testing Patterns

Use `pytest` unless the maintainer asks for a different test framework.

- Add focused tests near the changed behavior, not broad integration coverage by default.
- Prefer deterministic unit tests with temporary directories, fixtures, and injected seams.
- Cover both success paths and boundary validation for new public behavior.
- Keep networked and model-dependent behavior mocked. When the test needs the *service's behavior* (upsert, retrieve, search, query parsing), prefer the most realistic seam that still avoids the network: in-process backends in :memory: mode, ephemeral test servers, fake services. Mock at the *call boundary* (patching the function the production code calls) only when the test asserts call shape or argument marshaling, not the service's actual behavior.
- Prefer shared fixtures and mocks under a project-level test support directory (often `tests/support/`, or `conftest.py`) over ad-hoc per-file patching when several tests need the same seam.

Run tests from **within the activated project env**, not through the bare `.micromamba/envs/<env-name>/bin/python` path, whenever a test depends on a native stack that only resolves its shared libraries after the env is activated. This is the one place the "prefer explicit interpreter paths" guidance above is overridden — activate first, then run `pytest`.

```bash
MAMBA_ROOT_PREFIX="$PWD/.micromamba" micromamba activate <env-name>

pytest tests/
pytest tests/test_settings.py
pytest tests/test_settings.py::test_specific_case
```

For test execution in this project:

- Use a focused `pytest tests/test_<module>.py` run for the file you changed.
- Use the full `pytest tests/` command when you need a broader regression check.
- Use `-k <expr>` to target a single case by name during iteration.
- Prefer the discover-style invocation (`pytest tests/`, `pytest tests/test_<module>.py`) over importing tests through their dotted path. Some test directory layouts are not importable as a package (no `__init__.py`, namespace packages, naming collisions with the project source), and the dotted-path form (`pytest tests.test_module::test_thing`) silently fails or collects nothing on those layouts. The discover form tolerates both layouts.

## Practical Defaults

When adding or changing Python code here:

1. Start from the smallest backward-compatible change.
2. Keep interfaces typed and explicit.
3. Extract pure helpers before adding branching to public entrypoints.
4. Add focused `pytest` coverage for the changed branch.
5. Preserve public exports unless asked not to.
6. Use a project-local micromamba env from day one; do not depend on a global env.

## Avoid

- breaking re-exported interfaces without approval
- broad tool registration for every agent
- ad-hoc environment access outside the settings surface
- hidden side effects in helpers that should stay pure
- silently swallowing persistence or tool failures
- introducing new framework-level patterns when existing stdlib or current project patterns already fit
- depending on a global micromamba env when a project-local one is the convention
- growing a single file past the 500-line soft cap when a split is the obvious move
- module-level functions that share state and would be cleaner as methods on a class
