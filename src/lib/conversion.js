// Commercial offer configuration and privacy-safe event hooks.
// Keep these existing Stripe Payment Links unchanged; the monthly founder trial
// was checked on the current checkout. Annual trial terms are intentionally
// not advertised until separately confirmed.
export const PLANS = Object.freeze({
  intelligence: { monthly: [99, "https://buy.stripe.com/dRm3cwd5q5wEaEM1Mm2Nq0d"], annual: [948, "https://buy.stripe.com/7sYbJ22qMaQY5ksfDc2Nq0e"] },
  institutional: { monthly: [299, "https://buy.stripe.com/9B67sM5CY4sA5kscr02Nq02"], annual: [2868, "https://buy.stripe.com/dRm9AUghCcZ6dQYez82Nq0f"] },
  founding: { monthly: [29, "https://buy.stripe.com/00waEYd5q3ow8wEgHg2Nq0h"], annual: [299, "https://buy.stripe.com/eVq6oI7L6cZ6fZ60Ii2Nq0g"] },
});

export const FOUNDER_TRIAL_DAYS = 15;
const SOURCES = new Set(["home", "nav", "toolkit", "georisk", "observatory", "briefing", "assistant", "upgrade", "direct"]);
const EVENTS = new Set(["visit", "offer_open", "checkout_click"]);

export const safeSource = source => SOURCES.has(source) ? source : "direct";

export function landingSource(search = "", hash = "") {
  const params = new URLSearchParams(search);
  if (params.get("utm_source") === "morning-intelligence") return "briefing";
  if (params.get("utm_campaign") === "observatorio_nov2026" || hash === "#observatory") return "observatory";
  if (params.get("offer") === "founder" || hash === "#founder") return "direct";
  return "home";
}

export function founderOfferCopy(lang = "es") {
  const es = lang === "es";
  const price = PLANS.founding.monthly[0];
  return {
    cta: es ? `Empieza tu prueba de ${FOUNDER_TRIAL_DAYS} días` : `Start your ${FOUNDER_TRIAL_DAYS}-day trial`,
    terms: es
      ? `Founding · 0 € hoy, después ${price} €/mes + impuestos aplicables, salvo cancelación antes de terminar la prueba.`
      : `Founding · €0 today, then €${price}/month + applicable taxes, unless cancelled before the trial ends.`,
  };
}

export function checkoutHref(plan, billing, source) {
  if (!Object.hasOwn(PLANS, plan) || !["monthly", "annual"].includes(billing)) throw new Error("Unknown offer");
  const href = new URL(PLANS[plan][billing][1]);
  // Static campaign attribution only. Never pass an email, URL, visitor ID,
  // query-string value, or customer data to Stripe as client_reference_id.
  href.searchParams.set("client_reference_id", `zrc-${safeSource(source)}-${plan}-${billing}`);
  return href.href;
}

export function funnelDetail(event, source, plan, billing) {
  if (!EVENTS.has(event)) return null;
  if (event === "checkout_click" && (!Object.hasOwn(PLANS, plan) || !["monthly", "annual"].includes(billing))) return null;
  return { event, source: safeSource(source), ...(event === "checkout_click" ? { plan, billing } : {}) };
}

export function emitFunnelEvent(event, source, plan, billing) {
  // Local event for a future consented analytics sink. No storage, network,
  // analytics scripts or identifiers; checkout completion is never inferred.
  if (typeof window === "undefined") return;
  const detail = funnelDetail(event, source, plan, billing);
  if (detail) window.dispatchEvent(new CustomEvent("zrc-funnel", { detail }));
}
