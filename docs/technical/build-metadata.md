# Build metadata

The delivery policy and compatibility rationale are recorded in [ADR 0005](../adr/0005-development-builds-and-client-compatibility.md).

`scripts/build-metadata.ts` generates JSON with `version` and `sourceSha`. The version is `0.0.0-dev.N`; `sourceSha` is the full lowercase Git commit SHA.

Supply `PANTEON_BUILD_NUMBER` and `PANTEON_SOURCE_SHA` to all application builds in a delivery run. GitHub Actions defaults to `GITHUB_RUN_NUMBER` and `GITHUB_SHA`, so retry attempts retain the run's version. The build number belongs to the delivery workflow: keep its identity stable rather than introducing independent counters for each application. A new run receives a new number even for the same source commit.

Both inputs must be present together. Build numbers are positive integers without leading zeros. CI requires metadata; local builds without either input use `0.0.0-dev.0` and `local`. No package manifests are rewritten by version generation.

Each application's Turbo `build` task depends on the root `build-metadata` task. Run builds through `pnpm turbo run build --filter=@panteon/<app>` to generate metadata before compilation; application package scripts invoke only their local build tool. Gateway includes `build-metadata.json` alongside its compiled application via Nest assets. Web includes it in Nitro's `.output/public`; mobile copies it into `dist/`. Clients can read the bundled asset without consulting an independently deployed gateway. The gateway GraphQL query consuming this metadata is tracked separately in PT-22.

`pnpm build:metadata` prints the same JSON for workflow use. Container builds must receive the same input pair, since their build context does not need GitHub workflow environment variables. Turbo includes the metadata inputs and generator source in its cache keys so builds cannot reuse outputs from a different version or source SHA.
