import { randomUUID } from "node:crypto";
import { test, expect, type Page } from "@playwright/test";
async function login(page: Page, role = "customer") {
  await page.goto("/login");
  await page.getByLabel("Username").fill(role + "1");
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.DEMO_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(
    new RegExp("/" + (role === "customer" ? "overview" : "investor") + "$"),
  );
}
test("sign in, switch account, open receipt and sign out", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Username").fill("unknown");
  const password = page.getByLabel("Password", { exact: true });
  await password.fill("incorrect");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Check your username",
  );
  await expect(password).toHaveValue("");
  await expect(password).toHaveAttribute("type", "password");
  await login(page);
  await page.getByRole("button", { name: "Hide balance" }).click();
  await expect(page.locator(".amount")).toHaveText("••••••");
  const balances = page.locator(".account-row strong");
  await expect(balances).toHaveText(["••••••", "••••••"]);
  await page.getByRole("button", { name: "Show balance" }).click();
  await expect(balances).toHaveText([/^\$/, /^\$/]);
  await page.getByRole("link", { name: /Savings/ }).click();
  await expect(page).toHaveURL(/account=1/);
  await page.reload();
  await expect(page.getByRole("link", { name: /Savings/ })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const entry = page.locator(".entry summary").first();
  await entry.focus();
  await page.keyboard.press("Enter");
  const dl = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download receipt" }).click();
  expect((await dl).suggestedFilename()).toMatch(/\.png$/);
  await page.getByRole("link", { name: "Account details" }).click();
  await expect(page.getByText("SB0010001")).toBeVisible();
  await page.getByRole("link", { name: "View transactions" }).click();
  await page.getByLabel("Description or reference").fill("Grocery");
  await page.getByLabel("Sort by").selectOption("largest");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/sort=largest/);
  await page.reload();
  await expect(page.locator(".entry")).toHaveCount(1);
  await page.getByRole("link", { name: "Clear filters" }).click();
  await page.locator(".profile summary").click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/login$/);
  await page.goto("/transactions");
  await expect(page).toHaveURL(/login$/);
});
test("transfer review and funded account opening", async ({ page }) => {
  await login(page);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Transfer", exact: true })
    .click();
  await page.getByLabel("To account number").fill("SB0010002");
  const amount = page.locator("[name=amount]");
  await amount.fill("999999");
  await expect(
    page.getByRole("button", { name: "Review transfer" }),
  ).toBeDisabled();
  await amount.fill("24.36");
  await page.getByLabel("Description (optional)").fill("E2E transfer");
  await page.getByRole("button", { name: "Review transfer" }).click();
  await page.getByRole("button", { name: "Edit details" }).click();
  await amount.fill("25.55");
  await page.getByRole("button", { name: "Review transfer" }).click();
  await page.getByRole("button", { name: "Confirm transfer" }).click();
  await page.getByRole("link", { name: "View transfer" }).click();
  await expect(page.locator(".entry")).toHaveCount(1);
  await expect(page.locator(".entry")).toContainText("$25.55");
  await page.getByRole("link", { name: "Accounts", exact: true }).click();
  await page.getByRole("link", { name: "Open account" }).click();
  await page.getByRole("radio", { name: /Business/ }).check();
  await page.reload();
  await expect(page.getByRole("radio", { name: /Business/ })).toBeChecked();
  await amount.fill("999");
  await expect(page.getByText("$1.00 below the minimum.")).toBeVisible();
  await amount.fill("1000");
  await page.getByRole("button", { name: "Review account" }).click();
  await page.getByRole("button", { name: "Confirm opening" }).click();
  await page.getByRole("link", { name: "View account" }).click();
  await expect(page.locator(".amount")).toHaveText("$1,000.00");
});
test("mobile registration, menu focus and persistent profile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: "Open a savings account" }).click();
  await expect(
    page.getByRole("heading", { name: "Open a savings account" }),
  ).toBeVisible();
  for (const [key, value] of Object.entries({
    username: "testperson",
    email: "test@example.test",
    first_name: "Rae",
    last_name: "O'Neil",
    phone: "555-0111",
    address: "12 Test Lane",
    dob: "1999-02-01",
    password: "pass-xyz-2026",
    password_confirmation: "pass-xyz-2026",
  }))
    await page.locator("[name=" + key + "]").fill(value);
  await page.getByRole("button", { name: "Open savings account" }).click();
  await expect(page.locator(".amount")).toHaveText("$0.00");
  await expect(
    page.getByText("No transactions in the last 30 days."),
  ).toBeVisible();
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole("dialog").getByRole("link", { name: "Profile" }).click();
  await page
    .getByRole("textbox", { name: "Address", exact: true })
    .fill("Updated & saved");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status")).toHaveText("Profile saved.");
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Address", exact: true }),
  ).toHaveValue("Updated & saved");
});
test("investor controls, downloads, filters and application", async ({
  page,
}) => {
  await login(page, "investor");
  const tab = (name: string) =>
    page
      .getByRole("navigation", { name: "Investor sections" })
      .getByRole("link", { name })
      .click();
  await tab("Financial performance");
  await page.getByRole("slider").focus();
  await page.keyboard.press("Home");
  await expect(page.getByRole("status")).toContainText("Jan $32.00");
  const chart = page.getByRole("img", { name: /monthly revenue/ });
  const box = await chart.boundingBox();
  if (!box) throw new Error("Chart is missing");
  await page.mouse.move(box.x + 20, box.y + 90);
  await page.mouse.move(box.x + box.width - 30, box.y + 90, { steps: 20 });
  await expect(page.getByRole("status")).toContainText("Dec $45.20");
  const legacy = await page.request.get(
    "/investor-dashboard.php?action=financial-data",
  );
  expect(legacy.ok()).toBeTruthy();
  expect((await legacy.json()).revenue.labels).toHaveLength(12);
  const download = page.waitForEvent("download");
  await page.getByText("Export chart as SVG").click();
  expect((await download).suggestedFilename()).toMatch(/\.svg$/);
  await tab("Opportunities");
  await page.getByLabel("Years", { exact: true }).fill("2");
  await expect(page.getByRole("status")).toHaveText("$1,102.50");
  await tab("Market analysis");
  await expect(page.getByText("2025 estimate")).toBeVisible();
  await tab("Compliance");
  await expect(page.getByText(/No verified/)).toBeVisible();
  await tab("Partnerships");
  await page.getByLabel("Investment amount ($)").fill("5000");
  await page.getByLabel("Message").fill("Local test");
  await page.getByRole("button", { name: "Save application" }).click();
  await expect(page.getByRole("status")).toContainText("saved");
  await page.reload();
  await expect(page.getByText("$5,000.00")).toBeVisible();
  await tab("Reports");
  await page.getByLabel("Document name").fill("Missing");
  await page.getByRole("button", { name: "Find reports" }).click();
  await expect(page.getByText("No reports match these filters.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Document name")).toHaveValue("Missing");
  await page.getByText("Clear filters").click();
  await expect(page.getByText("Annual Report 2023")).toBeVisible();
  const csv = page.waitForEvent("download");
  await page.getByText("Download sample revenue CSV").click();
  expect((await csv).suggestedFilename()).toMatch(/\.csv$/);
  await page.goto("/accounts");
  await expect(
    page.getByRole("heading", { name: "Access denied" }),
  ).toBeVisible();
});
test("forgotten password, generic response and invalid reset link", async ({
  page,
}) => {
  await page.goto("/login.php");
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await page.getByLabel("Email address").fill("nobody@example.test");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status")).toContainText(
    "If the address matches",
  );
  await page.goto("/recover?token=invalid&email=nobody%40example.test");
  await page.getByLabel("New password").fill("test-person-42");
  await page.getByLabel("Confirm password").fill("test-person-42");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page.getByText(/expired or is invalid/)).toBeVisible();
});

test("show a retry on service failure and recover without false empty states", async ({
  page,
}) => {
  await page.route(
    "**/api/session",
    (route) => route.fulfill({ status: 503, json: {} }),
    { times: 1 },
  );
  await page.goto("/");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "SmartBank is unavailable",
  );
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByLabel("Username")).toBeVisible();
  await login(page);
  await expect(page.locator(".entry").first()).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 1280, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await expect(page.locator(".amount")).toBeInViewport();
  }
});

test("mobile balance privacy, account choice and transfer source", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  const transfer = page
    .getByRole("main")
    .getByRole("link", { name: "Transfer", exact: true });
  await expect(transfer).toBeInViewport();
  await page.getByRole("button", { name: "Hide balance" }).click();
  const checking = page.getByRole("link", { name: /Checking/ }).first();
  await checking.click();
  await expect(checking).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".overview-summary")).not.toContainText("$");
  await expect(
    page.getByRole("button", { name: "Show balance" }),
  ).toBeVisible();
  await transfer.click();
  await expect(page).toHaveURL(/transfer\?account=2/);
  const from = page.getByLabel("From account");
  await expect(from).toHaveValue("2");
  await from.selectOption("1");
  await expect(page).toHaveURL(/account=1/);
  await page.reload();
  await expect(from).toHaveValue("1");
  await page.getByRole("link", { name: "Cancel" }).click();
  await expect(page).toHaveURL(/overview\?account=1/);
  await page.getByRole("link", { name: "All accounts", exact: true }).click();
  await expect(page).toHaveURL(/overview$/);
});

test("investor menu preserves section between mobile and desktop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "investor");
  await page.getByRole("button", { name: "Open menu" }).click();
  const links = page.getByRole("navigation", { name: "Investor sections" });
  await links.getByRole("link", { name: "Reports" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.getByRole("heading", { name: "Reports" })).toBeVisible();
  await page.reload();
  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(links.getByRole("link", { name: "Reports" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(links.getByRole("link")).toHaveCount(7);
});

test("public investor link opens the sign-in help and focuses the username", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Investors", exact: true }).click();
  await expect(page).toHaveURL(/#investor-portal$/);
  await page.getByRole("link", { name: "Investor sign-in" }).click();
  await expect(page.getByLabel("Username")).toBeFocused();
  await page.getByRole("link", { name: "Personal banking" }).click();
  await expect(page.locator("#investor-portal")).not.toHaveAttribute("open");
});

test("opening a fourth account keeps it reachable when the list collapses", async ({
  page,
}) => {
  await login(page);
  const { csrf } = await (await page.request.get("/api/session")).json();
  const { accounts } = await (await page.request.get("/api/accounts")).json();
  const count = Math.max(4, accounts.length + 1);
  for (let i = accounts.length; i < count; i++) {
    const response = await page.request.post("/api/accounts", {
      headers: { "X-CSRF-TOKEN": csrf, Accept: "application/json" },
      data: {
        type: "savings",
        amount: "100",
        from: accounts[0].id,
        reference: randomUUID(),
      },
    });
    expect(response.ok()).toBeTruthy();
  }
  await page.reload();
  const rows = page.locator(".account-row");
  await expect(rows).toHaveCount(3);
  await page.getByRole("button", { name: "Show all accounts" }).click();
  await expect(rows).toHaveCount(count);
  const selected = await rows.last().getAttribute("href");
  await rows.last().click();
  await page.getByRole("button", { name: "Show fewer accounts" }).click();
  await expect(rows).toHaveCount(3);
  await expect(rows.last()).toHaveAttribute("href", selected!);
  await expect(rows.last()).toHaveAttribute("aria-current", "page");
  await page.reload();
  await expect(rows.last()).toHaveAttribute("aria-current", "page");
  await expect(rows.last()).toHaveAttribute("href", selected!);
});
