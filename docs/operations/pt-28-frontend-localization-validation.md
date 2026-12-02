# PT-28 frontend localization validation

Maintainer acceptance evidence recorded on 2026-12-02 for the web and mobile
localization change. Contributor implementation guidance lives in
[Internals](../../apps/docs/content/internals/localization.mdx).

| Check                                            | Result                                                                                                                                         |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Web and mobile TypeScript checks                 | Passed via `pnpm turbo run typecheck --filter=@panteon/web --filter=@panteon/mobile`.                                                          |
| Web, mobile, and documentation production builds | Passed via `pnpm turbo run build --filter=@panteon/web --filter=@panteon/mobile --filter=@panteon/docs`.                                       |
| Web production SSR                               | HTTP 200; response HTML contains `lang="en"`, the Panteon heading, and the English home-screen tagline.                                        |
| Mobile production output                         | HTTP 200; relative application script paths resolve, and the static bundle contains the English catalog with build-time macro imports removed. |
| Documentation audience                           | Localization implementation detail is confined to Internals; published operator guides contain no Lingui wiring detail.                        |
| Catalog generation                               | Each application extracted its home-screen tagline into its English catalog.                                                                   |

No new automated tests were added. Browser-based hydration and visual checks
could not run because the browser access host was unavailable. The HTTP and
artifact checks above do not establish browser hydration behavior or native
Capacitor execution.

Builds emitted non-blocking warnings for frontend bundle size, documentation
Turbo output discovery, and the documentation update-notification cache. No
application source fixes were required by the checks above.
