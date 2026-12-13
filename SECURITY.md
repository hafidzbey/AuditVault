# Security Policy

## Supported versions

`main` is the only supported branch. Always run the latest commit when testing a fix.

## Reporting a vulnerability

Please do **not** open a public GitHub issue for security reports.

1. Use GitHub's [private vulnerability reporting](https://github.com/hafidzbey/AuditVault/security/advisories/new), or
2. Reach the maintainer through the contact links on the profile README.

Include: a description, reproduction steps, the affected endpoint or file, and your severity assessment. A minimal proof of concept is welcome.

## What to expect

- Acknowledgement within 3 business days.
- A status update within 7 days, followed by a fix or a documented mitigation.

## Scope

In scope: authentication and session handling, authorization on API routes, injection (SQL, command, XSS), SSRF, secrets handling, and the ingest API-key data plane where applicable.

Out of scope: scanner noise without a reproducible exploit, and issues requiring a compromised host or developer machine.

## Hardening notes

- No real credentials are committed; development uses ephemeral secrets that never land in the repository.
- CI runs typecheck, a production build, and unit tests on every push to `main`.
- Dependabot watches npm dependencies and GitHub Actions weekly.
