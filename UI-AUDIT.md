# SmartBank UI and usability audit

> This historical review covers the [previous PHP and MySQL application](https://github.com/pisethSe/smart-bank-system/tree/6593670ed18c6b47fa8dd5f531df508baabfd427). Its file paths, screenshots, test results and session limitation refer to that version. See the [current setup and verification instructions](README.md) for Laravel, SQLite and Next.js.

**Decision** — Balance first, option A. The customer sees an account and balance, then recent payments and deposits. At 1280 × 800 the balance now ends at 321 px and the first transaction at 575 px. Previously the balance ended at 807 px and the activity heading started at 935 px.

**Release status** — The interface was verified locally. A new installation using the supplied database cannot complete sign-in. The owner chose to keep the schema unchanged. No migration, deployment, production connection or actual movement of funds was part of this work.

[Baseline source](https://github.com/pisethSe/smart-bank-system/tree/81294cd) and [reviewed implementation](https://github.com/pisethSe/smart-bank-system/tree/e5bff967d0fe34bc88567243492a0fe9752fab71) are in the owner's repository. [Review the complete code and copy diff](https://github.com/pisethSe/smart-bank-system/compare/81294cd...e5bff96). Source locations under “Before” refer to the baseline. Other locations refer to the implementation.

## Priorities

| Priority | Risk and user impact | Resolution and evidence |
|---|---|---|
| Critical, open | A valid login fails on the original schema. `database.sql:25` omits two columns used by `app/controllers/AuthController.php:123` and `app/middleware/AuthMiddleware.php:23`. | A separate, unmodified schema reproduced the failure. The sign-in page now returns HTTP 503 with a safe explanation. The owner deferred schema work. The signed-in checks below used a local database with the two required columns. |
| Critical, fixed in the interface | The newsletter listener intercepted the first form. Valid and invalid sign-ins sent zero requests. A fresh visit already showed a validation error. | Removed the listener and the unconditional first-visit validation. Browser tests observed a single login POST even on two consecutive submissions, an actionable credential error and a successful redirect on the compatible database. |
| Critical, fixed in the interface | A 307 px fixed mobile menu covered the balance. Desktop dashboard buttons had white text on white. The profile's fixed sidebar squeezed the phone username input to 38 px. | A shared header, keyboard-operated menu and one account action replace the overlapping navigation. The same input is now 350 px wide at 390 px. The balance and first entry fit all tested viewports. |
| Critical, fixed in the interface | Monthly spending was a transaction count multiplied by $100. The 75% budget, promotions, regulatory claims and investor returns could be mistaken for verified information. | Removed the manufactured totals, trust claims and offers. Customer data comes from account and transaction records. Investor numbers remain the original examples with a visible disclosure. A live investor source is still missing. |
| High, partially resolved | Broken account, investor and transaction routes led to missing pages, invalid includes or inert forms. | Restored reachable pages with role checks and real reads. Transfers and additional funded accounts remain unavailable. No new funding or transfer endpoint was introduced. |
| High, fixed | Refreshing an investor tab lost the selected section. Document search had no effect. Previous mobile navigation could open 512 px off-screen. | Verified all seven section URLs, filters, pagination, empty results, modal focus, Escape, backdrop dismissal and viewport changes. |
| Medium, fixed | Repeated headlines, sidebars, marketing sections and mismatched styling hid primary actions. | Consolidated the PHP layout and public CSS build. Full-page captures and geometry checks cover all requested sizes. |

## Design review and scope

Customers primarily check balances, look up entries and update details. Investors need to distinguish examples, available documents and actual program terms. The first pass inventoried the public hero, feature, benefit, trust, CTA and investor sections, header, footer, sidebar, standalone public pages, two dashboard implementations, two account views, investor sections, controllers and scripts. The implementation keeps PHP, Tailwind, the SmartBank name, bank mark, blue palette, existing page container and the account models.

| Direction reviewed before implementation | Strength | Trade-off |
|---|---|---|
| A. Balance first, selected | One visible balance and a short recent list prioritize the recurring customer task. | A full receipt takes one disclosure and complete history takes a link. |
| B. Transaction details | A fixed navigation rail and a ledger beside the selected receipt suit reconciliation. | The rail and receipt compete for room on smaller screens. |
| C. Account statement | A split view brings account facts beside dated activity. | More information competes with the current balance on entry. |

The design board compared the same account at five widths. A second pass removed duplicate sign-up actions, repeated investor navigation and repeated missing-file notices. Independent screenshot review flagged unclear investor totals and the missing recovery path. The list now says “Selected investments” since the example positions total $1.5 million and the example portfolio says $2.4 million. No explanation of the difference is available. Recovery guidance states that an online reset is unavailable.

Reference patterns came from Mobbin's [Monarch activity](https://mobbin.com/screens/9d57fddf-7f4a-4b39-9853-ff00d40ba513?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp), [Revolut Business balance actions](https://mobbin.com/screens/de68fd7c-ff00-4f57-a6a9-dadd40a6daab?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp), [Quicken account filtering](https://mobbin.com/screens/1ccd75d2-889b-45a4-9012-9ec18286a8a1?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) and [Mercury amount alignment](https://mobbin.com/screens/f77b24a7-e68e-4fc1-b5ac-91856a92f12b?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp). Methods included [ibelick’s Extract Taste](https://www.ui-skills.com/skills/ibelick/extract-taste), [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and [Unslop Anything](https://github.com/erkamyaman/unslop-anything). The brand study, options and original screenshot evidence accompany the audit.

## Page-by-page findings

### Public pages and shared navigation

| Page and before location | What slowed or misled the user | Change and verification |
|---|---|---|
| Home, `components/hero_section.php:37` | Visitors had to find sign-in among slogans, invented statistics, animated tiles and repeated calls to action. The mobile document was 11,954 px tall. | `public/index.php:1` places sign-in alongside the route to registration. The collapsed page fits the 390 × 844 viewport. Login, the brand link and the investor fragment were exercised. |
| Sign-in, `public/login.php:12`, `resources/templates/footer.php:336` | The initial error blamed the visitor. Global JavaScript prevented submission, and remember-me had no server behavior. | `resources/views/shared/sign-in.php:1` provides permanent labels, autocomplete, recovery guidance and explicit errors. Tested empty, wrong, valid, repeated and unavailable submissions. Password fields cleared on failure. |
| Register, former link in `public/login.php:123` | A link led to a missing public entry point despite an existing registration method. | `public/register.php:1` calls the existing controller inside a transaction. The personal fields are shared with Profile. A mismatch created no user. A valid test registration created a zero-balance savings account. Verified sign-in, empty activity and a success notice that disappeared on reload. |
| Public investor access, `components/investor_portal.php:48` | An inquiry form had no submission destination or named fields and could solicit personal details unnecessarily. | The expandable section explains current access, links to sign-in and states that inquiries are unavailable. Checked direct navigation, reload and the link destination. |
| Header, footer and exits, `resources/templates/header.php:144`, `resources/templates/footer.php:209` | Repeated navigation, empty links, unsupported certifications and overlapping menus obscured the task. Logout linked to a missing file. | `resources/templates/header.php:33` and `public/assets/js/main.js:7` use a skip link, native dialog, current-page links and a profile disclosure. Verified Escape, focus return, outside click, resizing, keyboard skip and actual POST sign-out. A GET to sign-out returns 405. |

### Customers and staff

| Page and before location | What slowed or misled the user | Change and verification |
|---|---|---|
| Overview, `public/dashboard.php:212,227,354,403` | Greeting, repeated shortcuts, made-up spending and an obstructing fixed bar came before usable account information. | `resources/views/dashboard/index.php:9` and `shared/balance.php:1` surface the balance, masked number, rate and opening date. Multiple active accounts show a total and account switcher. Verified one, multiple and no active accounts, a missing profile and invalid account selection. |
| Alternate dashboard, `resources/views/dashboard/index.php:17` | A second, unreachable dashboard used a missing stylesheet and a history query that reused a PDO placeholder. | Merged the dashboard layouts. `app/models/Transaction.php:151,178` uses distinct bindings and stable ordering. Verified history, filters and the current balance through public pages. The old template is included separately in the evidence. |
| Accounts, `resources/views/accounts/index.php:3,85` | Broken sidebar imports and a missing entry point stranded the list. The transfer modal had no working controller. | `public/accounts.php:1` uses the account controller. Each row links to a dedicated detail page. Verified mobile navigation, click targets, totals, return links and foreign-account exclusion. |
| Account details, formerly inactive buttons on `public/dashboard.php:268` | White-on-white buttons concealed the next step. There was no working detail view. | `resources/views/accounts/index.php:11` shows the chosen account, rate, status and filtered transactions. Checked account number, balance and destination. An honest transfer notice replaces the dead submission. |
| Account comparison, `resources/views/accounts/create.php:38,92` | Fixed layout overflowed the phone. Hidden options and placeholder agreement links invited consent to missing documents. | Native radio buttons and a deposit check use `AccountController::MINIMUMS`. Tested $100, $500 and $1,000 boundaries, negative values, switching, reload and cancel. The unavailable opening action is disabled with a reason. |
| Transactions, `public/dashboard.php:284` | A link targeted a missing page. The original list offered no receipt or dependable direction for internal transfers. | `public/transactions.php:1` and `resources/views/shared/activity.php:1` use signed amounts, exception text, full-width disclosures and masked counterparties. Tested Enter, Space, click, text selection, intra-customer transfers, closed-account history, pending and reversed items. A 32-entry fixture produced pages of 20 and 12. |
| Customer profile, `public/profile.php:75,206,241` | The fixed column crowded out fields. A fabricated membership date and inactive security settings distracted from saving. | `public/profile.php:1` and `shared/profile-fields.php:1` reuse responsive, labeled controls. Tested duplicate username and email, expired form, persistence, apostrophe and ampersand handling and one-time success after redirect. |
| Staff, manager and admin fallback, `config/routes.php` | Planning documents and route declarations suggest workspaces that have no implemented screen. | Authenticated users get an overview with profile and sign-out. Tested separate admin, manager and teller records at five widths and denied access to customer and investor pages. No staff business features were fabricated. |

### Investors

The original standalone controller required incorrect model paths, tried to construct a private database class and expected a different session shape. The generic dashboard did not show the investor view. The repaired entry point uses the project's session verifier and the original investor and accredited-investor roles. The following original locations are in `resources/views/investor/index.php`.

| Page and before line | User problem | Change and verification |
|---|---|---|
| Sign-in destination and overview, 186 | A generic empty dashboard and separate hardcoded totals made the destination ambiguous. | Both investor roles reach the same overview and see an example disclosure, the controller's portfolio amount and selected positions. Tested both roles and denied customer access. |
| Financial performance, 310, 807, 857 | Smoothed charts and a pie obscured exact readings. | Straight SVG segments, square points, units and expandable numeric lists replace the old chart runtime. Verified 12 plotted values, the $45.20 million December reading and the revenue mix. Render tests checked zero, one and three values. |
| Opportunities, 367, 420 | Unlabeled inputs and a calculator with no result made comparison unreliable. | Linked labels, expandable ranges and explicit annual compounding before fees and taxes. $1,000 at 5% for two years produced $1,102.50. Editing cleared the result and a −100% return produced $0.00. |
| Market analysis, 444 | A chart and secondary metrics made it hard to compare years and tell estimates apart. | The list preserves the original years, units and estimates alongside market measures. Checked rendered values and direct URL reload. |
| Compliance, 518 | Unverified claims could look like regulatory proof. | Removed unverified certifications. The page states that no verified documents are available. Checked the page at each width. |
| Partnerships, 575, 627 | The presented workflow had no durable submission destination. The underlying sample API only logs input. | Displayed the limitation and a reports link. Verified the link and rejection of an invalid API body. No application was submitted for processing. |
| Reports, 660, 674 | Search was inert, downloads were missing and the selected tab was lost on refresh. | A GET form preserves section, query and type. Tested one result, no matches, clearing filters, reload and the original hash URL. Missing downloads have one shared notice. |
| Investor profile, formerly `public/profile.php:75` | Inapplicable customer controls and inconsistent navigation crowded two relevant fields. | Only sign-in details appear. Tested save, overview navigation and mobile sign-out. |

## Shared implementation and removals

- `resources/templates/main.php` centralizes document composition, escaping, URL generation, currency, alerts and form feedback. The original database authentication remains the authority. Registration and profile forms use a separate form key, transactions and a redirect after saving.
- `resources/css/input.css` defines one type scale in relative units, consistent input sizes, tabular numerals, spacing, focus and disabled styles. Desktop body type is 16 px at the default font size, headings are 28 and 21 px, and supporting labels are 14 px. The header and main content share the same width. Expanded receipt details have clearance for keyboard focus.
- Removed five superseded public sections, the unused sidebar, a duplicate CSS output, global newsletter logic, faux loading animations, duplicate dashboard markup, inline chart scripts, parallax, pulse effects, decorative gradients, marketing counters and nonfunctional help, payment and settings controls. A search of PHP, CSS and JavaScript found no surviving references to the removed includes or handlers.
- One local SVG set, a single browser script and a single generated stylesheet replace external font icons and chart resources. Both Tailwind builds now target the public stylesheet. Its uncompressed file size changed from 69,513 to 15,084 bytes. Minification accounts for part of that difference. No performance profiling or production speed claim was made.
- Page requests already return server-rendered data. No intermediate empty list, extra loading request or skeleton was introduced. Save and sign-in buttons provide progress feedback and block repeat submissions. Rows use native links or disclosure controls with visible chevrons. Data errors have their own messages.

## Verification

| CSS viewport | Previously observed | Final overview balance bottom | First entry bottom | Final layouts |
|---|---|---:|---:|---:|
| 1440 × 900 | Home 6,379 px high | 321 px | 575 px | 19 of 19 |
| 1280 × 800 | Activity heading at 935 px | 321 px | 575 px | 19 of 19 |
| 1024 × 900 | Home and login 1,103 px wide | 317 px | 572 px | 19 of 19 |
| 768 × 900 | Home and login 1,095 px wide, overview 790 px | 297 px | 552 px | 19 of 19 |
| 390 × 844 | Balance covered, account templates 522 and 438 px wide | 265 px | 588 px | 19 of 19 |
| 320 × 844, extra | Narrow-width stress check | 258 px | 581 px | 19 of 19 |

The final sweep measured 114 combinations of page state and width. Document widths matched their viewports and the sampled visible headings, controls and values had no detected clipping. Reviewed rendered screenshot sheets at all five requested widths and individual keyboard, error and multi-account states. No uncaught browser exceptions or unexpected HTTP errors occurred in the main sweep.

| Check | Result |
|---|---|
| Layout and access | 95 additional checks with dark preference and reduced motion, including 2× CSS zoom at 1440, 720 and 390 px at normal size, and doubled root font size at 390 and 320 px. No off-screen sampled controls, missing visible form labels, unnamed visible links or buttons, or duplicate primary headings. The product retains its light palette. |
| Functional | 18 Chromium regression groups passed on the compatible database. Another pass resolved 9 public, 13 customer and 19 investor URLs including fragment destinations. Additional role and missing-profile fixtures passed at five widths. |
| Database | Separate original-schema test confirmed HTTP 503. This is still a sign-in blocker. Schema, route map and database model contracts for transfers were left intact. No migration is included. |
| Source checks | Both Tailwind builds, PHP syntax on all 44 tracked PHP files, Node syntax, Composer validation, installed platform requirements and Git whitespace checks passed. No existing test suite, type-check script or project lint command was configured. |
| Static design review | The detector read temporary Blade-named copies because it skips plain PHP. Findings fell from 185 leads in 20 template/style files to zero in 23. The separate wiring comparison flagged intentional changes, described below. Neither scan proves usability. |
| Coverage boundaries | PHP 8.4.27, MariaDB 11.8.9, Chromium 156 on Linux, local test data. No physical phone, Safari, Firefox, full assistive-technology audit, offline simulation, production database, real financial transaction, load test or regulatory review. No live user timing study. |

**Screenshot method.** Before and after used the same local customer, savings account ending in 0001, $5,000 balance and initial deposit, and the same investor identity. The unmodified sign-in UI did not submit, so the original signed-in pages used a direct local sign-in request. The baseline account list, account creation, alternate dashboard and standalone investor templates were unreachable in normal navigation. A local harness supplied their missing includes or view context. The alternate dashboard required directly queried history. These captures show the templates only. Old investor figures were embedded directly in the template, while the revised view uses the existing controller examples. Original investor subsections and the public portal were captured as sections at 1280 px. New screens have no fabricated baseline.

## Decisions still needed

1. Resolve the authentication contract separately. The required fields are `sessions.refresh_token_hash` and `sessions.revoked`. The sample seeding scripts also use inconsistent role IDs and a conflicting email.
2. Supply approved account agreements and a verified funding process before enabling additional accounts. The original store method targets `audit_log`, while the database defines `audit_logs`. A transfer controller and real password recovery service are missing.
3. Provide a reconciled investor data source, authorized report files, evidence for compliance claims and a durable application service. The sample partnership API at `app/controllers/InvestorController.php:201` logs data and returns success. Do not send it real applications.
4. Confirm licensing with the original authors. The repository owner is pisethSe. Original authorship remains intact. Upstream Composer and README declare MIT, npm declares ISC and the imported tree contains no standalone license file.

### Wiring review

The source comparison reported “Wiring kept: 8/93 links, 12/19 fields, 0/15 handlers, 0/0 test ids, 15/48 ids, 0/0 routes, 14/20 files.” It counts literal strings and repeated PHP markup. Generated navigation URLs and looped radio inputs require browser checks. The route map is outside this scan and was compared by Git.

| Flagged original elements | Disposition |
|---|---|
| Literal links for accounts, activities, profile, login, registration, logout, investor fragments and account creation | Consolidated into shared PHP links, explicit page entry points and POST sign-out. Seven original section fragments resolve to query URLs. All three account type choices are generated from one definition. |
| Sidebar controls, overlay IDs, old modal handlers, dismissal handlers and section toggles | Replaced by native disclosures, links, a menu dialog and normal page navigation. The new script is external. Old chart canvas IDs are superseded by accessible SVG and numerical lists. |
| Marketing anchors, repeated hash links, back-to-top, mobile help, external regulator and CDN URLs | Removed with the redundant sections, unsupported claims, dead destinations and extra stylesheet. The compact home fits the tested phone viewport. |
| Remember-me, agreement consent and transfer fields | Remember-me never affected authentication. No valid agreement or working transfer submission exists. Comparison preserves the minimum check. Consent and transfer controls await the missing services. |
| Payments, statements, promotional offers, investor application and generic form handlers | Placeholder links and unsubmitted forms are absent. Existing API method names, the seven investor sections and the underlying transaction methods remain available in source. |

## Review scores

These are design judgments for the observed local experience, separate from the fresh-install blocker.

| Dimension | Before | After | Basis |
|---|---:|---:|---|
| Task path | 0 | 3 | Sign-in and review work locally with a compatible schema. Transfers remain blocked. |
| Truth | 0 | 3 | Unsupported spending and trust claims removed. Investor examples remain incomplete. |
| Native web fit | 1 | 4 | Native links, keyboard controls, query restoration and responsive layout. |
| States and input | 1 | 3 | Errors, progress, disabled actions, filters and empty history tested. Offline behavior remains untested. |
| Access | 1 | 3 | Reflow, labels, focus and keyboard tests passed. Assistive technology review remains open. |
| Specificity | 1 | 3 | Account facts and receipts replace generic tiles. Investor sections remain constrained by sample data. |
| Total | 4/24 | 19/24 | The remaining work depends mainly on missing services and verified information. |

## Rewritten copy

| Original or missing text | Current text | Why and where |
|---|---|---|
| Smart Banking for a Smarter Future | Sign in to SmartBank | Lead with the customer task, `public/index.php`. |
| Username and password are required on first visit | No initial error | Validate only an attempt, `shared/sign-in.php`. |
| Invalid credentials | Check your username and password and try again. | Actionable without disclosing which credential failed, `shared/sign-in.php`. |
| Processing… | Signing in… / Saving… / Opening account… | Name the pending operation, shared forms and `public/assets/js/main.js`. |
| Get Started as an Investor / Submit Investment Inquiry | Investor access / Investor sign-in | Offer a working path, `components/investor_portal.php`. |
| Welcome back, John! | Account overview | Identify the page and reserve the first screen for the balance, `views/dashboard/index.php`. |
| Recent Activity | Recent transactions / Last 30 days | State the record type and range, `shared/activity.php`. |
| My Accounts / Manage your bank accounts | Accounts | Remove the repeated label, `views/accounts/index.php`. |
| Initial Deposit Amount | Initial deposit ($) | Include the unit in the label, `views/accounts/create.php`. |
| Update Profile / Profile updated successfully | Save changes / Profile saved. | Describe the action and confirm it once, `public/profile.php`. |
| Download Report | These example reports are unavailable for download. | Make file availability explicit, `views/investor/index.php`. |
| Search documents… | Document name / Document type / Find reports | Persistent labels and a specific action, `views/investor/index.php`. |
| Missing recovery and missing-session feedback | Contact your bank to reset your password. / Sign-in is unavailable. Please try again later. | Provide the next available step without leaking internals, `shared/sign-in.php`. |

The review archive includes the complete interface source diff for literal text additions and removals, alongside the screenshot evidence. Short view paths above are relative to `resources/` or `resources/views/`.
