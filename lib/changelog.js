// Price and plan changes, newest first. Each entry is taken from a weekly re-check commit message.
// `links` are site pages named in that entry.
export const CHANGELOG = [
  { date: "2026-12-28", items: [
    "Weekly re-check: all 31 plans checked on the provider pages, with no price or plan changes. ECB rates of 24 Dec.",
    "Hetzner CX23 and CX33 are still unavailable.",
  ] },
  { date: "2026-12-21", items: [
    "Weekly re-check: all 31 plans checked on the provider pages, ECB rates of 18 Dec.",
    "Hostinger KVM 2's 24-month promo is now $8.99 a month (was $8.79). It still renews at $14.99 a month.",
    "Hetzner CX23 and CX33 are still unavailable.",
  ] },
  { date: "2026-12-13", items: [
    "Corrected RackNerd's one-click listings: the 4 GB plan supports Hermes only and the 8 GB plan supports OpenClaw and Hermes. One-click installation erases existing server data.",
    "RackNerd confirmed both specials renew at their listed annual rates. The one-click filter now checks the selected agent.",
  ], links: [["/provider/racknerd/", "RackNerd plans"]] },
  { date: "2026-12-10", items: [
    "Weekly re-check: 30 plans checked on the provider pages, ECB rates of 10 Dec. Kamatera Type A could not be re-read, so that row is unchanged.",
    "Agent37's always-on sandbox is $4.72 a month (was $4.76). Disk is now $0.08 per GB.",
    "IONOS is still $14 and $25 a month with no intro price. Contabo is still €5.76 and €7.06 ex VAT. Hetzner CX23 is still unavailable.",
    "RackNerd's ctrl panel lists OpenClaw and Hermes as one-click apps. OpenClaw's listing asks for 8 GB RAM.",
  ] },
  { date: "2026-12-07", items: [
    "Weekly re-check: all 31 plans checked on the provider pages, ECB rates of 4 Dec. Hetzner CX23 still shows as unavailable.",
    "RackNerd's Black Friday specials have gone. Its new specials: 4 GB is 3 vCPU and 60 GB at $59.99/yr, 8 GB is 7 vCPU and 150 GB at $119.99/yr. The page doesn't state a renewal price.",
    "Added a shareable side-by-side plan comparison (3 Dec).",
  ] },
  { date: "2026-11-26", items: [
    "Added /llms.txt, /llms-full.txt and /plans.json for AI agents, generated from the same plan data as /plans.csv.",
    "Pages honour Accept: text/markdown on Cloudflare Pages, including a markdown 404.",
  ], links: [["/data/", "Open data"]] },
  { date: "2026-11-23", items: [
    "Weekly re-check: 30 plans confirmed, ECB rates of 20 Nov. Hetzner was checked separately.",
    "IONOS VPS M+ now $14 and VPS L+ now $25 a month, cancel anytime. The intro price is gone.",
    "RackNerd's specials page now shows Black Friday plans: 4 GB is 4 vCPU and 60 GB at $47.98/yr, 8 GB is 6 vCPU and 140 GB at $94.98/yr. Both renew at the same rate.",
  ] },
  { date: "2026-11-16", items: [
    "Weekly re-check: all 31 plans confirmed, ECB rates of 13 Nov.",
    "Hetzner CX23 shown as 'currently unavailable' on its page.",
    "Added the /cost/ and /which-plan/ pages, /plans.csv open data and this changelog.",
    "Added renewal prices, taken from each provider's own page. Contabo's price after the first 24 months is not stated, so it shows as Not stated.",
  ], links: [["/cost/", "Real cost"], ["/which-plan/", "Which plan"], ["/data/", "Open data"]] },
  { date: "2026-11-09", items: ["Weekly re-check: all 31 plans confirmed, ECB rates of 6 Nov."] },
  { date: "2026-11-02", items: [
    "Weekly re-check: ECB rates of 30 Oct, no price changes.",
    "29 plans re-confirmed. InterServer's page was blocked, and Hetzner was checked separately.",
  ] },
  { date: "2026-10-26", items: [
    "Weekly re-check: ECB rates of 23 Oct.",
    "Hostinger KVM 2 now $8.79.",
    "UpCloud now priced in EUR.",
    "Kamatera and Oracle verified on the provider pages (Oracle 2 OCPU / 12 GB).",
  ] },
  { date: "2026-10-19", items: [
    "Weekly re-check.",
    "Hetzner CX23 replaces CX22 (verified on the provider page).",
    "RackNerd and Akamai now verified on the provider pages.",
    "Checked dates updated.",
  ] },
  { date: "2026-10-16", items: ["Site launched with seed plans."] },
];
