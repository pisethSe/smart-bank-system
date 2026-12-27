"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ChevronDown,
  Landmark,
  Menu,
  X,
  LayoutDashboard,
  Wallet,
  List,
  ArrowLeftRight,
  Eye,
  EyeOff,
  type LucideIcon,
} from "lucide-react";
import { api, fields, useLoad } from "@/lib/api";
import { investor } from "@/lib/model";
import type { Session, User } from "@/lib/model";
import { Button, Loading, Motion, Notice, useTask } from "./Controls";
import Banking from "./Banking";
import Investments, { investorSection, investorLinks } from "./Investments";

function home(user: User) {
  return investor(user) ? "/investor" : "/overview";
}

function Header({
  user,
  csrf,
  path,
}: {
  user: User | null;
  csrf: string;
  path: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const profile = useRef<HTMLDetailsElement>(null);
  const { busy, error, run } = useTask();
  const search = useSearchParams();
  const isInvestor = user && investor(user);
  const navTitle = isInvestor ? "Investor sections" : "Main";
  const active =
    isInvestor && path === "/investor"
      ? path + "?section=" + investorSection(search.get("section"))
      : path;
  const links: { name: string; href: string; Icon?: LucideIcon }[] = !user
    ? [
        { name: "Personal banking", href: "/#customers" },
        { name: "Investors", href: "/#investor-portal" },
      ]
    : user.role === "customer"
      ? [
          { name: "Overview", href: "/overview", Icon: LayoutDashboard },
          { name: "Accounts", href: "/accounts", Icon: Wallet },
          { name: "Transactions", href: "/transactions", Icon: List },
          { name: "Transfer", href: "/transfer", Icon: ArrowLeftRight },
        ]
      : isInvestor
        ? investorLinks
        : [{ name: "Overview", href: home(user), Icon: LayoutDashboard }];
  const nav = links.map(({ name, href, Icon }) =>
    user ? (
      <Link
        key={name}
        href={href}
        aria-current={active === href ? "page" : undefined}
        onClick={() => dialog.current?.close()}
      >
        {Icon && <Icon size={18} />}
        {name}
      </Link>
    ) : (
      <a key={href} href={href} onClick={() => dialog.current?.close()}>
        {name}
      </a>
    ),
  );
  useEffect(() => {
    const outside = (event: Event) => {
      if (profile.current && !profile.current.contains(event.target as Node))
        profile.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && profile.current?.open) {
        profile.current.open = false;
        profile.current.querySelector("summary")?.focus();
      }
    };
    const resize = () => {
      if (window.innerWidth >= 940) dialog.current?.close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", resize);
    };
  }, []);
  const actions = (
    <>
      <Link
        href="/profile"
        onClick={() => {
          dialog.current?.close();
          if (profile.current) profile.current.open = false;
        }}
      >
        Profile
      </Link>
      <button
        disabled={busy}
        onClick={() =>
          run(async () => {
            await api("logout", {}, csrf);
            location.replace("/login");
          })
        }
      >
        Sign out
      </button>
      <Notice message={error} />
    </>
  );
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site">
        <div className="wrap bar">
          <Link href={user ? home(user) : "/"} className="brand">
            <Landmark size={26} strokeWidth={2.3} />
            SmartBank
          </Link>
          <nav className="wide" aria-label={navTitle}>
            {nav}
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <details ref={profile} className="profile">
                <summary aria-label={"Profile for " + user.name}>
                  <span className="avatar">
                    {user.name
                      .split(" ")
                      .map((s) => s[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </span>
                  <span className="wide truncate" title={user.name}>
                    {user.name}
                  </span>
                  <ChevronDown className="wide" size={16} />
                </summary>
                <div className="popover">{actions}</div>
              </details>
            ) : path === "/register" ? (
              <Link className="btn secondary" href="/login">
                Sign in
              </Link>
            ) : path === "/login" ? (
              <Link className="btn secondary" href="/register">
                Open account
              </Link>
            ) : null}
            <button
              className="menu"
              aria-haspopup="dialog"
              aria-label="Open menu"
              onClick={() => dialog.current?.showModal()}
            >
              <Menu />
            </button>
          </div>
        </div>
        <dialog
          aria-label="Navigation"
          ref={dialog}
          onClick={(event) => {
            if (
              event.clientX < event.currentTarget.getBoundingClientRect().left
            )
              event.currentTarget.close();
          }}
        >
          <div className="line">
            <strong>Menu</strong>
            <button
              aria-label="Close menu"
              className="menu"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <nav aria-label={navTitle}>
            {nav}
            {user ? (
              actions
            ) : (
              <Link href="/login" onClick={() => dialog.current?.close()}>
                Sign in
              </Link>
            )}
          </nav>
        </dialog>
      </header>
    </>
  );
}
function Identity({ user }: { user?: User }) {
  const personal = !user || user.role === "customer";
  return (
    <>
      <fieldset>
        <legend>Sign-in details</legend>
        <div className="fields">
          <label>
            Username
            <input
              name="username"
              autoComplete="username"
              required
              maxLength={50}
              defaultValue={user?.username}
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={100}
              defaultValue={user?.email}
            />
          </label>
        </div>
      </fieldset>
      {personal && (
        <fieldset>
          <legend>Personal information</legend>
          <div className="fields">
            <label>
              First name
              <input
                name="first_name"
                autoComplete="given-name"
                required
                maxLength={100}
                defaultValue={user?.first_name ?? ""}
              />
            </label>
            <label>
              Last name
              <input
                name="last_name"
                autoComplete="family-name"
                required
                maxLength={100}
                defaultValue={user?.last_name ?? ""}
              />
            </label>
            <label>
              Date of birth
              <input
                name="dob"
                type="date"
                autoComplete="bday"
                required
                defaultValue={user?.dob ?? ""}
              />
            </label>
            <label>
              Phone number
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                maxLength={30}
                defaultValue={user?.phone ?? ""}
              />
            </label>
            <label className="sm:col-span-2">
              Address
              <textarea
                rows={2}
                name="address"
                autoComplete="street-address"
                maxLength={500}
                required
                defaultValue={user?.address ?? ""}
              />
            </label>
          </div>
        </fieldset>
      )}
      {!user && (
        <fieldset>
          <legend>Password</legend>
          <div className="fields">
            <label>
              New password
              <input
                type="password"
                autoComplete="new-password"
                name="password"
                minLength={8}
                required
              />
              <small>At least 8 characters</small>
            </label>
            <label>
              Confirm password
              <input
                type="password"
                autoComplete="new-password"
                name="password_confirmation"
                minLength={8}
                required
              />
            </label>
          </div>
        </fieldset>
      )}
    </>
  );
}
function AuthForm({
  session,
  path,
  onSave,
}: {
  session: Session;
  path: string;
  onSave: (user: User) => void;
}) {
  const { csrf, user } = session;
  const { run, busy, error } = useTask();
  const [saved, setSaved] = useState(false);
  const search = useSearchParams();
  const register = path === "/register";
  const [showPassword, setShowPassword] = useState(false);
  const editing = !!user;
  const action = editing
    ? "Save changes"
    : register
      ? "Open savings account"
      : "Sign in";
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget,
      data = fields(event);
    setSaved(false);
    void run(async () => {
      const updated = await api<Session>(
        editing ? "profile" : register ? "register" : "login",
        data,
        csrf,
        editing ? "PATCH" : "POST",
      ).catch((err) => {
        form
          .querySelectorAll("input[autocomplete$=password]")
          .forEach((e) => ((e as HTMLInputElement).value = ""));
        setShowPassword(false);
        throw err;
      });
      if (updated.user) {
        if (editing) {
          onSave(updated.user);
          setSaved(true);
        } else location.replace(home(updated.user));
      }
    });
  }
  return (
    <section className={editing || register ? "identity" : "auth"}>
      <h1>
        {editing
          ? "Profile"
          : register
            ? "Open a savings account"
            : "Sign in to SmartBank"}
      </h1>
      {!editing && !register && search.has("expired") && (
        <Notice message="Your session has ended. Sign in again." />
      )}
      <form
        className="stack"
        onSubmit={submit}
        onChange={() => setSaved(false)}
      >
        {editing || register ? (
          <Identity user={user || undefined} />
        ) : (
          <>
            <label>
              Username
              <input
                name="username"
                id="current-username"
                autoComplete="username"
                required
              />
            </label>
            <div>
              <label htmlFor="current-password">Password</label>
              <div className="password-field">
                <input
                  id="current-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <Link href="/recover" className="link">
                Forgot your password?
              </Link>
            </div>
          </>
        )}
        <Notice message={error} />
        {saved && <Notice ok message="Profile saved." />}
        <Button disabled={busy}>{busy ? "Please wait…" : action}</Button>
      </form>
    </section>
  );
}
function Recovery({ csrf }: { csrf: string }) {
  const query = useSearchParams();
  const token = query.get("token");
  const [done, setDone] = useState(false);
  const { run, busy, error } = useTask();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = fields(e);
    void run(async () => {
      await api(
        token ? "reset-password" : "forgot-password",
        { ...data, token },
        csrf,
      );
      setDone(true);
    });
  }
  return (
    <section className="auth">
      <h1>{token ? "Set a new password" : "Reset password"}</h1>
      {done ? (
        <Notice
          ok
          message={
            token
              ? "Password updated. You can sign in now."
              : "If the address matches an active account, a reset link will be sent."
          }
        />
      ) : (
        <form className="stack" onSubmit={submit}>
          <label>
            Email address
            <input
              name="email"
              type="email"
              defaultValue={query.get("email") || ""}
              autoComplete="email"
              required
            />
          </label>
          {token && (
            <>
              <label>
                New password
                <input
                  name="password"
                  minLength={8}
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </label>
              <label>
                Confirm password
                <input
                  name="password_confirmation"
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </label>
            </>
          )}
          <Notice message={error} />
          <Button disabled={busy}>
            {busy
              ? "Please wait…"
              : token
                ? "Update password"
                : "Send reset link"}
          </Button>
        </form>
      )}
      {token && error && (
        <Link className="link mr-4" href="/recover">
          Request another link
        </Link>
      )}
      <Link className="link mt-2" href="/login">
        Back to sign in
      </Link>
    </section>
  );
}
function Landing({ form }: { form: React.ReactNode }) {
  const portal = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const sync = () => {
      if (portal.current)
        portal.current.open = location.hash === "#investor-portal";
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  return (
    <div className="landing" id="customers">
      {form}
      <Link className="btn secondary" href="/register">
        Open a savings account
      </Link>
      <details
        className="disclosure"
        ref={portal}
        id="investor-portal"
        onToggle={(e) => {
          if (e.currentTarget.open && location.hash !== "#investor-portal")
            history.replaceState(null, "", "#investor-portal");
          if (!e.currentTarget.open && location.hash === "#investor-portal")
            history.replaceState(null, "", location.pathname);
        }}
      >
        <summary>
          Investor access
          <ChevronDown size={18} />
        </summary>
        <div className="pb-4">
          <p>
            Use your investor username and password to view reports and
            partnerships.
          </p>
          <a href="#current-username" className="link">
            Investor sign-in
          </a>
        </div>
      </details>
    </div>
  );
}

export default function App({ path }: { path: string }) {
  const router = useRouter();
  const { data, error } = useLoad<Session>("session");
  const [profile, setProfile] = useState<User>();
  const session = data && { ...data, user: profile || data.user };
  const user = session?.user;
  const guest = ["/", "/register", "/login", "/recover"].includes(path);
  const destination =
    user && (guest || (path === "/overview" && investor(user)))
      ? home(user)
      : !user && !guest
        ? "/login"
        : null;
  useEffect(() => {
    if (data && destination) router.replace(destination);
  }, [data, destination, router]);
  if (!session || destination) {
    const workspace = !guest && !error;
    return (
      <div className={workspace ? "bank-layout" : undefined}>
        {!error && (
          <div className="site" aria-hidden="true">
            <div className="bar" />
          </div>
        )}
        <main className={workspace ? "bank-main" : "wrap"}>
          <Loading path={path} error={error} />
        </main>
      </div>
    );
  }
  const form = (
    <AuthForm key={path} session={session} path={path} onSave={setProfile} />
  );
  let content;
  if (path === "/") content = <Landing form={form} />;
  else if (path === "/recover") content = <Recovery csrf={session.csrf} />;
  else if (guest || path === "/profile") content = form;
  else if (user && investor(user) && path === "/investor")
    content = <Investments csrf={session.csrf} />;
  else if (user?.role === "customer" && path !== "/investor")
    content = <Banking path={path} csrf={session.csrf} />;
  else if (path === "/overview")
    content = (
      <>
        <h1>Overview</h1>
        <Link href="/profile">View profile</Link>
      </>
    );
  else
    content = (
      <>
        <h1>Access denied</h1>
        <Link href="/">Return to overview</Link>
      </>
    );
  return (
    <Motion>
      <div className={user ? "bank-layout" : undefined}>
        <Header path={path} user={user || null} csrf={session.csrf} />
        <main className={user ? "bank-main" : "wrap"} id="main" tabIndex={-1}>
          {content}
        </main>
      </div>
    </Motion>
  );
}
