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

## Native validation and dependent fields

In 7.92.0, `validateField` calls `reportValidity()` when
`shouldUseNativeValidation` is enabled. Revalidating a registered `deps` field
can therefore move focus to that field while another input is being edited.
Use inline React Hook Form errors for dependent validation during typing when
the browser's native validity reporting would interrupt input.
