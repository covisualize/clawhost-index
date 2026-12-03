// Plan names are more durable than the positional IDs assigned by the CSV loader.
export const COMPARE_LIMIT = 3;
const PARAM = "compare";

export const compareKey = ({ provider, plan }) => JSON.stringify([provider, plan]);

export function readComparison(search, plans) {
  const valid = new Set(plans.map(compareKey));
  const keys = new URLSearchParams(search).getAll(PARAM);
  return [...new Set(keys.filter(key => valid.has(key)))].slice(0, COMPARE_LIMIT);
}

export function comparisonUrl(location, keys) {
  const url = new URL(location);
  url.searchParams.delete(PARAM);
  for (const key of [...new Set(keys)].slice(0, COMPARE_LIMIT)) url.searchParams.append(PARAM, key);
  url.hash = keys.length ? "compare-plans" : "plans";
  return url;
}

export function toggleComparison(keys, key) {
  if (keys.includes(key)) return keys.filter(current => current !== key);
  return keys.length < COMPARE_LIMIT ? [...keys, key] : keys;
}

// Calculate only where the source note explicitly says the term is paid upfront.
// A promo length or contract length alone doesn't tell us when payment is due.
export function upfrontEstimate(plan) {
  if (plan.availability !== "Listed") return null;
  const months = Number(plan.billing_note?.match(/\b(\d{1,2})[- ]months? upfront\b/i)?.[1]);
  if (!months || !Number.isFinite(plan.price) || !Number.isFinite(plan.gbp) || plan.price <= 0) return null;
  return { months, original: plan.price * months, gbp: plan.gbp * months };
}
