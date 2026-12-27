# SmartBank

[pisethSe](https://github.com/pisethSe) maintains this local banking application. It uses Laravel 13.49 with SQLite, Next.js 16.5 with TypeScript, and Tailwind CSS 4. The [interface review](DESIGN-REVIEW.md) covers the current layout. The [original design audit](UI-AUDIT.md) covers the earlier PHP version.

## Run locally

Use PHP 8.3 or later with PDO SQLite, mbstring, DOM, XML and Argon2id support, Composer 2, and Node.js 22.13 or later with npm. The tested environment used PHP 8.4 and Node.js 24. Use a separate SQLite database for each local installation.

```sh
git clone https://github.com/pisethSe/smart-bank-system.git
cd smart-bank-system
npm ci
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
cd ..
```

To explore funded accounts and the investor portal, run this optional command once on a new database. Enter a local demo password of at least 12 characters at the Bash prompt. The seeder creates `customer1` and `investor1` with that password. The customer has a savings account and a checking account. Try transferring between them using the destination account number shown in Accounts.

```bash
read -rs -p 'Local demo password: ' DEMO_PASSWORD
DEMO_PASSWORD="$DEMO_PASSWORD" php backend/artisan db:seed
unset DEMO_PASSWORD
```

From the project root run `npm run api` in one terminal and `npm run dev -- --hostname 127.0.0.1` in another. Open [SmartBank](http://127.0.0.1:3000). Keep the same hostname for sign-in and recovery links. Next.js proxies `/api` to Laravel on port 8000. To change the addresses, set `APP_URL` in `backend/.env` to the public frontend origin and `API_ORIGIN` in the Next.js environment to the private API origin before starting or building.

## What works locally

- **Access** — Register, sign in, edit your profile, reset a password and sign out. Laravel handles sessions, role checks, throttling and CSRF protection. The default mail driver writes reset links to `backend/storage/logs/laravel.log`. Keep this file private. Email delivery needs a configured mail transport.
- **Banking** — New customers start with a zero-balance savings account. Additional accounts require funding from an existing active account. Transfers only move balances within the local SmartBank database. The ledger stores integer cents and records both sides of a transfer in one transaction. Repeating an identical request reference returns the prior result.
- **Overview** — Compare balances, hide them together or select a row to narrow activity. Transfer carries the selected account into the form. Hiding balances leaves recent transaction amounts visible.
- **Activity** — Select an account, search, filter, sort or page through transactions. These selections survive reloads. Expand a row for the reference, amounts and a transparent PNG receipt.
- **Investor tools** — Explore the example revenue series with the pointer, slider or arrow keys. Download a transparent SVG or the sample CSV. Adjust investment assumptions, filter the report index or save a partnership application locally. The original project supplies illustrative figures and document names only. Live feeds, verified compliance evidence and the underlying report files are unavailable.
- **Interaction** — Press feedback, tab selection and chart tracking use spring motion with the operating system's reduced-motion preference. The application keeps the native pointer.

## Verify

See [the verification report](VERIFICATION.md) for the tested environment, results and limitations.

After setup, stop local servers so ports 8000 and 3100 are available. To change the API port, set the same loopback origin before the build and browser tests, for example with `export API_ORIGIN=http://127.0.0.1:8578`. Install the Playwright browser once with `npx playwright install chromium` or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to an installed Chromium executable.

```sh
cd backend
composer validate --no-check-publish
composer check-platform-reqs
composer lint
composer test
cd ..
npm test
npm run lint
npm run format:check
npm run typecheck
npm run build
npm run test:e2e
```

Use `composer format` inside `backend` and `npm run format` at the root for automatic fixes. PHPUnit uses in-memory SQLite. The browser suite starts the production build with a local Laravel server, a temporary seeded database and a temporary application key. It runs with automatic retries disabled.

## Migration notes

The [previous PHP version](https://github.com/pisethSe/smart-bank-system/tree/6593670ed18c6b47fa8dd5f531df508baabfd427) expected `sessions.refresh_token_hash` and `sessions.revoked`, which the supplied MySQL schema lacks. The historical [database.sql](database.sql) and [inserts.sql](inserts.sql) are unchanged. The new installation uses [Laravel migrations](backend/database/migrations) and Laravel database sessions. Existing MySQL records and sessions are not imported. Keep the project root private and serve only through Next.js and Laravel.

Legacy page links redirect to the corresponding Next.js screens. Investor requests for `financial-data`, `documents` and `submit-application` redirect to the Laravel API. API clients must obtain the session cookie and CSRF token via `GET /api/session` and pass the token as `X-CSRF-TOKEN` on writes. See [the API routes](backend/routes/web.php) and [browser client](src/lib/api.ts).

Use test data only. The application has no external payment or settlement integration. A real banking deployment requires independent security and compliance review.

## Attribution and licensing

This repository imports [sisovin/smart-bank-system at 4d3fbfa](https://github.com/sisovin/smart-bank-system/tree/4d3fbfa) with original authors retained. The source repository's tracked `.env` was excluded from the imported history. Generate fresh local keys.

The upstream README and Composer metadata specify MIT. The npm manifest specifies ISC. The imported revision has no standalone license file. Both declarations and original contributor credits are retained pending clarification from upstream. [Report an issue](https://github.com/pisethSe/smart-bank-system/issues) without posting credentials or customer data.
