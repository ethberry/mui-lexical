# 0001. Lexical is pinned to an exact version

Status: accepted
Date: 2026-12-07

## Context

Lexical changes incompatibly in minor and even patch releases, and so do our own packages (the user, 2026-12-07:
«Лексикал должен быть жестко задан, потому что он меняется. Он имеет привычку делать несовместимые изменения на
минорном патче, как и мы»). A version range would let an install pick up a Lexical release the editor was never built
and tested against.

The packages rule says a library with shared state (Lexical's editor state and node registry) is a peer with a range.
That rule would put the `@lexical/*` packages into `peerDependencies` with `^0.x` ranges. It was proposed on
2026-12-07 (mui-lexical#96) after a consumer got two copies of `lexical`, and rejected for the reason above.

## Decision

- Every `@lexical/*` package mui-lexical uses is an exact `dependency` (`"@lexical/list": "0.54.0"`); all of them are
  on one version and are updated together, in one change (Renovate's Lexical group).
- `lexical` and `@lexical/react` stay peers, because the app renders the editor with them; their range starts at that
  same version.
- The pinned version is part of what a mui-lexical release ships: every Lexical update is released at once (a minor,
  since the peer range moves), and the consumers (`mui-packages` with `mui-inputs-lexical`, the apps) take that release
  together with the same exact `lexical` version.

## Alternatives

- **`@lexical/*` as peers with a `^` range** (the general packages rule): the app would choose the version; one copy of
  `lexical` even when versions drift. Rejected: a `^0.x` range still admits Lexical's breaking minors and patches, so
  the editor could run on a Lexical it was not tested with.
- **Ranges (`~` / `^`) in `dependencies`**: the same risk, plus a second copy whenever the app's Lexical differs.

## Consequences

- A consumer whose `lexical` differs from the version mui-lexical was published with installs a second `lexical`
  through the pinned `@lexical/*` packages (seen 2026-12-07: mui-packages on 0.54 with mui-lexical 6.0.3 built on
  0.53; the build failed). The remedy is the release order above, never `overrides` or a dedupe.
- A Lexical update is a chain: mui-lexical is updated, released, then mui-packages and the apps move to the same
  version in their next update; `npm ls lexical` at the consumer shows one copy.
- This ADR is an exception to the packages rule's "shared state is a peer" for the `@lexical/*` packages only; a change
  to it needs a new ADR that supersedes this one.
