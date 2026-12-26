import test from "node:test";
import assert from "node:assert/strict";
import { money, cents, points, estimate, signed } from "../../src/lib/model.ts";
test("exact cents and clear USD formatting", () => {
  assert.equal(cents("19.99"), 1999);
  assert.equal(cents("0.01"), 1);
  for (const n of ["0", "-5", "1.002", "+10", "4e4", "", "4,99"])
    assert.equal(cents(n), null);
  assert.equal(money(350030), "$3,500.30");
});
test("rounds only the final estimate and rejects invalid horizons", () => {
  assert.equal(estimate(1000, 2, 5), 110250);
  assert.equal(estimate(1, 2, -100), 0);
  assert.equal(estimate(1000, 0, 1), null);
  assert.equal(estimate(5, 3.2, 2), null);
  assert.equal(estimate(500, 100, 10000), null);
});
test("revenue axes handle empty, single and zero values", () => {
  assert.deepEqual(points([]).values, []);
  assert.deepEqual(points([0]).values, [{ x: 300, y: 215 }]);
  const chart = points([0, 10, 20]);
  assert.equal(chart.high, 20);
  assert.equal(chart.values[1].y, (chart.values[0].y + chart.values[2].y) / 2);
});
test("transfers and unsettled items do not imply new income", () => {
  const e = {
    amount: 100,
    status: "completed",
    direction: "in" as const,
    reference: "a",
    description: "Test",
    created_at: "",
    source: null,
    destination: null,
  };
  assert.equal(signed(e), "+$1.00");
  assert.equal(signed({ ...e, direction: "internal" }), "$1.00");
  assert.equal(signed({ ...e, direction: "out" }), "−$1.00");
  assert.equal(signed({ ...e, status: "pending" }), "$1.00");
});
