import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import type { FormEvent } from "react";
import { motion } from "motion/react";
import {
  Download,
  LayoutDashboard,
  ChartLine,
  BriefcaseBusiness,
  Globe,
  ShieldCheck,
  Handshake,
  Files,
} from "lucide-react";
import { api, fields, useLoad } from "@/lib/api";
import { exportChart, download } from "@/lib/export";
import { day, estimate, money, points, capital } from "@/lib/model";
import type { Investor } from "@/lib/model";
import {
  Action,
  Button,
  DataList,
  Disclosure,
  Loading,
  Notice,
  useTask,
} from "./Controls";

const sections = {
  overview: { name: "Overview", Icon: LayoutDashboard },
  performance: { name: "Financial performance", Icon: ChartLine },
  opportunities: { name: "Opportunities", Icon: BriefcaseBusiness },
  market: { name: "Market analysis", Icon: Globe },
  compliance: { name: "Compliance", Icon: ShieldCheck },
  partnership: { name: "Partnerships", Icon: Handshake },
  reports: { name: "Reports", Icon: Files },
};
export function investorSection(key: string | null) {
  return key && Object.hasOwn(sections, key)
    ? (key as keyof typeof sections)
    : "overview";
}
export const investorLinks = Object.entries(sections).map(([value, item]) => ({
  ...item,
  href: "/investor?section=" + value,
}));
function Revenue({ revenue }: { revenue: Investor["revenue"] }) {
  const chart = useRef<SVGSVGElement>(null);
  const [index, choose] = useState(revenue.data.length - 1);
  const { high, values } = points(revenue.data);
  if (!values.length) return <p>No revenue figures are available.</p>;
  const active = values[index];
  return (
    <section className="chart">
      <div className="line">
        <h2>Monthly revenue ($M)</h2>
        <output aria-live="polite">
          {revenue.labels[index]} {money(revenue.data[index] * 100)} million
        </output>
      </div>

      <svg
        ref={chart}
        viewBox="0 0 600 260"
        role="img"
        aria-label="Example monthly revenue in millions of dollars"
        fontFamily="Arial, sans-serif"
        fontSize="16"
        fill="#475569"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * 600;
          choose(
            Math.max(
              0,
              Math.min(
                values.length - 1,
                Math.round(((x - 42) / 520) * (values.length - 1)),
              ),
            ),
          );
        }}
      >
        <title>SmartBank example revenue in millions of dollars</title>
        {[0, 1, 2, 3, 4, 5].map((n) => {
          const y = 215 - (n * 188) / 5;
          return (
            <g key={n}>
              <line x1="42" y1={y} x2="562" y2={y} stroke="#cbd5e1" />
              <text x="28" y={y + 5} textAnchor="end">
                {(high * n) / 5}
              </text>
            </g>
          );
        })}
        <polyline
          points={values.map((p) => p.x + "," + p.y).join(" ")}
          stroke="#1e3a8a"
          fill="none"
          strokeWidth="3"
        />
        {values.map(({ x, y }, i) => (
          <g key={i}>
            <rect x={x - 4} y={y - 4} width={8} height={8} fill="#1e3a8a" />
            <text x={x} y={246} textAnchor="middle">
              {revenue.labels[i]}
            </text>
          </g>
        ))}
        <motion.rect
          data-cursor=""
          width={14}
          height={14}
          fill="#087254"
          stroke="white"
          strokeWidth={2}
          initial={false}
          animate={{ x: active.x - 7, y: active.y - 7 }}
        />
      </svg>
      <input
        aria-label="Revenue month"
        aria-valuetext={revenue.labels[index]}
        type="range"
        min={0}
        max={values.length - 1}
        value={index}
        onChange={(e) => choose(e.target.valueAsNumber)}
      />
      <Disclosure title="Revenue by month">
        <DataList
          data={Object.fromEntries(
            revenue.labels.map((l, i) => [
              l,
              money(revenue.data[i] * 100) + " million",
            ]),
          )}
        />
      </Disclosure>
      <button
        className="link mt-3"
        onClick={() => chart.current && exportChart(chart.current)}
      >
        <Download size={16} />
        Export chart as SVG
      </button>
    </section>
  );
}
function Calculator() {
  const [amount, setAmount] = useState("1000");
  const [years, setYears] = useState("5");
  const [rate, setRate] = useState("5");
  const total = estimate(+amount, +years, +rate);
  const valid = amount && rate && years && total !== null;
  return (
    <section className="stack calculator">
      <h2>Investment calculator</h2>
      <div className="fields">
        <label>
          Initial investment ($)
          <input
            type="number"
            value={amount}
            min=".01"
            step=".01"
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <label>
          Annual return (%)
          <input
            type="number"
            value={rate}
            min="-100"
            step=".01"
            onChange={(e) => setRate(e.target.value)}
          />
        </label>
      </div>
      <label>
        Years{" "}
        <input
          type="number"
          min={1}
          max={100}
          value={years}
          onChange={(e) => setYears(e.target.value)}
        />
      </label>
      <input
        aria-label="Investment term"
        type="range"
        min={1}
        max={100}
        value={years}
        onChange={(e) => setYears(e.target.value)}
      />
      <div className="panel estimate">
        Estimated value
        <output aria-live="polite" className="amount">
          {valid ? money(total) : "Check the values"}
        </output>
        <small>Annual compounding before taxes and fees</small>
      </div>
    </section>
  );
}
function Partnership({ data, csrf }: { data: Investor; csrf: string }) {
  const [saved, setSaved] = useState(0);
  const { busy, run, error } = useTask();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = fields(event);
    void run(async () => {
      const result = await api<{ id: number }>(
        "investor/partnership-application",
        input,
        csrf,
      );
      setSaved(result.id);
    });
  }
  return (
    <div className={data.applications.length ? "split" : "task"}>
      {saved ? (
        <Notice ok message={"Application " + saved + " saved in SmartBank."} />
      ) : (
        <form onSubmit={submit} className="stack">
          <div className="fields">
            <label>
              Partnership type
              <select name="partnership_type">
                {data.opportunities.map((o) => (
                  <option key={o.type}>{o.type}</option>
                ))}
              </select>
            </label>
            <label>
              Investment amount ($)
              <input
                name="investment_amount"
                type="number"
                min=".01"
                step=".01"
                required
              />
            </label>
          </div>
          <label>
            Message
            <textarea name="message" rows={3} maxLength={2000} required />
          </label>
          <p className="muted">
            This application stays in SmartBank. No funds will move.
          </p>
          <Notice message={error} />
          <Button disabled={busy}>
            {busy ? "Saving…" : "Save application"}
          </Button>
        </form>
      )}
      {!!data.applications.length && (
        <section>
          <h2>Previous applications</h2>
          {data.applications.map((a) => (
            <div className="line row" key={a.id}>
              <span>
                {a.partnership_type}
                <small>{day(a.created_at)}</small>
              </span>
              <strong>{money(a.amount)}</strong>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
function Reports({ data }: { data: Investor }) {
  const params = useSearchParams(),
    q = params.get("q") || "",
    type = params.get("type") || "";
  const docs = data.documents.filter(
    (doc) =>
      (!type || doc.type === type) &&
      doc.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <form key={params.toString()} action="/investor" className="filters">
        <input type="hidden" name="section" value="reports" />
        <label>
          Document name
          <input name="q" type="search" defaultValue={q} />
        </label>
        <label>
          Document type
          <select name="type" defaultValue={type}>
            <option value="">All types</option>
            {[...new Set(data.documents.map((d) => d.type))].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <Button>Find reports</Button>
        {(type || q) && (
          <Link href="/investor?section=reports">Clear filters</Link>
        )}
      </form>
      {docs.length ? (
        <>
          <p className="muted">The original report files are unavailable.</p>
          {docs.map((doc) => (
            <div className="line row" key={doc.id}>
              <span>
                {doc.name}
                <small>{doc.type}</small>
              </span>
              <time>{day(doc.updated)}</time>
            </div>
          ))}
        </>
      ) : (
        <p className="empty">No reports match these filters.</p>
      )}
      <button
        className="link mt-6"
        onClick={() =>
          download(
            new Blob(
              [
                [
                  "Month,Example revenue (USD millions)",
                  ...data.revenue.labels.map(
                    (name, i) => name + "," + data.revenue.data[i],
                  ),
                ].join("\n"),
              ],
              { type: "text/csv" },
            ),
            "smartbank-example-revenue.csv",
          )
        }
      >
        <Download size={16} />
        Download sample revenue CSV
      </button>
    </>
  );
}
export default function Investments({ csrf }: { csrf: string }) {
  const router = useRouter();
  const section = investorSection(useSearchParams().get("section"));
  const { data, error } = useLoad<Investor>("investor");
  useEffect(() => {
    const name = location.hash.slice(1);
    if (Object.hasOwn(sections, name))
      router.replace("/investor?section=" + name);
  }, [router]);
  if (!data) return <Loading path="/investor" error={error} />;
  const { portfolio, opportunities, market, performance } = data;
  return (
    <>
      <h1>
        {section === "overview" ? "Investor overview" : sections[section].name}
      </h1>
      {["overview", "performance", "opportunities", "market"].includes(
        section,
      ) && <p className="notice">Sample figures. Live data is unavailable.</p>}
      {section === "overview" && (
        <div className="overview-summary">
          <section className="balance panel">
            <div>
              <h2>Portfolio value</h2>
              <strong className="amount">
                {money(portfolio.portfolio_value * 100)}
              </strong>
            </div>
            <Action href="/investor?section=performance">
              Financial performance
            </Action>
          </section>
          <section>
            <h2>Selected investments</h2>
            {portfolio.investments.map((a) => (
              <div key={a.name} className="line row">
                <span>
                  {a.name}
                  <small>{day(a.date)}</small>
                </span>
                <strong>{money(a.amount * 100)}</strong>
              </div>
            ))}
          </section>
        </div>
      )}
      {section === "performance" && (
        <div className="split">
          <Revenue revenue={data.revenue} />
          <section>
            <h2>Margins and ratios</h2>
            <DataList
              data={Object.fromEntries(
                Object.entries(performance).map(([name, n]) => [
                  (
                    {
                      roe: "Return on equity",
                      roa: "Return on assets",
                      debt_equity_ratio: "Debt to equity",
                    } as Record<string, string>
                  )[name] || capital(name.replaceAll("_", " ")),
                  n + (name.endsWith("ratio") ? "" : "%"),
                ]),
              )}
            />
            <Disclosure title="Revenue by service">
              <DataList
                data={{
                  "Digital banking": "45%",
                  "Traditional services": "30%",
                  "Investment products": "15%",
                  "Other services": "10%",
                }}
              />
            </Disclosure>
          </section>
        </div>
      )}
      {section === "opportunities" && (
        <div className="split">
          <section>
            <h2>Investment options</h2>
            {opportunities.map((o) => (
              <Disclosure key={o.type} title={o.type}>
                <p>{o.description}</p>
                {money(o.range[0] * 100)} to {money(o.range[1] * 100)}
              </Disclosure>
            ))}
          </section>
          <Calculator />
        </div>
      )}
      {section === "market" && (
        <div className="split">
          <section>
            <h2>Digital banking market size</h2>
            <DataList
              data={Object.fromEntries(
                market.industry_growth.map((v, i) => [
                  String(2020 + i) + (i >= 4 ? " estimate" : ""),
                  "$" + v + " trillion",
                ]),
              )}
            />
          </section>
          <section>
            <h2>Market position</h2>
            <DataList
              data={{
                "SmartBank market share": market.market_share + "%",
                "Digital adoption": market.digital_adoption + "%",
                "Customer satisfaction":
                  market.customer_satisfaction + " out of 5",
              }}
            />
          </section>
        </div>
      )}
      {section === "compliance" && (
        <p className="empty">No verified compliance documents are available.</p>
      )}
      {section === "partnership" && <Partnership data={data} csrf={csrf} />}
      {section === "reports" && <Reports data={data} />}
    </>
  );
}
