# Nitro

The TanStack Start Vite integration imports `nitro/vite` from the `nitro` package, rather than `nitropack`.

The npm registry marks `nitro@3.0.0` deprecated; its `latest` tag resolves to `3.0.261103-rc`. The web application pins that release, whose Node engine requirement is `>=22.22.0`. Recheck the supported release before upgrading rather than assuming the unqualified `3.0.0` package is the supported stable option.

Sources: [Nitro npm metadata](https://registry.npmjs.org/nitro), [TanStack hosting](https://tanstack.com/start/latest/docs/framework/react/guide/hosting#nodejs--docker), [Nitro Vite integration](https://nitro.build/guide).
