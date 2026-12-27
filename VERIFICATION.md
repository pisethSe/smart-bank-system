# SmartBank verification

The migration was checked with a clean installation from both lockfiles. The [interface update](DESIGN-REVIEW.md) retained those dependencies and repeated the checks below using a new SQLite database for the browser tests. The application used local data throughout. The historical MySQL files were unchanged. No production environment was connected.

## Results

| Check | Result |
| --- | --- |
| Runtime | PHP 8.4.27, SQLite 3.46.1, Laravel 13.49.0, Node.js 24.22.3, Next.js 16.5.3 |
| Installation | npm ci, Composer install, Composer validation and platform requirements passed |
| PHP | 35 source files passed syntax checks. Laravel Pint passed. |
| PHPUnit | 18 tests passed with 118 assertions, including money validation, permissions, filtering, duplicate transfers, account funding, and password reset token reuse |
| TypeScript | Four unit tests passed for money, compound estimates, chart points and transaction direction |
| Frontend checks | ESLint passed with zero warnings. Prettier, strict TypeScript and the Next.js production build passed. |
| Playwright | All ten Chromium tests passed with one worker and retries disabled. The server used a temporary SQLite database. |
| Manual browser check during the migration | A locally generated password reset link worked once. Reuse failed. Sign-in with the new password succeeded. |
| Exports | A downloaded 1800 × 1062 receipt contained transparent and opaque pixels. The SVG parsed with 12 data markers. The sample CSV downloaded. |

The browser suite covers registration, sign-in failure, password visibility, investor sign-in help, sign-out, account switching, the fourth account in an expanded and collapsed list, mobile balance privacy, transfer source selection, responsive investor navigation, transaction filters across refresh, receipts, reviewed transfers and account openings, mobile focus recovery, profile persistence, role restrictions, investor controls, downloads, report filtering, partnerships, recovery errors and a simulated service outage. The production build ran locally on port 3100. The API used 127.0.0.1 on port 8578 during the build and browser tests. See [the setup guide](README.md#verify) to reproduce the checks.

During a repeat run alongside video encoding and screenshot capture, the account selection assertion reached its five-second timeout while the page still displayed the loading state. That run was stopped. With the export paused, the full ten-test browser run passed without changes to the tests, application or timeout. These results do not establish performance under load.

## Screen review

The browser measured 21 states at 1440, 1280, 1024, 768, 390 and 320 pixels. At the first five widths, captures cover the guest pages, customer views and all seven investor sections. The additional 320 px check measured layout only. These checks found no horizontal page overflow, clipped controls or missing labels in the elements checked. No HTTP or JavaScript errors occurred during the capture pass. At 1280 × 800, the balance ended at approximately 212 px and the first transaction ended at 454 px. The corresponding positions in the earlier Next.js version were 360 px and 556 px. The receipt was captured separately at 1280 px.

| Area | Problem and change | Evidence |
| --- | --- | --- |
| Home, login, registration, recovery | The supplied MySQL session schema blocked fresh sign-ins. New Laravel sessions use SQLite. Recovery has a separate throttle so sign-in activity does not immediately exhaust the recovery limit. | Browser registration, recovery and sign-in checks. Invalid and reused reset links were rejected. |
| Overview and accounts | A customer needs the balance and its context before opening activity. The selected account stays in the URL, with a visibility toggle and a direct detail link. | Account reload, balance toggle, keyboard and layout checks. |
| New account and transfer | Initial funding must have a source and duplicate requests must not move funds twice. Users review the amounts before confirmation. The server records both entries atomically. | Minimums, insufficient funds, replay, conflicting references, frozen accounts and ledger totals tested. |
| Transactions | Aggregate activity can misrepresent transfers between owned accounts as income. The list distinguishes internal movements, keeps filters in the URL and provides a downloadable receipt. | Reload, sort, search, pagination, direction and PNG checks. |
| Profile and navigation | Shared fields and role-specific controls keep edits consistent. The mobile menu restores focus on Escape. | Profile edit persisted after reload. Unauthorized access and role changes were rejected. |
| Investor overview, performance and opportunities | Example figures need context. The chart exposes values on hover and through a keyboard-accessible slider. The calculator responds to amount, term and rate. | Pointer and keyboard checks, SVG download and calculation tests including invalid horizons and single-point chart data. |
| Market analysis, reports, compliance and partnerships | Example estimates are labeled. Unavailable source documents are identified. Report filters survive refresh and partnership submissions persist locally. | Browser checks covered the empty state, search and clear, CSV export, access denial, and saved application after reload. |

## Limits

Testing used Chromium 156 on Linux. Other browser engines, physical devices and refresh rates were not measured. Export frame rate is a property of the recorded clip. The native app uses the browser's rendering loop. The npm install reports a deprecation notice for ESLint 9, which is retained for compatibility with the Next.js lint plugins. No live mail, real banking network, production load or external audit was part of this verification.
