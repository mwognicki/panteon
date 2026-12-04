# React Hook Form

## Explicit resets inherit configured options

In React Hook Form 7.92.0, `reset(values, options)` merges the form's
`resetOptions` before the explicit options. A form configured with
`keepDirtyValues: true` for background server updates therefore retains dirty
fields during an explicit reset unless the caller overrides that option.
After saving, use `reset(values, { keepDirtyValues: false, keepDirty: false })`
when the saved values should become the pristine baseline.

Source: the `reset` implementation in the
[published module](https://unpkg.com/react-hook-form@7.92.0/dist/index.esm.mjs).
