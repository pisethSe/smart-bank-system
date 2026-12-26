export type User = {
  id: number;
  name: string;
  role: string;
  username: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  address: string | null;
  dob: string | null;
};
export type Session = { user: User | null; csrf: string };
export type Account = {
  id: number;
  number: string;
  type: string;
  status: string;
  balance: number;
  interest_bps: number;
  created_at: string;
};
export type Entry = {
  source: string | null;
  destination: string | null;
  direction: "in" | "out" | "internal";
  description: string;
  status: string;
  amount: number;
  reference: string;
  created_at: string;
};
export type Bank = {
  accounts: Account[];
  entries: Entry[];
  more: boolean;
  minimums: Record<string, number>;
};
export type Investor = {
  portfolio: {
    portfolio_value: number;
    investments: { name: string; amount: number; date: string }[];
  };
  revenue: { labels: string[]; data: number[] };
  performance: Record<string, number>;
  market: {
    market_share: number;
    digital_adoption: number;
    customer_satisfaction: number;
    industry_growth: number[];
  };
  opportunities: { type: string; description: string; range: number[] }[];
  applications: {
    id: number;
    partnership_type: string;
    amount: number;
    created_at: string;
  }[];
  documents: { id: number; name: string; type: string; updated: string }[];
};
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
export const money = (cents: number) => usd.format(cents / 100);
export const capital = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);
export const label = (a: Account) =>
  capital(a.type) + " •••• " + a.number.slice(-4);
export const investor = (u: User) =>
  ["investor", "accredited_investor"].includes(u.role);
export function day(date: string) {
  return new Date(date.slice(0, 10) + "T12:00:00Z").toLocaleDateString(
    "en-US",
    { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" },
  );
}
export function signed(e: Entry) {
  const sign =
    e.status !== "completed" || e.direction === "internal"
      ? ""
      : e.direction === "in"
        ? "+"
        : "−";
  return sign + money(e.amount);
}
export function cents(input: string) {
  if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(input)) return null;
  const [d, f = ""] = input.split(".");
  return Number(d) * 100 + Number(f.padEnd(2, "0")) || null;
}
export function estimate(principal: number, years: number, rate: number) {
  const total = principal * Math.pow(1 + rate / 100, years);
  return Number.isSafeInteger(Math.round(total * 100)) &&
    principal > 0 &&
    Number.isInteger(years) &&
    years >= 1 &&
    years <= 100 &&
    rate >= -100
    ? Math.round(total * 100)
    : null;
}
export function points(data: number[]) {
  const high = Math.max(10, Math.ceil(Math.max(...data) / 10) * 10);
  return {
    high,
    values: data.map((n, i) => ({
      x: data.length === 1 ? 300 : 42 + (520 * i) / (data.length - 1),
      y: 215 - (n / high) * 188,
    })),
  };
}
