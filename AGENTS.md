# AGENTS.md

Notes for anyone, human or agent, working on `google-maps-react-markers`. Setup, commands and the pull request checklist are in [CONTRIBUTING.md](CONTRIBUTING.md): read it first.

## Branches

- `main` is 3.x, the current major, published with the `latest` tag.
- `v2` is the 2.x line: bug fixes and non-breaking features only, published with the `latest-v2` tag. It has its own tooling (Yarn, tsup, a committed `dist/`) and its own `AGENTS.md`. Pull requests for 2.x target `v2`.

## The library

`packages/google-maps-react-markers` ships one ESM bundle for React 19, which `tsdown.config.ts` marks `'use client'`. Keep it:

- **SSR safe.** Touch `window`, `document` and `google` only in effects and event handlers, so rendering on the server never reads them. `test/ssr.test.tsx` and `test/hydration.test.tsx` check it.
- **Small.** `pnpm size` caps it at 6 kB, 6.5 kB with the Google loader. Every runtime dependency counts against it.

Run `pnpm build` before `pnpm typecheck` and anything in `apps/docs`: they import the library from its built `dist/`, so a stale build shows up as type errors.

Tests run against `test/google-maps-mock.ts`, never the real Maps API. When a test needs more of the API, extend that mock.

`apps/docs/content/docs/api.mdx` generates its prop tables from the JSDoc in `src/types.ts` (`<AutoTypeTable>`). When a prop changes, update its JSDoc (description, `@default`, caveats) in the same pull request. A new `<GoogleMap>` prop goes in the interface of its section (`GoogleMapsLoaderOptions`, `MapViewProps`, `MapContainerProps` or `MapEventProps`).

## Commits and pull request titles

[Conventional Commits](https://www.conventionalcommits.org/), with the emoji for the type after the colon: `fix(marker): 🐛 keep the drag on pointer release`. In commits the `prepare-commit-msg` hook adds the emoji (`scripts/commit-emoji.mjs`): write the message without it. Pull request titles become the squash commit, and no hook runs on them: write the emoji yourself, with the same map (`feat` ✨, `fix` 🐛, `docs` 📝, `refactor` ♻️, `perf` ⚡️, `test` ✅, `build` 📦, `build(deps)` ⬆️, `ci` 👷, `chore` 🔧, a breaking change 💥). Write the emoji as a character, which keeps the header short. Its shortcode (`:arrow_up:`), which Dependabot writes and some CI tools handle better, is equally valid: leave each title in the form it has.

## Releases

Releases go through Changesets, never by hand:

1. A pull request that changes the published package adds a changeset (`pnpm changeset`). The public API is what `src/index.ts` exports: a breaking change to it, or to how a prop behaves, is a major bump. The changeset's text becomes the `CHANGELOG.md` entry and the GitHub release notes, so write it for users: what changed and what they need to do.
2. Merging into `main` opens a "Version Packages" pull request. `pnpm version-packages` runs `changeset version`, then `scripts/changelog-headings.mjs` renames the sections to `### 💥 BREAKING CHANGES`, `### ✨ Features` and `### 🐛 Bug Fixes`: leave those headings to the script.
3. Merging "Version Packages" publishes to npm from GitHub Actions, with provenance, and creates the GitHub release, tagged `google-maps-react-markers@X.Y.Z` and titled `X.Y.Z`. Publishing happens only there.
4. After every release, recheck the versions, release dates and supported React versions of all four libraries in `apps/docs/content/docs/comparison.mdx` against npm (`npm view <package> version time peerDependencies`). Then update the table and its "last checked" date in a `docs` pull request. Change that date only after a real check.
