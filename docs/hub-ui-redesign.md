# Chaotools Hub UI redesign

The Hub uses the structure and wording discipline of the [awesome-gpt-image-2 UI template](https://github.com/freestylefly/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-ui): one clear entry point, a compact actual tool directory, restrained ink/blue/cyan palette, and readable real labels. This is an implemented React UI, not a generated mockup.

- All four categories and counts come from the existing manifest. No tool entry, manifest, API, authentication, gateway or deployment configuration changes.
- Tool cards now have a semantic link and a separate keyboard-operable bookmark button. AI links retain accessible save actions on mobile.
- Search and category state are represented in the existing Explore URL; the form has a visible submit action on Home.
- The visual system covers Home, Explore, My Tools, details, login/register, header/footer, and light/dark themes; the individual standalone tool pages are deliberately out of scope.

## Preview

Production deploy builds from `hub/` and uses `hub/dist`. The legacy checked-in root static snapshot has not been regenerated. No production deployment is part of this PR.

From repo root, using the pinned package manager:

```sh
pnpm install --frozen-lockfile
pnpm --filter @chaotools/types build
pnpm --filter @chaotools/sdk build
pnpm --filter @chaotools/hub typecheck
pnpm --filter @chaotools/hub lint
pnpm --filter @chaotools/hub build
node scripts/validate-manifest.mjs
```

The optional browser smoke script `node scripts/hub-ui-smoke.cjs` requires Playwright (available via `PLAYWRIGHT_MODULE` if installed separately) and Chromium (`CHROME_PATH` to use an existing Chrome). It serves built files on loopback, uses a mock API and fixture account, blocks external navigation, and writes screenshots under ignored `hub/dist/preview`. It checks multiple viewport widths plus search, categories, keyboard bookmarks, mobile menu, AI saves, detail, recent, theme and local mock login. This is not production API or real user account testing.
