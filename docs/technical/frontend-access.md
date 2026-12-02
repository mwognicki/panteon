# Frontend access to the gateway

## Request boundaries

| Request path | Browser origin boundary | Credential handling |
|---|---|---|
| Web browser → web `/api/graphql` | Same-origin; no CORS grant needed | The web transport uses `credentials: "same-origin"` and supplies bearer authorization explicitly |
| Nitro proxy → gateway `/graphql` | Server-to-server; browser CORS does not apply | The proxy forwards bearer authorization; it does not forward request cookies or upstream `Set-Cookie` headers |
| Browser or mobile WebView → gateway `/graphql` | Cross-origin when the client's scheme, hostname, or port differs | Requires an explicitly configured origin and permitted request method and headers; cross-origin cookies require a separate opt-in |
| Native HTTP client → gateway | Outside browser CORS enforcement | Gateway authentication still applies; the mobile transport and credential mode remain separate decisions |

The web endpoint accepts GraphQL JSON over POST. Changing the gateway's internal
address does not change the browser's request origin.

The mobile application has no selected API transport or credential mode. Its
packaged WebView origin must be established from its eventual native
configuration, rather than inferred from the static Vite asset base. Gateway
configuration supports exact custom-scheme origins without pre-authorizing a
particular mobile origin.

## CORS ownership

The gateway owns CORS at its NestJS HTTP boundary, scoped to `/graphql` and its
trailing-slash form. Nest's CORS middleware performs origin matching, response
header generation, and preflight handling before GraphQL authentication. Other
gateway endpoints and the web proxy receive no cross-origin grants. Deployments
should not add a competing CORS policy in front of this application policy.

Installers control origins, methods, allowed request headers, exposed response
headers, cookie credentials, and preflight caching through gateway environment
settings. The authoritative settings, defaults, validation rules, and deployment
examples live in the
[gateway configuration guide](../../apps/docs/content/gateway/configuration.mdx#cors).

The origin allowlist restricts which browser origins may read responses. It is
not an authentication mechanism or a guarantee that a rejected browser request
never reaches a handler. Requests without an `Origin` header remain usable by
the Nitro proxy and other non-browser clients, subject to normal authentication.
Apollo's CSRF prevention remains enabled.

## Future cookie authentication

Keep the web browser on the same-origin proxy path when introducing cookie
authentication. That migration must define request-cookie forwarding, upstream
`Set-Cookie` handling, cookie attributes, and CSRF protection at the web boundary.
The proxy currently parses incoming JSON and constructs a new JSON request, so
the gateway cannot infer whether the original browser request was preflighted.
The proxy must enforce the chosen content-type and origin/CSRF policy before
forwarding ambient authentication credentials.

Direct cross-origin cookie clients additionally need explicit origin permission,
gateway credential opt-in, the client's `credentials: "include"` mode, and
compatible cookie and browser privacy settings. CORS approval cannot override
SameSite restrictions or third-party cookie blocking. The mobile credential
choice requires its own platform assessment.

This CORS configuration does not introduce cookie authentication, extend the web
proxy to cross-origin callers, or select a mobile transport.
