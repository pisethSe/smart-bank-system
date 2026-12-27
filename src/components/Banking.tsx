import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRightLeft,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
} from "lucide-react";
import { motion } from "motion/react";
import { api, fields, useLoad } from "@/lib/api";
import { exportReceipt } from "@/lib/export";
import { capital, cents, day, label, money, signed } from "@/lib/model";
import type { Account, Bank, Entry } from "@/lib/model";
import {
  Tabs,
  Action,
  Button,
  Loading,
  LoadingRows,
  Notice,
  DataList,
  useTask,
} from "./Controls";

type AccountView = {
  bank: Bank;
  selected?: Account;
  total: number;
};
function AccountSummary({
  bank,
  selected,
  total,
  overview = false,
}: AccountView & { overview?: boolean }) {
  const [visible, setVisible] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const { accounts } = bank;
  const single = accounts.length === 1;
  const current = selected ?? (single ? accounts[0] : undefined);
  const detail = !overview && !!selected;
  const hasList = !detail && (!single || !overview);
  const canTransfer = current
    ? current.status === "active"
    : accounts.some((a) => a.status === "active");
  const amount = current?.balance ?? total;
  const preview = accounts.slice(0, 3);
  if (selected && !preview.includes(selected))
    preview[preview.length - 1] = selected;
  const rows = overview && !expanded ? preview : accounts;
  const transferHref = "/transfer" + (current ? "?account=" + current.id : "");
  return (
    <div className="overview-summary">
      <section className="panel balance" aria-label="Account balance">
        <div>
          <div className="flex items-center gap-2">
            <strong>
              {detail
                ? current?.status === "active"
                  ? "Available balance"
                  : "Frozen balance"
                : current
                  ? label(current)
                  : "All accounts"}
            </strong>
            <button
              aria-label={visible ? "Hide balance" : "Show balance"}
              onClick={() => setVisible(!visible)}
              className="eye"
            >
              {visible ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>
          <motion.strong
            className="amount"
            key={String(visible) + amount}
            initial={{ opacity: 0.7, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {visible ? money(amount) : "••••••"}
          </motion.strong>
        </div>
        {detail ? (
          <Action href={"/transactions?account=" + selected.id}>
            View transactions
          </Action>
        ) : overview ? (
          canTransfer && (
            <Link className="btn" href={transferHref}>
              <ArrowLeftRight size={18} />
              Transfer
            </Link>
          )
        ) : (
          canTransfer && (
            <Action href="/accounts?action=create">Open account</Action>
          )
        )}
      </section>
      {hasList ? (
        <section
          className="account-list"
          aria-label={overview ? "Choose an account" : "Account details"}
        >
          {overview && (
            <div className="line">
              {selected ? (
                <Link className="link" href="/overview">
                  <ChevronLeft size={17} /> All accounts
                </Link>
              ) : (
                <h2>Accounts</h2>
              )}
              <Link
                className="link"
                href={
                  selected ? "/accounts?account=" + selected.id : "/accounts"
                }
              >
                {selected ? "Account details" : "View accounts"}
                <ChevronRight size={17} />
              </Link>
            </div>
          )}
          {rows.map((a) => (
            <Link
              className="account-row"
              key={a.id}
              aria-current={selected?.id === a.id ? "page" : undefined}
              href={(overview ? "/overview" : "/accounts") + "?account=" + a.id}
            >
              <span className="grow">
                {capital(a.type)}
                <small>•••• {a.number.slice(-4)}</small>
                {a.status !== "active" && (
                  <small className="text-amber-900">{capital(a.status)}</small>
                )}
              </span>
              {!single && (
                <strong>{visible ? money(a.balance) : "••••••"}</strong>
              )}
              <ChevronRight size={17} />
            </Link>
          ))}
          {overview && accounts.length > 3 && (
            <button
              className="link self-start"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Show fewer accounts" : "Show all accounts"}
            </button>
          )}
        </section>
      ) : (
        current && (
          <section>
            <div className="line">
              <h2>{overview ? "Account terms" : "Account details"}</h2>
              {overview ? (
                <Link className="link" href={"/accounts?account=" + current.id}>
                  Account details
                  <ChevronRight size={17} />
                </Link>
              ) : (
                canTransfer && (
                  <Link className="link" href={transferHref}>
                    <ArrowLeftRight size={17} />
                    Transfer money
                  </Link>
                )
              )}
            </div>
            <DataList
              data={{
                ...(detail ? { "Account number": current.number } : {}),
                "Interest rate": current.interest_bps / 100 + "%",
                Opened: day(current.created_at),
                ...(detail || current.status !== "active"
                  ? { Status: capital(current.status) }
                  : {}),
              }}
            />
          </section>
        )
      )}
      {overview && current && !single && (
        <div className="facts">
          <span>
            Interest rate <b>{current.interest_bps / 100}%</b>
          </span>
          <span>
            Opened <b>{day(current.created_at)}</b>
          </span>
        </div>
      )}
    </div>
  );
}
function Receipt({ entry: e }: { entry: Entry }) {
  const credit = e.status === "completed" && e.direction === "in";
  const Icon =
    e.direction === "internal"
      ? ArrowRightLeft
      : e.direction === "in"
        ? ArrowDownLeft
        : ArrowUpRight;
  const rows: [string, string][] = [
    ["Status", capital(e.status)],
    ["Reference", e.reference],
    ["Date", day(e.created_at)],
    ["Time", e.created_at.slice(11, 16) + " UTC"],
  ];
  if (e.source) rows.push(["From", "•••• " + e.source]);
  if (e.destination) rows.push(["To", "•••• " + e.destination]);
  return (
    <details className="entry">
      <summary
        onClick={(event) => {
          const selection = window.getSelection();
          if (
            event.detail &&
            selection &&
            !selection.isCollapsed &&
            event.currentTarget.contains(selection.anchorNode)
          )
            event.preventDefault();
        }}
      >
        <small className="when">{day(e.created_at)}</small>
        <span className={credit ? "direction credit" : "direction"}>
          <Icon size={18} />
        </span>
        <span className="payee">
          {e.description}
          {e.direction === "internal" && <small>Between your accounts</small>}
          {e.status !== "completed" && (
            <small className="text-amber-900">{capital(e.status)}</small>
          )}
        </span>
        <strong className={credit ? "credit" : ""}>{signed(e)}</strong>
        <ChevronRight size={17} />
      </summary>
      <div className="receipt">
        <DataList
          data={Object.fromEntries(rows.filter(([k]) => k !== "Date"))}
        />
        <button className="link" onClick={() => exportReceipt(signed(e), rows)}>
          <Download size={16} />
          Download receipt
        </button>
      </div>
    </details>
  );
}
function Activity({
  bank,
  selected,
  history,
  refreshing,
}: {
  bank: Bank;
  selected?: Account;
  history: boolean;
  refreshing?: boolean;
}) {
  const query = useSearchParams();
  const page = Math.max(1, Number(query.get("page") || 1));
  const all = "/transactions" + (selected ? "?account=" + selected.id : "");
  const link = (p: number) => {
    const q = new URLSearchParams(query);
    q.set("page", String(p));
    return "/transactions?" + q;
  };
  const filtered = !!(
    query.get("q") ||
    query.get("direction") ||
    query.get("sort")
  );
  return (
    <section aria-label="Activity" className={history ? undefined : "payments"}>
      {history ? (
        <form className="filters" action="/transactions" key={query.toString()}>
          {selected && (
            <input type="hidden" name="account" value={selected.id} />
          )}
          <label>
            Description or reference
            <input
              name="q"
              type="search"
              maxLength={80}
              defaultValue={query.get("q") ?? ""}
            />
          </label>
          <label>
            Direction
            <select
              name="direction"
              defaultValue={query.get("direction") ?? ""}
            >
              <option value="">All transactions</option>
              <option value="in">Money in</option>
              <option value="out">Money out</option>
              {!selected && <option value="internal">Between accounts</option>}
            </select>
          </label>
          <label>
            Sort by
            <select name="sort" defaultValue={query.get("sort") ?? "newest"}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="largest">Largest amount</option>
            </select>
          </label>
          <Button>Apply filters</Button>
          {filtered && <Link href={all}>Clear filters</Link>}
        </form>
      ) : (
        <div className="line activity-heading">
          <h2>Recent transactions</h2>
          <span className="muted">Last 30 days</span>
        </div>
      )}
      {!history && (
        <Link className="link full-list" href={all}>
          View all transactions
          <ChevronRight size={17} />
        </Link>
      )}
      <div className="records" aria-busy={refreshing}>
        {refreshing ? (
          <div role="status">
            <LoadingRows count={5} />
            <span className="sr-only">Loading transactions</span>
          </div>
        ) : (
          <>
            {!bank.entries.length && (
              <p className="empty">
                {history
                  ? page > 1
                    ? "No more transactions."
                    : filtered
                      ? "No matching transactions."
                      : "No transactions yet."
                  : "No transactions in the last 30 days."}
              </p>
            )}
            {bank.entries.map((entry) => (
              <Receipt key={entry.reference} entry={entry} />
            ))}
            {history && (page > 1 || bank.more) && (
              <nav className="line mt-5" aria-label="Transaction pages">
                {page > 1 && (
                  <Link className="link" href={link(page - 1)}>
                    <ChevronLeft size={17} />
                    Previous page
                  </Link>
                )}
                {bank.more && (
                  <Link className="link ml-auto" href={link(page + 1)}>
                    Next page
                    <ChevronRight size={17} />
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
}
function Payment({
  bank,
  selected,
  opening,
  csrf,
}: {
  bank: Bank;
  selected?: Account;
  opening: boolean;
  csrf: string;
}) {
  const query = useSearchParams();
  const types = Object.keys(bank.minimums);
  const [type, setType] = useState(
    types.find((t) => t === query.get("type")) || types[0],
  );
  const [amount, setAmount] = useState("");
  const [review, setReview] = useState<Record<string, string> | null>(null);
  const [result, setResult] = useState<{
    reference: string;
    account: number | null;
  } | null>(null);
  const { busy, error, run, setError } = useTask();
  const accounts = bank.accounts.filter((a) => a.status === "active");
  const [source, setSource] = useState(selected?.id ?? accounts[0]?.id);
  const ref = useRef("");
  const from = accounts.find((a) => a.id === source);
  const minimum = opening ? bank.minimums[type] : 1;
  const value = cents(amount);
  const invalid =
    !!amount && (!value || value < minimum || value > (from?.balance ?? 0));
  const heading = opening ? "Open account" : "Transfer money";
  const [recipient, setRecipient] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (invalid) return;
    const data = fields(e);
    if (!opening && data.to === from?.number) {
      setError("Choose a different account.");
      return;
    }
    if (!ref.current) ref.current = crypto.randomUUID();
    setReview({ ...data, reference: ref.current });
    setError("");
  }
  function confirm() {
    void run(async () =>
      setResult(await api(opening ? "accounts" : "transfer", review!, csrf)),
    );
  }
  if (!from)
    return (
      <>
        <h1>{heading}</h1>
        <p className="empty">You need an active account to continue.</p>
        <Link href="/accounts">View accounts</Link>
      </>
    );
  const destination = opening ? capital(type) + " account" : recipient;
  const summary = {
    From: label(from),
    To: destination,
    ...(review?.description ? { Description: review.description } : {}),
  };
  const paymentSummary = (
    <div className="overview-summary payment-summary">
      <section className="panel balance">
        <div>
          <strong>{opening ? "Initial deposit" : "Transfer amount"}</strong>
          <span className="amount">{money(value || 0)}</span>
        </div>
      </section>
      <DataList
        data={result ? { ...summary, Reference: result.reference } : summary}
      />
    </div>
  );
  if (result)
    return (
      <>
        <h1>{opening ? "Account opened" : "Transfer complete"}</h1>
        {paymentSummary}
        <div className="actions mt-6">
          <Action
            href={
              result.account
                ? "/accounts?account=" + result.account
                : "/transactions?q=" + result.reference
            }
          >
            {opening ? "View account" : "View transfer"}
          </Action>
          <Link href="/overview">Overview</Link>
        </div>
      </>
    );
  return (
    <>
      <h1>
        {review
          ? opening
            ? "Review new account"
            : "Review transfer"
          : heading}
      </h1>
      <Notice message={error} />
      {review && (
        <section>
          {paymentSummary}
          <div className="actions mt-6">
            <Button onClick={confirm} disabled={busy}>
              {busy
                ? "Processing…"
                : opening
                  ? "Confirm opening"
                  : "Confirm transfer"}
            </Button>
            <button
              className="link"
              disabled={busy}
              onClick={() => {
                setReview(null);
                setError("");
              }}
            >
              Edit details
            </button>
          </div>
        </section>
      )}
      <form
        className={review ? "hidden" : opening ? "split" : "task"}
        onSubmit={submit}
        onChange={() => {
          ref.current = "";
          setError("");
        }}
      >
        {opening && (
          <fieldset>
            <legend>Account type</legend>
            <div className="choices">
              {types.map((t) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="type"
                    value={t}
                    checked={type === t}
                    onChange={() => {
                      setType(t);
                      const url = new URL(location.href);
                      url.searchParams.set("type", t);
                      history.replaceState(null, "", url);
                    }}
                  />
                  <span>
                    {capital(t)}
                    <small>Minimum deposit {money(bank.minimums[t])}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="stack payment-fields">
          {opening && <h2>Funding</h2>}
          <label>
            From account
            <select
              name="from"
              value={source}
              onChange={(e) => {
                const url = new URL(location.href);
                url.searchParams.set("account", e.target.value);
                history.replaceState(null, "", url);
                setSource(Number(e.target.value));
              }}
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {label(a)} ({money(a.balance)})
                </option>
              ))}
            </select>
          </label>
          {!opening && (
            <label>
              To account number
              <input
                name="to"
                list="destinations"
                value={recipient}
                onChange={(e) =>
                  setRecipient(e.target.value.trim().toUpperCase())
                }
                autoComplete="off"
                maxLength={20}
                required
              />
              <datalist id="destinations">
                {accounts
                  .filter((a) => a.id !== source)
                  .map((a) => (
                    <option key={a.id} value={a.number}>
                      {label(a)}
                    </option>
                  ))}
              </datalist>
            </label>
          )}
          <label>
            {opening ? "Initial deposit ($)" : "Amount ($)"}
            <input
              type="text"
              name="amount"
              inputMode="decimal"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              maxLength={13}
            />
            <small aria-live="polite" className={invalid ? "text-red-800" : ""}>
              {!amount
                ? ""
                : !value
                  ? "Enter a valid amount in dollars and cents."
                  : value < minimum
                    ? money(minimum - value) + " below the minimum."
                    : value > from.balance
                      ? "Insufficient funds."
                      : "Remaining balance " + money(from.balance - value)}
            </small>
          </label>
          {!opening && (
            <label>
              Description (optional)
              <input name="description" maxLength={100} />
            </label>
          )}
          <div className="actions">
            <Button disabled={invalid}>
              {opening ? "Review account" : "Review transfer"}
            </Button>
            <Link
              href={
                (opening ? "/accounts" : "/overview") +
                (selected ? "?account=" + selected.id : "")
              }
            >
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </>
  );
}
export default function Banking({
  path,
  csrf,
}: {
  path: string;
  csrf: string;
}) {
  const query = useSearchParams();
  const history = path === "/transactions";
  const account = query.get("account");
  const params = new URLSearchParams();
  for (const key of history
    ? ["account", "direction", "page", "sort", "q"]
    : ["account"])
    if (query.get(key)) params.set(key, query.get(key)!);
  if (!history) params.set("recent", "1");
  const { data: bank, error, refreshing } = useLoad<Bank>("accounts?" + params);
  if (error)
    return (
      <>
        <Notice message={error} />
        <Link href="/accounts">View accounts</Link>
      </>
    );
  if (!bank) return <Loading path={path} />;
  const selected = bank.accounts.find((a) => String(a.id) === account);
  const total = bank.accounts.reduce((sum, a) => sum + a.balance, 0);
  if (
    path === "/transfer" ||
    (path === "/accounts" && query.get("action") === "create")
  )
    return (
      <Payment
        key={path}
        bank={bank}
        csrf={csrf}
        selected={selected}
        opening={path === "/accounts"}
      />
    );
  if (!bank.accounts.length && !history)
    return (
      <>
        <h1>Accounts</h1>
        <p className="empty">You have no active accounts.</p>
        <Link href="/transactions">View transaction history</Link>
      </>
    );
  if (path === "/accounts")
    return (
      <>
        {selected && (
          <Link className="link mb-2" href="/accounts">
            <ChevronLeft size={17} />
            All accounts
          </Link>
        )}
        <h1>{selected ? label(selected) : "Accounts"}</h1>
        <AccountSummary bank={bank} selected={selected} total={total} />
      </>
    );
  const current =
    selected ||
    (!history && bank.accounts.length === 1 ? bank.accounts[0] : undefined);
  const switchTo = (id: string) => {
    const params = new URLSearchParams(query);
    params.delete("page");
    if (id) params.set("account", id);
    else params.delete("account");
    if (id && params.get("direction") === "internal")
      params.delete("direction");
    return path + (params.size ? "?" + params : "");
  };
  return (
    <>
      <h1>{history ? "Transactions" : "Account overview"}</h1>
      {history && (bank.accounts.length > 1 || selected) && (
        <Tabs
          label="Choose an account"
          active={account || ""}
          items={[
            { name: "All accounts", value: "", href: switchTo("") },
            ...bank.accounts.map((a) => ({
              name: label(a),
              value: String(a.id),
              href: switchTo(String(a.id)),
            })),
          ]}
        />
      )}
      {!history && (
        <AccountSummary
          bank={bank}
          selected={selected}
          total={total}
          overview
        />
      )}
      <Activity
        bank={bank}
        selected={current}
        history={history}
        refreshing={refreshing}
      />
    </>
  );
}
