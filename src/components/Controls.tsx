import { motion, MotionConfig } from "motion/react";
import { useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";

export const spring = {
  type: "spring",
  stiffness: 460,
  damping: 32,
  mass: 0.7,
} as const;
export function Motion({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={spring}>
      {children}
    </MotionConfig>
  );
}
export function Button({
  className = "",
  children,
  ...props
}: ComponentProps<typeof motion.button>) {
  return (
    <motion.button
      {...props}
      whileTap={{ scale: 0.974 }}
      className={"btn " + className}
    >
      {children}
    </motion.button>
  );
}
export function useTask() {
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(work: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setError("");
    setBusy(true);
    try {
      await work();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  return { busy, error, run, setError };
}
export function Notice({
  message,
  ok = false,
}: {
  message?: string;
  ok?: boolean;
}) {
  if (!message) return null;
  return (
    <p role={ok ? "status" : "alert"} className={ok ? "success" : "error"}>
      {message}
    </p>
  );
}
export function LoadingRows({ count = 3 }: { count?: number }) {
  return (
    <div aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div className="line h-16" key={i}>
          <div className="w-2/5 h-5 rounded bg-slate-100" />
          <div className="w-1/5 h-5 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
export function Loading({ error, path }: { error?: string; path: string }) {
  if (error)
    return (
      <div>
        <Notice message={error} />
        <button className="link" onClick={() => location.reload()}>
          Try again
        </button>
      </div>
    );
  const simple = ["/", "/login", "/recover"].includes(path);
  const overview = path === "/overview";
  const split = overview || path === "/accounts" || path === "/investor";
  return (
    <div className={simple ? "auth" : undefined} aria-busy="true" role="status">
      <span className="sr-only">Loading</span>
      <div
        className={`mb-6 h-9 w-52 rounded bg-slate-100 ${simple ? "mx-auto" : ""}`}
      />
      {split ? (
        <div className="overview-summary">
          <div className="rounded-xl bg-slate-100 h-28 sm:h-50" />
          <LoadingRows />
        </div>
      ) : (
        <div className={simple || path === "/transfer" ? "task" : undefined}>
          <LoadingRows count={4} />
        </div>
      )}
      {overview && (
        <div className="mt-8">
          <div className="h-11 mb-3" />
          <LoadingRows count={5} />
        </div>
      )}
    </div>
  );
}
export function Disclosure({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <details className="disclosure">
      <summary>
        {title}
        <ChevronDown size={18} />
      </summary>
      <div className="pb-4 pt-1">{children}</div>
    </details>
  );
}
export function DataList({ data }: { data: Record<string, ReactNode> }) {
  return (
    <dl className="data-list">
      {Object.entries(data).map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Action({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link className="btn" href={href}>
      {children}
      <ChevronRight size={17} />
    </Link>
  );
}
export function Tabs({
  items,
  active,
  label,
}: {
  items: { name: string; href: string; value: string }[];
  active: string;
  label: string;
}) {
  return (
    <nav className="tabs" aria-label={label}>
      {items.map((item) => (
        <Link
          key={item.value}
          href={item.href}
          aria-current={active === item.value ? "page" : undefined}
        >
          {active === item.value && (
            <motion.span className="pill" layoutId={label} />
          )}
          <span>{item.name}</span>
        </Link>
      ))}
    </nav>
  );
}
