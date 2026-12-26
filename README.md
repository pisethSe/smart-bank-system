# SmartBank

SmartBank is a PHP banking application maintained by [pisethSe](https://github.com/pisethSe). This repository imports [sisovin/smart-bank-system at 4d3fbfa](https://github.com/sisovin/smart-bank-system/tree/4d3fbfa) with original commit authors retained. The source repository's tracked `.env` was excluded from the imported history. Use fresh local keys.

**Fresh installation limitation.** The supplied [database.sql](database.sql#L25) lacks `sessions.refresh_token_hash` and `sessions.revoked`. [Sign-in](app/controllers/AuthController.php#L123) writes the former and [session verification](app/middleware/AuthMiddleware.php#L23) reads the latter. Valid credentials against that schema lead to a service-unavailable response. The schema is unchanged and this repository includes no migration. Use a compatible development database to test signed-in pages.

## Local setup

Use PHP 8.4+ with PDO MySQL, mysqli, mbstring, GD and Argon2id support, Composer, Node.js with npm, and a local MySQL-compatible database. PHP needs a writable session directory for form protection and one-time messages. Keep the web root at `public/`.

```sh
git clone https://github.com/pisethSe/smart-bank-system.git
cd smart-bank-system
composer install
npm ci
cp .env.example .env
```

Set the database connection, unique keys and `APP_URL=http://127.0.0.1:8000` in `.env`. To inspect the supplied schema in a fresh, disposable database, run `mysql -u YOUR_LOCAL_USER -p < database.sql`. The SQL selects `smart_bank_system`. The sample scripts contain fixed role IDs that differ from the schema, and the investor email can collide with seeded records. Check role assignments by name before using test fixtures.

```sh
npm run build-prod
php -S 127.0.0.1:8000 -t public
```

Open [SmartBank locally](http://127.0.0.1:8000/). Use `npm run build-dev` for readable CSS or `npm run dev` while editing styles. The Tailwind input is `resources/css/input.css`. Both builds write the file served from `public/assets/css/main.css`.

## What works with a compatible database

- Visitors can register for an initial, zero-balance savings account and sign in.
- Customers can switch accounts, review balances, inspect receipt details, browse transaction history and compare deposit minimums.
- Investors can browse the existing example financial data, check assumptions in a compound-growth calculator and filter a document list. The examples are unsuitable for investment decisions.
- Signed-in users can update their profiles and sign out. Pages use the existing database session and role checks.

## Limits

- The transfer controller is empty. Additional funded accounts lack a working public submission path and account agreement. The original store method also references `audit_log` while the schema defines `audit_logs`. No new money movement has been enabled.
- Password resets, public inquiries, verified compliance documents and downloadable reports have no working service or files. The existing partnership endpoint only logs submissions. The interface does not request application data.
- Staff, manager and admin tools described in the original planning material are incomplete. `config/routes.php` contains declarations without a public dispatcher. The implemented pages use PHP entry points under `public/`.
- This is a development project. Use test records only. Security, legal and regulatory review remain necessary before handling real banking information.

## Checks

```sh
composer validate --no-check-publish
composer check-platform-reqs --no-dev
git ls-files -z -- '*.php' | xargs -0 -n1 php -l
node --check public/assets/js/main.js
npm run build-prod
```

See [the UI review](UI-AUDIT.md) for browser coverage and known gaps. [Report an issue](https://github.com/pisethSe/smart-bank-system/issues) without posting credentials or customer data.

## Attribution and licensing

The upstream README and Composer metadata specify MIT. The npm manifest specifies ISC. The imported revision has no standalone license file. Both declarations and original contributor credits are retained pending clarification from upstream.
