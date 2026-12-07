# Spendwise 2.0 — Engineering Plan

## Goals

Evolve Spendwise into a polished personal-finance Android app inspired by the supplied finance-dashboard reference while preserving the existing product identity, offline-first behaviour, and users' existing financial records.

## Guardrails

- Do not push redesign work directly to `main`; develop on `spendwise-2.0`.
- Preserve the current application ID: `com.spendwise.app`.
- Preserve the bundled WebView origin and existing `localStorage.sw3` data contract until a tested migration exists.
- Do not remove or broaden SMS permissions without a clear product and privacy reason.
- Keep existing M-Pesa import, transaction classification, PIN and biometric flows working.
- Never claim a migration or backup is safe until it has been tested against representative legacy data.
- Build and validate before proposing a merge or release.

## Current repository baseline

- Android host: Kotlin `MainActivity` with a JavaScript bridge named `Android`.
- UI: one bundled asset, `app/src/main/assets/spendwise.html` (approximately 36.8 KB).
- Storage: browser `localStorage`, currently using key `sw3`.
- SMS import: Android reads only selected sender addresses and passes messages to the JavaScript parser.
- Existing UI includes transaction tracking, basic spending limits, statistics, category rules, search, themes, PIN and biometric unlock.
- Android configuration: application ID `com.spendwise.app`, min SDK 26, target/compile SDK 34, Java/Kotlin 17.
- GitHub Actions builds a release APK on pushes to `main` and currently tags releases as `v1.0.<run number>`, while Gradle sets versionName to `1.3.<run number>`.

## Architecture decision

For the first major upgrade, retain Kotlin + WebView rather than immediately rewriting the app in native Android UI. The current Android bridge, offline asset loading, local storage, and SMS import are tightly coupled to this architecture. A rewrite would add migration and regression risk without being necessary to deliver the requested design and features.

Refactor incrementally into maintainable HTML/CSS/JavaScript modules where the build pipeline can bundle them into the local asset. Keep the native bridge narrow and explicitly documented. Reassess a native UI migration only if future requirements justify it.

## Data preservation and migration

1. Treat `localStorage.sw3` as the legacy source of truth.
2. Add a versioned data schema and migration functions that are idempotent.
3. Add export/restore before any storage-engine replacement.
4. Validate imported backups before writing; never silently overwrite existing records.
5. Test migration using fixtures covering income, expenses, transfers, loans, categories, rules, budgets, M-Pesa transaction IDs, duplicate messages, settings, PIN and theme.
6. Keep the legacy data intact until the new schema has passed round-trip and regression tests.

## Planned product work

### UI/UX
- Rebuild the dashboard with a personalised greeting, account/available-balance summary, income-versus-expense overview, budget progress, recent transactions and quick actions.
- Establish a consistent design system for spacing, typography, cards, surfaces, colours, icons, charts and responsive layouts.
- Provide polished light and dark themes, subtle transitions, accessible contrast and a clear bottom navigation.
- Retain Spendwise's identity while taking visual inspiration from the supplied purple-card/yellow-accent reference.

### Transactions and M-Pesa
- Add robust transaction search, date/category/type filters and useful empty states.
- Improve SMS parsing with format-specific tests, duplicate protection, safe amount/date extraction and review of uncertain classifications.
- Preserve user category corrections and existing sender preferences.
- Clearly distinguish expenses, income, own transfers, loans and reversals.

### Budgets
- Retain daily, weekly and monthly limits.
- Improve category budgets, progress indicators, warning thresholds and period calculations.
- Avoid double-counting own transfers, loans and reversals.

### Savings goals
- Add named goals, target amounts, target dates, contributions, progress and pause/archive states.
- Keep goal contributions distinct from ordinary expenses unless the user explicitly records an actual transfer.

### Financial insights
- Add useful trends, category comparisons, recurring-spend indicators and cash-flow summaries.
- Ensure insights explain their date range and exclude transfers/loans where appropriate.

### Privacy and security
- Keep the app offline-first unless a future sync feature is explicitly designed and consented to.
- Review PIN handling and protect backup files; a PIN screen alone is not encryption.
- Maintain least-privilege SMS access and clear user-facing explanations.

## Validation and release

- Add automated tests for pure transaction parsing, categorisation, aggregation, budget periods, search/filtering and data migrations.
- Run the Android Gradle build through GitHub Actions.
- Resolve the Gradle versionName / GitHub release tag mismatch before the next public release.
- Test on-device: first launch, upgrade with existing data, SMS permission granted/denied, M-Pesa import, duplicate import, PIN, biometrics, theme switching, backup/restore and Android back navigation.
- Keep the work on `spendwise-2.0` until checks pass; then open a pull request for review. Do not merge or publish a release without the owner's approval.

## Initial implementation order

1. Establish tests and a data-preservation baseline.
2. Extract design tokens and refactor the UI structure without changing data behaviour.
3. Deliver the redesigned dashboard and navigation.
4. Improve transaction search and M-Pesa import reliability.
5. Expand budgets and add savings goals.
6. Add financial insights.
7. Add backup/restore and harden local data protection.
8. Run regression tests, build the APK, and prepare a reviewable pull request.
