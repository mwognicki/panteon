# Backend Monorepo

- Package scripts execute their local tools; root pipeline scripts coordinate package tasks. Avoid recursive delegation back to the root pipeline.
- Development scripts reload changed code and report compilation failures.
- Production start scripts run built output.
- Keep backend symbols readable in production logs and stack traces when configuring builds.
- Applications are entrypoints, not importable dependencies. Shared functionality belongs in library packages with explicit public exports.
- Publish library runtime artifacts and declarations through the package's declared public surface.
- Document exported library APIs for consumers; keep implementation state out of API documentation.
- Workspace layout, build tools, and package managers are repository decisions recorded outside skills.
