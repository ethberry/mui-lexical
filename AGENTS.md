# mui-lexical

`@ethberry/mui-lexical`: a rich text editor on Lexical for MUI apps. A single package, not a monorepo. A core `Editor`
plus plugins and `Display` on their own subpath exports (`docs/editor.md`, "Entry points"). `mui-packages` (`mui-inputs-lexical`) wraps it as a form input.

## Place in the package levels

Level 1: no dependencies on other `@ethberry/*` runtime packages. Released before `mui-packages`.

## Commands

- Base branch: `main`.
- Install: `npm ci`.
- Build: `npm run build` (`tsc`). Test: `npm run test`. Lint: `npm run lint` (`eslint .`, no `--fix`; see `docs/lint.md`).
- Storybook: `npm run storybook` (port 6006), `npm run build-storybook`. There are no story tests in CI (user's decision: Storybook stays a developer tool). `.storybook/main.ts` maps the ESM `.js` imports of the sources to `.ts` / `.tsx` (webpack `extensionAlias`); without it the build fails with "Can't resolve './editor/index.js'".
- CI (`ci-test.yml`, started by hand): `npm ci`, lint, build, test.
- Release: `gh workflow run manual.yml --repo ethberry/mui-lexical --ref main -f bump=patch|minor|major` (required; `major` only with the user's yes for that release). The workflow runs `npm version` and publishes to GitHub Packages and to npmjs (public).

## Gotchas

- Most of the editor (`src/editor`: nodes, plugins, UI) is ported from the Lexical playground and styled with its own CSS classes. It keeps them; the MUI styling rules apply only to the MUI wrapper around the editor.
- All `lexical` / `@lexical/*` packages are on one exact version; update them together in one change.
- ESM only (`nodenext`, `.js` in relative imports). Tests run on Vitest (`vitest.config.ts`, jsdom; global mocks in `vitest.setup.ts`), with explicit imports from `vitest`.
- The version is set by the release workflow (`npm version`), not by conventional commits.
- No barrel on a path the core or `Display` reaches: a plugin is imported by its own module, never through an index
  that re-exports every plugin or button (`src/entries.test.ts` checks the built import graph).
- Published as plain code, not obfuscated, on purpose: a single public package (ADR 0001 in ethberry/common-packages). Do not add an obfuscate step.

## Docs

Usage is in `README.md`. Rules are in `.claude/rules/`, synced from the shared agent kit.
