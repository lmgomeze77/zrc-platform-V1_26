import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PLANS, FOUNDER_TRIAL_DAYS, checkoutHref, funnelDetail, landingSource, founderOfferCopy } from "../src/lib/conversion.js";

test("the verified monthly founder trial and existing prices are consistent", () => {
  assert.equal(FOUNDER_TRIAL_DAYS, 15);
  assert.deepEqual(Object.fromEntries(Object.entries(PLANS).map(([tier, rates]) => [tier, [rates.monthly[0], rates.annual[0]]])), {
    founding:[29,299], intelligence:[99,948], institutional:[299,2868],
  });
  assert.match(founderOfferCopy("es").cta, /15 días/);
  assert.match(founderOfferCopy("es").terms, /0 € hoy, después 29 €\/mes/);
  assert.match(founderOfferCopy("en").cta, /15-day trial/);
  assert.match(founderOfferCopy("en").terms, /€0 today, then €29\/month/);
});

test("each plan and period keep their existing Stripe link and static campaign reference", () => {
  for (const [plan, rates] of Object.entries(PLANS)) {
    for (const billing of ["monthly", "annual"]) {
      const url = new URL(checkoutHref(plan, billing, "briefing"));
      assert.equal(url.origin + url.pathname, rates[billing][1]);
      assert.equal(url.searchParams.get("client_reference_id"), `zrc-briefing-${plan}-${billing}`);
      assert.equal([...url.searchParams.keys()].length, 1);
    }
  }
  assert.throws(() => checkoutHref("no-plan", "monthly", "home"), /Unknown offer/);
});

test("campaign references are allowlisted and contain no user-supplied values", () => {
  assert.equal(landingSource("?offer=founder&utm_source=morning-intelligence&email=some%40example.com"), "briefing");
  assert.equal(landingSource("?utm_source=someone%40example.com"), "home");
  assert.equal(landingSource("", "#founder"), "direct");
  const url = new URL(checkoutHref("founding", "monthly", "customer@example.com"));
  assert.equal(url.searchParams.get("client_reference_id"), "zrc-direct-founding-monthly");
  assert.deepEqual(funnelDetail("offer_open","customer@example.com"), {event:"offer_open", source:"direct"});
  assert.deepEqual(funnelDetail("checkout_click","toolkit","founding","annual"), {event:"checkout_click", source:"toolkit", plan:"founding", billing:"annual"});
  assert.equal(funnelDetail("checkout_click","home","bogus","annual"), null);
  assert.equal(funnelDetail("trial_activated","home"), null);
  assert.equal(funnelDetail("payment_succeeded","home"), null);
});

test("entry-point controls target the offer, not just account login", () => {
  const app = readFileSync(new URL("../src/App.jsx",import.meta.url), "utf8");
  const pricing = readFileSync(new URL("../src/pages/PricingPage.jsx",import.meta.url), "utf8");
  const obs = readFileSync(new URL("../src/pages/intelligence/Observatory.jsx",import.meta.url), "utf8");
  assert.match(app, /openPricing\("home"\)/);
  assert.match(app, /tool\.requiredTier \? openPricing\("toolkit"\) : openLogin\(\)/);
  assert.match(app, /eligible\?onNav\("intelligence"\):openPricing\("georisk"\)/);
  assert.match(app, /<PricingPage[\s\S]{0,300}source=\{pricingSource\}/);
  assert.match(app, /get\("lang"\) === "en"/);
  assert.match(obs, /openPricing\("observatory"\)/);
  assert.match(pricing, /billing === "monthly"[\s\S]*checkout\("founding",offer\.cta,true\)[\s\S]*checkout\("founding",es\?"Elegir la tarifa fundadora anual"/);
  assert.ok(pricing.indexOf('aria-labelledby="founding-title"') < pricing.indexOf('Free · Explore'));
});

test("legacy 7-day account trial remains distinct from the 15-day Stripe monthly offer", () => {
  const app = readFileSync(new URL("../src/App.jsx",import.meta.url), "utf8");
  const pricing = readFileSync(new URL("../src/pages/PricingPage.jsx",import.meta.url), "utf8");
  const obs = readFileSync(new URL("../src/pages/intelligence/Observatory.jsx",import.meta.url), "utf8");
  assert.match(app, /TU ACCESO DE PRUEBA DE CUENTA HA TERMINADO/);
  assert.match(pricing, /7 días, distinta de la prueba de suscripción Founding mensual de 15 días/);
  assert.match(obs, /prueba de cuenta de 7 días es distinta de la prueba de suscripción Founding mensual de 15 días/);
});
