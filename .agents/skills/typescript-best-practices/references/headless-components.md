# Headless Components

UI components (React, Ink, anything with hooks) should be **headless** by default. A headless component renders content and fires typed callbacks for the events it cares about. It does not own transport, persistence, services, stores, or any external I/O.

- Components receive **plain data** as props (question text, options list, current value, etc.) and **callback functions** for events (`onSubmit`, `onChange`, `onCancel`).
- Components do **not** receive clients, stores, repositories, or service handles. The parent owns side effects and routes the callbacks into the right sink.
- This makes components trivially testable, trivially reusable in different contexts (a prompt used inside a TUI can also be used in a test harness or a future web surface), and avoids the "smart component" trap where business logic leaks into rendering code.
- Examples of the pattern: a question-prompt component that takes `{ question, options, onSubmit }` instead of `{ connection, runStore }`; a data table that takes `{ rows, onRowSelect }` instead of `{ repository }`; a modal that takes `{ title, onConfirm }` instead of `{ router }`.
- When a component genuinely needs to own state (typing into an input, focus management, animation timers), that state is internal and not exposed through props — only the events are.
- The corollary: **when a component grows side effects**, that is a signal to extract the side-effecting logic into the parent and pass it down as a callback. The component becomes dumb again.
- Exception: components that are deliberately the *integration point* for a context (e.g. an `AppRoot` that wires a store into a tree) may own transport. The rule applies to leaf and feature components, not to top-level composition roots.
