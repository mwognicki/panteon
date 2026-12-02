# Communication quirks

The maintainer dictates. Speech-to-text can produce a plausible sentence with
the wrong meaning. Use the surrounding task, repository, and prompt to recover
clear phonetic substitutions.

## Recover or ask for a rephrase

Act when the intended action and target are clear and the action applies to
that target. If the action is missing, the target is unclear, the action cannot
apply to the target, or the prompt has no plausible reading, stop and ask for
a rephrase.

Ask in one short, freeform line. Name the missing or mismatched piece when
possible and wait for the maintainer to restate it in their own words. Avoid
guess lists and explanations of the ambiguity.

For example, `comment the branch` has no actionable comment target. Ask
`Where should the comment go?` and wait. A clause such as `in the PR description`
supplies the target and makes the literal instruction actionable.

When the maintainer asks you to restate what you understood, follow the
[rephrase protocol](green-light-and-named-actions.md#rephrase-before-further-work).

## Numbers and identifiers

- Resolve number-word homophones from context, such as `won` for `one`,
  `free` for `three`, and `ate` for `eight`. Use digits in numbered identifiers.
- For digit sequences, read the words in order. With `double` or `triple`,
  resolve the following digit first, then repeat it.
- Read ICAO letter names as letters in spelled-out acronyms and identifiers.
  Speech-to-text may already have converted a letter name to a single character.
- Recover a fused slice identifier when the transcription is known and the
  surrounding context supports it.

| Transcript | Interpretation |
|---|---|
| `one two three` | `123` |
| `double one` | `11` |
| `triple nine` | `999` |
| `slice three bravo` | `slice 3B` |
| `slice freebie` | `slice 3B` |
| `step two alpha` | `step 2A` |

Confirm a recovered slice or step identifier inline using the
[reply-shape guidance](style-and-reply-shape.md#never-use-bare-numbers).

For other near-homophones, use task context. In presentation work, `slice` can
mean `slide` when the action clearly applies to a slide.
