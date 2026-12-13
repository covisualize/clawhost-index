import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesAgent } from "../lib/plan-filters.js";
import { getPlans, planRecord } from "../lib/plans.js";

const plans = getPlans();
const [small, large] = plans.filter(plan => plan.provider === "RackNerd").sort((a, b) => a.ram_gb - b.ram_gb);

test("one-click filter checks the selected agent against each RackNerd plan", () => {
  assert.deepEqual(small.oneClickAgents, ["Hermes"]);
  assert.deepEqual(large.oneClickAgents, ["OpenClaw", "Hermes"]);
  assert.equal(small.oneClick, "Hermes in ctrl");
  for (const plan of [small, large]) {
    assert.equal(matchesAgent(plan, "OpenClaw", true), plan === large);
    assert.equal(matchesAgent(plan, "Hermes", true), true);
    assert.equal(matchesAgent(plan, "Claude Code", true), false);
    assert.equal(matchesAgent(plan, "all", true), true);
    assert.equal(matchesAgent(plan, "OpenClaw", false), true);
  }
});

test("an unrelated one-click installer or no installer cannot match a selected agent", () => {
  const contabo = plans.find(plan => plan.provider === "Contabo");
  const ovh = plans.find(plan => plan.provider === "OVHcloud");
  assert.equal(matchesAgent(contabo, "OpenClaw", true), true);
  assert.equal(matchesAgent(contabo, "Hermes", true), false);
  assert.equal(matchesAgent(ovh, "all", true), false);
  assert.equal(matchesAgent(ovh, "OpenClaw", false), true);
});

test("RackNerd notes warn of data loss and open data exports the same renewal rate", () => {
  assert.match(small.billing_note, /one-click Hermes only/);
  assert.match(large.billing_note, /one-click OpenClaw & Hermes/);
  for (const [plan, yearly] of [[small, "$59.99"], [large, "$119.99"]]) {
    assert.ok(plan.billing_note.startsWith(yearly + "/yr paid annually"));
    assert.match(plan.billing_note, /renews at the same annual rate/);
    assert.match(plan.billing_note, /erases existing server data\. Back up first/);
    assert.equal(planRecord(plan).price_renewal_original, plan.price);
    assert.equal(planRecord(plan).renewal_source_url, "https://www.racknerd.com/specials/");
  }
});
