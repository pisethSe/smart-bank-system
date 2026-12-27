# SmartBank interface review

The approved layout places the total beside the account list on desktop. On phones the total comes first, with Transfer beside it. The starting point was [the Laravel and Next.js version](https://github.com/pisethSe/smart-bank-system/tree/86cdefc13e958251a886d312e4646c5ae03e6d7a). The [earlier PHP review](UI-AUDIT.md) covers a different implementation.

## Priorities and evidence

| Priority | What got in the way | Change and evidence |
| --- | --- | --- |
| High | Comparing account balances required switching tabs. That could also change the activity being reviewed. | The overview shows the total and account balances together. Selecting a row changes the total to that account’s balance and filters its transactions. Reloading restores the selection. One visibility button masks the total and every listed balance. Transaction amounts remain readable. |
| High | On phones, starting a transfer meant finding the navigation menu. Customers could have to select the source again. | Transfer sits beside the balance. A mobile browser test selected checking, followed Transfer, switched the source, reloaded and returned to the selected account. A separate test reviewed, edited and confirmed a transfer. |
| High | Large rows pushed payments below the first screen. | At 1280 × 800 the amount ends at 212 px, down from 360 px. The first transaction starts at 389 px, down from 477 px. All five recent rows fit at both 1280 × 800 and 390 × 844 with the two seeded accounts. Long descriptions can wrap. |
| Medium | Seven investor tabs repeated the navigation area and wrapped on phones. | Every section is available from the sidebar or menu. The section URL still works after a refresh or a change in viewport size. |
| Medium | The home page separated registration from sign-in with an extra panel. Several forms stretched across the entire window. | Registration follows sign-in. Forms use a single reading order or labeled groups. Captures cover the five requested widths. |

## Screen review

| Screen | Problem, decision and check |
| --- | --- |
| Home | The introduction repeated the purpose of the app. Removed the paragraph and outlined the link to registration below the sign-in button. Checked mobile registration from this link. |
| Sign in | Recovery sat below the action, away from the password. Moved it beside the field and added a keyboard-accessible visibility button. A rejected login clears the field and restores masking. |
| Investor access | Separate sign-in links implied separate credentials screens. The investor link now focuses the shared username field. Checked the open and closed views and direct URL. |
| Registration | A wide form put section names on separate lines. Desktop labels now sit alongside the field groups. On phones they stack. A registration test created a customer with an empty account. |
| Recovery | Reset and sign-in actions competed for attention. Recovery uses the same narrow column as sign-in, with one primary action. Tested the neutral email response and invalid token handling. |
| Account overview | The total, transfer action and accounts now form one group. The full transaction link stays next to the heading on desktop and follows the list on mobile. Checked the active, hidden and empty states. |
| Selected account | Selecting an account used to require looking back to the tabs. The current row remains marked, with a route back to All accounts and a direct detail link. The preview includes a selected account even when it falls beyond the first three. |
| Accounts | A full-width summary pushed the list down. The list now sits beside the balance on larger screens. Full-row links open details. Open account appears when there is an active funding source. |
| Account details | The number, interest and status were below the balance. They now sit beside it. Tested access to the scoped transaction history and checked the transfer link. |
| Open account | Three horizontal choices squeezed the deposit requirements. The account types now form a list with funding inputs beside it or below it. Tested a deposit below the minimum and a funded opening. |
| Transfer | The source, destination and amount shared a wide form. They now read top to bottom. Review and confirmation isolate the amount beside the transfer details. A browser test checked insufficient funds, edits and the resulting transaction. |
| Transactions | Dates under every description made desktop scanning slower. Dates now align in one column. Phone layouts keep the date beneath the description. Verified filtering, sorting, clear and reload. |
| Receipt | The old receipt inset no longer matched the description. Its left edge now follows the date and direction columns. Enter opens the row. A downloaded receipt retained its transparent background. |
| Customer profile | Reused registration groups so personal and sign-in details align. The mobile test saved an address and confirmed it after a refresh. |
| Investor profile | The same form shows only the sign-in fields relevant to that role. Checked both role layouts and their input labels. |
| Investor overview | The portfolio list was beneath a full-width summary. The two now share a row on larger screens. The sample-data notice remains visible above both. |
| Financial performance | Repeated units used space above the chart. The heading states the units and the selected value includes its month. Tested keyboard and pointer selection, one-point chart calculations and the SVG export. |
| Opportunities | The calculator followed the entire list. Options and calculator now sit together on desktop. Changing the term updated the estimated value. |
| Market analysis | Estimates need to remain distinct from historic figures. Kept the labeled series and market position together, and checked that the estimate label survived the navigation change. |
| Compliance | There are no verified documents. Kept a single empty-state sentence and no download control. Verified the message from the sidebar. |
| Partnerships | Earlier applications could fall below a long form. Saved applications appear beside the form when present. Tested a submission and a page reload. |
| Reports | The catalog contains document metadata only. The filter and unavailable-files message remain visible and the sample CSV is a separate action. Tested search, no results, reload, clear and download. |

## Wording and code removed

| Before | After | Why |
| --- | --- | --- |
| Total balance | All accounts | Identifies what the sum includes. |
| View accounts in the balance panel | Transfer in the panel and View accounts above the account list | Each action stays with the data it affects. |
| Check your balance, review transactions and transfer money between SmartBank accounts. | Removed | Registration and sign-in already state the next actions. |
| These figures are examples. Live financial data is unavailable. | Sample figures. Live data is unavailable. | Keeps the limitation visible without repeating the topic. |
| Monthly revenue and a separate Millions of dollars label | Monthly revenue ($M) | Consolidates the axis units into the chart heading. |

The customer overview and account list now share one account summary, including its privacy state. One set of investor section definitions supplies titles, icons and links. The separate investor tab block, landing page promotion, old balance actions, duplicate transaction date placement and their unused styles were removed. Transaction history still uses the existing tabs. The form controls, receipt export, reduced-motion setting, keyboard behavior and bank colors remain in use. No runtime dependencies, server endpoints, roles or database tables changed in this pass.

## Design references

- [Mercury](https://mobbin.com/screens/607720b2-bd1f-4d7f-90e0-aa31e341fd92?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) informed the navigation and placement of Transfer by the balance. [Rocket Money](https://mobbin.com/screens/f075dbe0-f75d-4955-9fbb-bca17ef8bb3d?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) informed the account list and date column.
- [PayPal](https://mobbin.com/screens/54dfc63c-586c-470e-bf56-2c38502daeca?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) places recovery and registration near sign-in. [Gusto](https://mobbin.com/screens/faab7a02-dc26-462b-b0f9-0a4a5245a65e?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) provides password visibility at the field.
- [Mercury](https://mobbin.com/screens/c3b0eb41-3e3f-4bec-a3b5-495a05ea7418?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) groups transfer inputs in one reading column. [Quicken](https://mobbin.com/screens/ac605032-527c-4193-a824-44620a60c79c?utm_source=chatgpt&utm_medium=ai-assistant&utm_source_platform=mcp) keeps the investment summary close to holdings.

The exact wording, responsive breakpoints, mobile placement and privacy behavior are specific to SmartBank. [Verification](VERIFICATION.md) records coverage and limits. Live investment figures, original report files and verified compliance documents still require a source. No external banking or delivery service was connected.
