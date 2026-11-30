# TypeScript Testing

Read this reference whenever writing, reviewing, or shaping TypeScript tests.

## Selection: Test Authored Risk

Tests protect behavior the project introduces and could regress. They do not prove that JavaScript, TypeScript, a framework, a dependency, a protocol, or a documented third-party endpoint behaves as advertised.

- Test project-owned decisions: transformations, branching, validation, state transitions, argument mapping, error translation, and orchestration.
- At an integration boundary, test only the mapping or policy authored locally. Do not duplicate a provider's conformance suite or test a well-known endpoint itself.
- Do not test passthrough behavior already guaranteed by promises, the runtime, or a dependency unless project code can alter it.
- Do not test what is self-verifying. A miswired config or schema announces itself at boot — the app refuses to start, the validator rejects the input. Config files, env-to-options mappings, and schema definitions carry no authored risk beyond what startup already proves, so they ship without test files.
- Before adding a case, name the plausible regression in authored behavior. If there is none, omit the test.
- Coverage is a signal, not a goal. Do not chase 100% or gate on a percentage; target consequential branches and behaviors that could otherwise leak through CI.

## Test Organization

Tests live next to the code they cover (colocation) — `foo.ts` ships with `foo.test.ts` in the same directory. The test filename mirrors the source filename plus `.test` before the extension. Hook files use `useThing.test.ts`; component files use `SomeComponent.test.tsx`.

### Structure

- One `describe` block per unit (function, class, module-level behavior), named after the unit under test.
- Use nested `describe` blocks only for distinct sub-behaviors worth labeling.
- Prefer behavior-named cases: `it("returns null when input is empty")`, not `it("test 1")`.
- Follow the repository's test-runner configuration and import conventions.

### Patterns

- Arrange, act, and assert should be obvious without comment headers.
- One logical assertion per case. Multiple `expect` calls are fine when they describe facets of the same behavior.
- Use the selected runner's test doubles, spies, and fake timers.
- Await asynchronous calls explicitly.
- Use fake timers for timeout, debounce, and retry behavior; do not introduce real waits.
- For component tests, prefer Testing Library or the rendering framework's equivalent. Test user-visible behavior, not implementation details.

### Avoid

- Do not test private helpers through reflection or `as any`; exercise them through the public surface.
- Do not reimplement production logic inside the assertion.
- Do not add a test whose only evidence is that a framework or built-in behaves according to its own contract.

## Configuration

- Share common test configuration across packages and keep package-specific settings local.
- Use V8 or Istanbul when a coverage report is useful and keep that choice consistent within the repository.
