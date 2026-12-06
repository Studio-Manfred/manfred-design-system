# Errors — manfred-design-system

Project-local error log.

- **Deterministic errors** (bad schema, wrong type, missing field) → conclude
  immediately, fix, link the conclusion into a category file.
- **Infrastructure errors** (timeout, rate limit, network) → log only; no
  conclusion until a pattern emerges.

Format:

```markdown
## YYYY-MM-DD — short title

- **Symptom:**
- **Cause:**
- **Fix / conclusion:**
- **Graduated to:** knowledge/<category> or manfred-bootstrap/docs/knowledge/ (when recurring)
```

---

## 2026-12-06 — Chromatic fails on every Dependabot PR

- **Symptom:** `chromatic` check red on all Dependabot PRs; `test` green.
- **Cause:** `✖ Missing project token`. GitHub withholds Actions secrets from Dependabot-triggered runs.
- **Fix / conclusion:** Not a code problem. Consolidate Dependabot bumps into one PR from our own branch (#140). Possible follow-up: add `CHROMATIC_PROJECT_TOKEN` under Dependabot secrets, or skip the job when `github.actor == 'dependabot[bot]'`.
- **Graduated to:** —

## 2026-12-06 — jsdom 30.1 bump turned a Toast unit test red (real bug)

- **Symptom:** "each toast is one Tab stop" failed after `npm update`. Focus went toast → Before instead of → After.
- **Cause:** jsdom 30.1 sets `relatedTarget` on focus events, so sonner's restore-focus-on-blur now runs in tests. It always ran in browsers: STU-1251.
- **Fix / conclusion:** Fixed in `Toaster` (#136). Lesson: when a dependency bump turns an a11y test red, reproduce in real Chromium before blaming the environment. Bisect gotcha: `git stash` / `git checkout package-lock.json` inside a bisect loop silently resets the lockfile under test.
- **Graduated to:** —

## 2026-12-06 — Storybook 11 upgrade side effects

- **Symptom:** (a) `storybook upgrade` fell back to `--legacy-peer-deps`. (b) Its `skills` automigration wrote into AGENTS.md and CLAUDE.md and added `.agents/` and `.claude/skills/`. (c) 55 play functions failed axe.
- **Cause:** (a) Stale `@storybook/*` lock entries; npm won't move addons one at a time. (b) Opt-out automigration. (c) Deleting the `setProjectAnnotations` bridge (now required) made meta-level `region: enabled: true` overrides take effect for the first time. axe-core 4.13 → 4.14 also adds findings.
- **Fix / conclusion:** (a) Delete only the `storybook` / `@storybook/*` entries from package-lock.json, then `npm install`. (b) Revert it and keep the upgrade PR scoped. (c) Pending in draft #141.
- **Graduated to:** —

## 2026-09-29 — publish fails: value-only export flagged "has no props" by build-manifest.mjs

- **Symptom:** GitHub Actions `publish.yml` fails during the `Build library`
  step (specifically `npm run build`'s postbuild), with:

  ```
  ✗ DEFAULT_COLOR_PICKER_PALETTE has no props (docgen likely lost its type: add a
    PROP_OVERRIDES entry, or HTML_WRAPPER_COMPONENTS with a reason if it is a pure
    HTML wrapper)
  ##[error]Process completed with exit code 1.
  ```

  `dist/index.mjs` / `dist/index.cjs` are built cleanly; only the postbuild
  manifest sidecar step trips.

- **Cause:** `scripts/build-manifest.mjs` treats every top-level export in
  `src/index.ts` as a documented component and expects it to have a props
  type. A value-only export (constant array, helper function) fails the
  "no props" check because docgen finds no component type to introspect.
  Neither `PROP_OVERRIDES` (for components whose types docgen lost) nor
  `HTML_WRAPPER_COMPONENTS` (for HTML passthroughs like `Container`) fits
  value exports.

- **Fix / conclusion:** don't re-export values from `src/index.ts`. Options:
  1. **Component-local only** (recommended). Keep the constant in
     `src/components/<Component>/index.ts` and let consumers deep-import if
     they need it. Public API is via props, not shared constants.
  2. **Move to `src/tokens/`** if it's tokens-adjacent (the tokens re-export
     goes through `src/tokens/index.ts`, which the manifest treats
     separately).
  3. Wrap in a component if it's genuinely a slot users compose (unlikely
     for a plain constant).

  **STU-979 (2026-09-29):** exported `DEFAULT_COLOR_PICKER_PALETTE` from
  `src/index.ts`; v0.37.0's publish failed; patch release v0.37.1 dropped
  the top-level re-export. Constant still exists in
  `src/components/ColorPicker/index.ts`; consumers who need to spread the
  default palette can define their own small array via the `palette` prop.

- **Graduated to:** local only for now. First sighting; graduate to
  `manfred-bootstrap/docs/knowledge/gotchas.md` on the second.
