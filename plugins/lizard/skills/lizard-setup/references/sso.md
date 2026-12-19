# Single sign-on

Access is by team. Each team is granted connections (read, or read and write). Each member has a role: `reader`, `editor` (can write where the team can) or `manager` (manages the team). Admins are members of the built-in `admin` team.

## Sign-in modes

| `LIZARD_AUTH_MODE` | Sign-in                                             | Team membership                                       |
| ------------------ | --------------------------------------------------- | ----------------------------------------------------- |
| `password`         | Email and password; first visitor creates the admin | Managed in Lizard                                     |
| `sso`              | `/login` goes straight to the provider              | From the `roles` claim, read-only in Lizard           |
| `hybrid`           | Password form plus "Continue with …"                | SSO users from the provider, password users in Lizard |

Default: `password`, or `sso` when `LIZARD_SSO_URL` is set. A contradictory pair stops startup.

## Configuration

```text
LIZARD_SSO_URL=https://CLIENT_ID:CLIENT_SECRET@<issuer>?name=Keycloak&domain=acme.io
LIZARD_PUBLIC_URL=https://lizard.acme.io
LIZARD_COOKIE_SECURE=true
```

- The part after `@` is the issuer; it must serve `<issuer>/.well-known/openid-configuration`. HTTPS is required except for localhost.
- `name` labels the button (default "SSO"); `domain` restricts email domains (repeatable); `scope` overrides `openid email profile`.
- Percent-encode `@ : / ? # %` in the client id and secret.
- Register `<Lizard URL>/api/auth/sso/callback` as the redirect URI. Lizard derives its URL from `X-Forwarded-Proto`/`X-Forwarded-Host` unless `LIZARD_PUBLIC_URL` is set.
- Sessions last `LIZARD_SSO_SESSION_TTL_DAYS` (default `1`); password sessions `LIZARD_PASSWORD_SESSION_TTL_DAYS` (default `30`).

## The `roles` claim

The ID token must carry `roles`, an array of strings, re-applied at every sign-in:

| Value                                                 | Result                            |
| ----------------------------------------------------- | --------------------------------- |
| `admin`                                               | Member of the `admin` team        |
| `finance:reader`, `finance:editor`, `finance:manager` | The `finance` team with that role |

- Team names and roles match exactly, case included, using the team's name (its identifier), not its label.
- Anything else is ignored and logged: a team without a role, an unknown role, a team that doesn't exist.
- Memberships are replaced with exactly what the claim says, including removal from `admin`.
- A sign-in matching no team is refused. If the claim is missing altogether, existing memberships are kept.
- Roles are read only at sign-in; disable a user in Lizard to cut access immediately.

## Providers

**Microsoft Entra ID**: issuer `https://login.microsoftonline.com/<tenant-id>/v2.0`; keep `/v2.0`, or Entra serves v1 metadata whose issuer doesn't match. Define app roles (`admin`, `finance:reader`, …) on the app registration, assign them under Enterprise applications → Users and groups, and enable the optional `email` claim.

```text
LIZARD_SSO_URL=https://<application-id>:<secret-value>@login.microsoftonline.com/<tenant-id>/v2.0?name=Microsoft
```

**Okta**: issuer `https://<org>.okta.com/oauth2/default`. Add a `roles` claim to the authorization server and include it in the ID token.

**Keycloak**: issuer `https://<host>/realms/<realm>`. Create client roles on the Lizard client, then add a User Client Role mapper under Client scopes → `<client>-dedicated` with token claim name `roles`, multivalued, **Add to ID token** on. Verify under Client scopes → Evaluate → Generated ID token.

**Google**: its OIDC never sends roles or groups, so it can't drive team membership alone.

## Account rules

- Unverified emails are refused; linking to an existing account requires `email_verified: true`.
- In `sso` mode, creating users, setting passwords and first-run setup are off.
- Failed sign-ins log `SSO callback failed` with the step, issuer, redirect URI, provider error and a likely fix. `invalid_grant` usually means the registered redirect URI doesn't exactly match the logged `redirectUri`.
