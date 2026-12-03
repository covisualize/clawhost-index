import { test } from "node:test";
import assert from "node:assert/strict";
import { compareKey, comparisonUrl, readComparison, toggleComparison, upfrontEstimate } from "../lib/compare.js";
import { getPlans } from "../lib/plans.js";

const plans = getPlans();

test("plan keys are unique and a copied comparison survives data row reordering", () => {
  assert.equal(new Set(plans.map(compareKey)).size, plans.length);
  const keys = plans.slice(0, 3).map(compareKey);
  const url = comparisonUrl("https://clawhostindex.com/?ref=test#plans", keys);
  assert.equal(url.hash, "#compare-plans");
  assert.equal(url.searchParams.get("ref"), "test");
  assert.deepEqual(readComparison(url.search, [...plans].reverse()), keys);
});

test("duplicates, missing plans and more than three selections are ignored", () => {
  const keys = plans.slice(0, 4).map(compareKey);
  const params = new URLSearchParams();
  for (const key of ["unknown", keys[0], ...keys]) params.append("compare", key);
  assert.deepEqual(readComparison(params, plans), keys.slice(0, 3));
  assert.deepEqual(toggleComparison(keys.slice(0, 3), keys[3]), keys.slice(0, 3));
  assert.deepEqual(toggleComparison(keys.slice(0, 3), keys[1]), [keys[0], keys[2]]);
});

test("only explicit upfront billing yields an estimate; unconfirmed renewal and sold-out status are preserved", () => {
  const hostinger = plans.find(p => p.provider === "Hostinger" && p.plan === "KVM 1");
  const contabo = plans.find(p => p.provider === "Contabo");
  const racknerd = plans.find(p => p.provider === "RackNerd");
  assert.equal(upfrontEstimate(hostinger).months, 24);
  assert.equal(upfrontEstimate(hostinger).original.toFixed(2), "155.76");
  assert.equal(upfrontEstimate(contabo), null);
  assert.equal(contabo.renewal, null);
  assert.equal(upfrontEstimate(racknerd), null);
  assert.deepEqual(readComparison(comparisonUrl("https://example.com", [compareKey(racknerd)]).search, plans), [compareKey(racknerd)]);
});
