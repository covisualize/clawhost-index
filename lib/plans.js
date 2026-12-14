import fs from "fs";
import path from "path";
import Papa from "papaparse";
import { fmtDate } from "./site.js";
export const TODAY = new Date("2026-12-14");
// ECB euro reference rates, 2026-12-11: https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml
export const FX = { date: "2026-12-11", source: "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml", EUR_GBP: 0.83505, EUR_USD: 1.0820 };
export const toGBP = (amt, cur) => cur === "GBP" ? amt : cur === "EUR" ? amt * FX.EUR_GBP : amt / FX.EUR_USD * FX.EUR_GBP;
const AGENTS = { ClawHosters: ["OpenClaw"], Agent37: ["Hermes", "OpenClaw", "Claude Code", "Codex", "OpenCode", "Pi"] };
const ONE_CLICK = {
  Hostinger: { label: "OpenClaw & Hermes templates", agents: ["OpenClaw", "Hermes"] },
  Contabo: { label: "OpenClaw 1-click app", agents: ["OpenClaw"] },
  ClawHosters: { label: "Managed OpenClaw", agents: AGENTS.ClawHosters },
  Agent37: { label: "Managed harnesses", agents: AGENTS.Agent37 },
};
// RackNerd ctrl's installer eligibility varies by plan, not just provider.
const RACKNERD_ONE_CLICK = {
  "KVM VPS Special 4GB": ["Hermes"],
  "KVM VPS Special 8GB": ["OpenClaw", "Hermes"],
};
function oneClickFor(row) {
  if (row.provider !== "RackNerd") return ONE_CLICK[row.provider];
  const agents = RACKNERD_ONE_CLICK[row.plan];
  return agents ? { label: `${agents.join(" & ")} in ctrl`, agents } : undefined;
}
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
// billing_note is split on ";" into parts. Availability and promo text are read from those parts only:
// data.csv has no status column, so nothing here goes beyond what the note says.
const noteParts = (note) => (note || "").split(";").map(s => s.trim()).filter(Boolean);
const AVAIL_RE = /unavailable|replaces|replaced by|discontinued|no longer (sold|for sale|available)/i;
const PROMO_RE = /\b(intro|promo|first|renews|trial)\b/i;
const TERM_RE = /\b(monthly|hourly|per-(second|minute)|prepaid|upfront|term|contract|annually|yearly|bundle|billing|ex VAT|ex tax)\b|\/yr|price$|price varies/i;

// { availability, replaces, replacedBy } from the billing note, e.g. Hetzner CX23:
// "replaces CX22; shown as 'currently unavailable' on 16 Nov" → "Currently unavailable", replaces "CX22".
export function deriveAvailability(note) {
  const n = note || "";
  const replaces = n.match(/\breplaces ([^;,()]+?)(?=[;,()]|$)/i)?.[1].trim() || null;
  const replacedBy = n.match(/\breplaced by ([^;,()]+?)(?=[;,()]|$)/i)?.[1].trim() || null;
  const availability = /unavailable/i.test(n) ? "Currently unavailable"
    : /no longer (sold|for sale|available)|discontinued/i.test(n) ? "No longer for sale"
    : replacedBy ? `Replaced by ${replacedBy}` : "Listed";
  return { availability, replaces, replacedBy };
}

// Billing term and promo text from the billing note, for /plans.csv. Promo parts (intro, promo,
// first term, renewal price, trial) go to promo_note; billing parts (term, hourly, VAT...) to billing_term.
export function deriveTerms(note, type) {
  const parts = noteParts(note).filter(s => !AVAIL_RE.test(s));
  const promo = parts.filter(s => PROMO_RE.test(s));
  const term = parts.filter(s => !PROMO_RE.test(s) && TERM_RE.test(s));
  return { billing_term: term.join("; ") || (type === "free" ? "free tier" : ""), promo_note: promo.join("; ") };
}

const isoChecked = (c) => c.length === 7 ? c + "-01" : c;
// Latest source_checked across all plans, as YYYY-MM-DD.
export const latestChecked = (plans) => plans.map(p => isoChecked(p.source_checked)).sort().pop();

export function getPlans() {
  const csv = fs.readFileSync(path.join(process.cwd(), "data.csv"), "utf8");
  return Papa.parse(csv, { header: true, skipEmptyLines: true }).data.map((r, i) => {
    const checked = isoChecked(r.source_checked);
    const ageDays = Math.round((TODAY - new Date(checked)) / 864e5);
    // Blank renewal_price means the provider's page doesn't state one: keep it null, never fill it in.
    const renewal = (r.renewal_price ?? "") === "" ? null : +r.renewal_price;
    const installer = oneClickFor(r);
    return { id: i, ...r, vcpu: +r.vcpu, ram_gb: +r.ram_gb, disk_gb: +r.disk_gb, price: +r.price,
      managed: r.type === "managed", gbp: toGBP(+r.price, r.currency),
      renewal, renewalGbp: renewal === null ? null : toGBP(renewal, r.currency), renewalSource: r.renewal_source_url || r.source_url,
      thirdParty: r.verified !== "provider", stale: ageDays > 30, ageDays,
      oneClick: installer?.label ?? null,
      oneClickAgents: installer?.agents ?? [],
      agents: AGENTS[r.provider] || ["Any (self-host: OpenClaw, Hermes, Claude Code…)"],
      providerSlug: slug(r.provider), checkedLabel: fmtDate(r.source_checked), ...deriveAvailability(r.billing_note) };
  });
}

export const CSV_COLUMNS = ["provider", "plan", "vCPU", "RAM", "storage", "price_original", "currency", "price_gbp", "billing_term", "promo_note", "availability", "source_url", "checked_date", "price_renewal_original", "price_renewal_gbp", "renewal_source_url"];
export const OPEN_DATA_COLUMNS = [
  ["provider", "The hosting company."],
  ["plan", "The plan name, as the provider writes it."],
  ["vCPU", "Number of virtual CPUs."],
  ["RAM", "Memory in GB."],
  ["storage", "Disk in GB."],
  ["price_original", "Monthly price in the provider's own currency."],
  ["currency", "USD, EUR or GBP."],
  ["price_gbp", "Monthly price in pounds, to 2 decimals."],
  ["billing_term", "How it's billed, such as hourly, monthly, a 12-month term or ex VAT. Blank if the provider page didn't say."],
  ["promo_note", "Intro, promo, first-term, renewal or trial wording. Blank if there isn't any."],
  ["availability", "\"Listed\", or what the provider page said, such as \"Currently unavailable\"."],
  ["source_url", "The provider page the price was taken from."],
  ["checked_date", "The date the price was checked, as YYYY-MM-DD."],
  ["price_renewal_original", "Monthly price after any intro or promo period, in the provider's own currency. The same as price_original if there's no promo. Blank means the renewal price isn't stated on the provider's page."],
  ["price_renewal_gbp", "The renewal price in pounds, to 2 decimals. Blank means the renewal price isn't stated on the provider's page."],
  ["renewal_source_url", "The provider page the renewal price was taken from, or checked on if it's not stated."],
];
const csvCell = (v) => { const s = String(v ?? ""); return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };

/** One open-data row. Same fields as /plans.csv; missing renewal prices are null in JSON. */
export function planRecord(p) {
  const { billing_term, promo_note } = deriveTerms(p.billing_note, p.type);
  return {
    provider: p.provider, plan: p.plan, vCPU: p.vcpu, RAM: p.ram_gb, storage: p.disk_gb,
    price_original: +p.price.toFixed(2), currency: p.currency, price_gbp: +p.gbp.toFixed(2),
    billing_term, promo_note, availability: p.availability, source_url: p.source_url, checked_date: p.source_checked,
    price_renewal_original: p.renewal === null ? null : +p.renewal.toFixed(2),
    price_renewal_gbp: p.renewalGbp === null ? null : +p.renewalGbp.toFixed(2),
    renewal_source_url: p.renewalSource,
  };
}

/** Pretty-printed JSON for /plans.json. Same rows and fields as /plans.csv. */
export function plansJson(plans = getPlans()) {
  return JSON.stringify(plans.map(planRecord), null, 2) + "\n";
}

// The open-data file served at /plans.csv. Same order as data.csv, RAM and storage in GB.
export function plansCsv(plans = getPlans()) {
  const rows = plans.map(p => {
    const r = planRecord(p);
    return CSV_COLUMNS.map(k => {
      const v = r[k];
      if (v === null || v === undefined) return "";
      return k.startsWith("price") && typeof v === "number" ? v.toFixed(2) : v;
    });
  });
  return [CSV_COLUMNS, ...rows].map(r => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
