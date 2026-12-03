"use client";

import { useState } from "react";
import { COMPARE_LIMIT, compareKey, comparisonUrl, upfrontEstimate } from "../lib/compare";

const gbp = value => `£${value.toFixed(2)}`;
const native = (amount, currency) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency, currencyDisplay: "code" }).format(amount);

export default function PlanComparison({ items, onRemove, onClear }) {
  const [copy, setCopy] = useState(null);
  const keys = items.map(compareKey);
  const selection = JSON.stringify(keys);
  const currentCopy = copy?.selection === selection ? copy : null;
  async function share() {
    const url = comparisonUrl(window.location.href, keys).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopy({ selection, copied: true });
    } catch {
      setCopy({ selection, url });
    }
  }

  return <>
    <div className={items.length ? "compare-bar compare-active" : "compare-bar"}>
      <span role="status">
        {items.length ? <><strong>{items.length} of {COMPARE_LIMIT} selected</strong>{items.length === COMPARE_LIMIT ? " · Remove one to add another" : ""}</> : "Tick Compare on up to 3 plans."}
      </span>
      {items.length > 0 && <a href="#compare-plans">View comparison ↓</a>}
    </div>
    <div id="compare-plans" className="compare-anchor" tabIndex={-1}>
    {items.length > 0 && <section className="box compare-panel" aria-labelledby="compare-heading">
      <div className="compare-heading">
        <div><h2 id="compare-heading">Compare plans</h2><p className="src">Check the billing terms and renewal, not just the monthly price.</p></div>
        <div className="compare-actions"><button type="button" onClick={share}>Copy comparison link</button><button type="button" className="compare-secondary" onClick={onClear}>Clear all</button></div>
      </div>
      <p className="src compare-copy" role="status">{currentCopy?.copied ? "Comparison link copied." : ""}</p>
      {currentCopy?.url && <label className="compare-share">Copy this link to share your comparison
        <input readOnly value={currentCopy.url} onFocus={event => event.target.select()} />
      </label>}
      <div className="compare-grid">
        {items.map(plan => {
          const key = compareKey(plan);
          const upfront = upfrontEstimate(plan);
          const listed = plan.availability === "Listed";
          return <article key={key} className="compare-card">
            <p className="compare-kicker">{plan.provider}</p>
            <h3><a href={`/provider/${plan.providerSlug}/`}>{plan.plan}</a></h3>
            {!listed && <p><span className="badge-out">{plan.availability}</span></p>}
            <dl>
              <div className="compare-primary"><dt>{listed ? "Advertised monthly equivalent" : "Previously listed monthly equivalent"}</dt><dd><strong>{gbp(plan.gbp)}</strong><span>{native(plan.price, plan.currency)}</span></dd></div>
              <div><dt>{listed ? "Renewal / month" : "Previously listed renewal / month"}</dt><dd>{plan.renewalGbp == null ? "Not stated" : <>{gbp(plan.renewalGbp)}<span>{native(plan.renewal, plan.currency)}</span></>}</dd></div>
              {upfront && <div><dt>Estimated upfront for {upfront.months} months</dt><dd>{gbp(upfront.gbp)}<span>{native(upfront.original, plan.currency)}</span></dd></div>}
              <div><dt>Billing and terms</dt><dd>{plan.billing_note || "Not stated"}</dd></div>
              <div><dt>Server</dt><dd>{plan.vcpu} vCPU · {plan.ram_gb} GB RAM · {plan.disk_gb} GB disk</dd></div>
            </dl>
            <div className="compare-card-end">
              <p className="src"><a href={plan.source_url} rel="nofollow">Price source</a> · <time dateTime={plan.source_checked}>{plan.checkedLabel}</time>{plan.stale ? " · Stale" : ""}{plan.thirdParty ? " · Unverified" : ""}</p>
              <button type="button" className="compare-secondary" onClick={() => onRemove(key)} aria-label={`Remove ${plan.provider} ${plan.plan} from comparison`}>Remove</button>
            </div>
          </article>;
        })}
      </div>
      <p className="src compare-footnote">Hosting only. GBP figures use the index’s exchange rates. Upfront estimates multiply the advertised monthly price by the stated prepaid term; check tax, fees and the final total with the provider. Shared links show the latest data in the index, not a saved price quote.</p>
    </section>}
    </div>
  </>;
}
