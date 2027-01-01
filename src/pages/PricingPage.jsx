import { useEffect, useRef, useState } from "react";
import { C } from "../theme/palette";

import { PLANS as plans, checkoutHref, emitFunnelEvent, founderOfferCopy } from "../lib/conversion.js";

export default function PricingPage({ onClose, lang = "es", onRegister, onLogin, user, source = "direct" }) {
  const [billing, setBilling] = useState("monthly");
  const closeButton = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const es = lang === "es";
  const offer = founderOfferCopy(lang);
  const cycle = billing === "monthly" ? (es ? "/mes" : "/month") : (es ? "/año" : "/year");
  const money = n => new Intl.NumberFormat(es ? "es-ES" : "en-IE", { style:"currency", currency:"EUR", maximumFractionDigits:0 }).format(n);
  useEffect(() => {
    const opener = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const dismiss = e => { if (e.key === "Escape") closeRef.current(); };
    window.addEventListener("keydown", dismiss);
    return () => {
      window.removeEventListener("keydown", dismiss);
      document.body.style.overflow = prevOverflow;
      opener?.focus();
    };
  }, []);
  const button = {
    display:"inline-flex", alignItems:"center", justifyContent:"center", minHeight:44,
    padding:"8px 14px", textDecoration:"none", color:C.text, background:C.surface,
    border:`1px solid ${C.goldBorder}`, borderRadius:6, cursor:"pointer", font:"inherit",
  };
  const accent = { ...button, background:C.gold, color:C.bg };
  const card = { minWidth:0, padding:"clamp(16px,3vw,26px)", background:C.surface, border:`1px solid ${C.border}`, borderRadius:12 };
  const checkout = (plan, label, highlighted=false) => (
    <a href={checkoutHref(plan, billing, source)} onClick={() => emitFunnelEvent("checkout_click", source, plan, billing)} target="_blank" rel="noopener noreferrer" style={{...(highlighted ? accent : button), textAlign:"center", fontWeight: highlighted?600:400}}>{label}</a>
  );
  const price = (plan) => <p style={{margin:"12px 0", color:C.text}}><strong style={{fontSize:35,letterSpacing:"-.04em"}}>{money(plans[plan][billing][0])}</strong> <span>{cycle}</span></p>;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="zrc-plans-title" onClick={onClose} onKeyDown={e => {
      if(e.key !== "Tab") return;
      const focusable = [...e.currentTarget.querySelectorAll("button:not(:disabled), a[href]")];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }} style={{position:"fixed",inset:0,zIndex:350,overflowY:"auto",background:"var(--zrc-nav-bg)",backdropFilter:"blur(20px)",padding:"clamp(22px,6vh,70px) clamp(14px,4vw,48px) 50px",fontFamily:"var(--zrc-font-body, Outfit, sans-serif)",color:C.text}}>
      <div onClick={e => e.stopPropagation()} style={{maxWidth:1040,margin:"auto",lineHeight:1.55}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"start"}}>
          <div>
            <h1 id="zrc-plans-title" style={{fontFamily:"var(--zrc-font-display)",fontSize:"clamp(32px,5vw,52px)",fontWeight:500,margin:0,lineHeight:1.12}}>{es?"Planes ZRC":"ZRC plans"}</h1>
            <p style={{color:C.textSec}}>{es?"Elige entre consultar el Observatorio gratis, trabajar con las herramientas de ZRC o equipar a tu equipo.":"Browse the Observatory for free, work with ZRC tools or give your team access."}</p>
          </div>
          <button type="button" ref={closeButton} onClick={onClose} aria-label={es?"Cerrar planes":"Close plans"} style={button}>✕</button>
        </div>
        <div role="group" aria-label={es?"Periodo de facturación":"Billing period"} style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16}}>
          {["monthly","annual"].map(value => <button type="button" key={value} aria-pressed={billing===value} style={billing===value?accent:button} onClick={()=>setBilling(value)}>{value==="monthly"?(es?"Mensual":"Monthly"):(es?"Anual":"Annual")}</button>)}
        </div>
        <section aria-labelledby="founding-title" style={{...card,marginBottom:20,background:C.goldDim,border:`1px solid ${C.goldBorder}`}}>
          <p style={{margin:0,color:C.gold,fontSize:12,fontWeight:600,letterSpacing:".07em"}}>{es?"OFERTA DE LANZAMIENTO · PRIMEROS 100 MIEMBROS":"LAUNCH OFFER · FIRST 100 MEMBERS"}</p>
          <h2 id="founding-title" style={{margin:"6px 0"}}>Founding Members · Intelligence</h2>
          <p style={{margin:0,color:C.textSec}}>{es?"La misma suscripción Intelligence a una tarifa preferente que se mantiene mientras esté activa.":"The same Intelligence subscription at a preferential rate, retained while it stays active."}</p>
          <div aria-live="polite">{price("founding")}</div>
          {billing === "monthly"
            ? <><p style={{margin:"0 0 12px",color:C.textSec}}>{offer.terms} {es?"Se solicita un método de pago en Stripe.":"Stripe requires a payment method."}</p>{checkout("founding",offer.cta,true)}</>
            : <><p style={{margin:"0 0 12px",color:C.textSec}}>{es?"Facturación anual. Stripe muestra impuestos, condiciones de pago y cualquier prueba aplicable antes de confirmar.":"Billed annually. Stripe shows tax, payment terms and any applicable trial before confirmation."}</p>{checkout("founding",es?"Elegir la tarifa fundadora anual":"Choose the annual founding rate",true)}</>}
          <p style={{color:C.textSec,fontSize:13,margin:"14px 0 0"}}>{es?"Utiliza el mismo correo electrónico para contratar en Stripe y acceder a ZRC. Si ya tienes una suscripción, no contrates otra.":"Use the same email address for Stripe checkout and ZRC access. If you're already subscribed, don't purchase another subscription."}</p>
          {!user&&onLogin&&<button type="button" onClick={()=>{onClose();onLogin();}} style={{...button,marginTop:10,background:"transparent"}}>{es?"Ya tengo cuenta · Iniciar sesión":"I already have an account · Sign in"}</button>}
        </section>

        <section style={{...card,marginBottom:20}}>
          <h2 style={{margin:"0 0 6px"}}>{es?"Gratis · Explora":"Free · Explore"}</h2>
          <p style={{margin:"0 0 12px",color:C.textSec}}>{es?"Observatorio, mapa y fichas país sin registro. Crea una cuenta gratuita para usar el Visor Inmobiliario.":"Browse the Observatory, map and country profiles without signing up. Create a free account to use the Real Estate Visor."}</p>
          <p style={{margin:"0 0 12px",color:C.textSec,fontSize:13}}>{es?"Al crear una cuenta nueva elegible se concede una prueba de acceso de cuenta de 7 días, distinta de la prueba de suscripción Founding mensual de 15 días en Stripe.":"An eligible new account receives 7-day account trial access, distinct from the 15-day monthly Founding subscription trial in Stripe."}</p>
          <button type="button" onClick={() => { if (onRegister) { onClose(); onRegister(); } }} style={button}>{es?"Crear cuenta gratuita":"Create a free account"}</button>
        </section>

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,340px),1fr))",gap:14}}>
          <section style={card}>
            <h2 style={{margin:0}}>Intelligence</h2>
            <p style={{color:C.textSec}}>{es?"Para analizar riesgos y preparar decisiones financieras.":"For analysing risks and preparing financial decisions."}</p>
            {price("intelligence")}
            {checkout("intelligence",es?"Suscribirme a Intelligence":"Subscribe to Intelligence")}
            <ul style={{paddingInlineStart:20,color:C.textSec}}>
              <li>{es?"Compara escenarios geopolíticos por región y sector con GeoRisk.":"Compare geopolitical scenarios by region and sector with GeoRisk."}</li>
              <li>{es?"Prepara tu previsión de tesorería a 13 semanas.":"Build a 13-week cash flow forecast."}</li>
              <li>{es?"Lee el análisis completo y sigue a los bancos centrales con Macro Pulse (beta).":"Read the full analysis and track central banks with Macro Pulse (beta)."}</li>
            </ul>
          </section>
          <section style={card}>
            <h2 style={{margin:0}}>Institutional</h2>
            <p style={{color:C.textSec}}>{es?"Para departamentos financieros, family offices y equipos de análisis.":"For finance departments, family offices and research teams."}</p>
            {price("institutional")}
            {checkout("institutional",es?"Suscribir a mi equipo":"Subscribe my team")}
            <ul style={{paddingInlineStart:20,color:C.textSec}}>
              <li>{es?"Todo lo de Intelligence.":"Everything in Intelligence."}</li>
              <li>{es?"Acceso de equipo para hasta cinco usuarios; coordina el alta con ZRC.":"Team access for up to five users; coordinate onboarding with ZRC."}</li>
              <li>{es?"Contacto directo con el equipo de ZRC.":"Direct contact with the ZRC team."}</li>
            </ul>
          </section>
        </div>

        <p style={{margin:"22px 0 10px",color:C.textSec,fontSize:14}}>{es?"Inner Circle se solicita por separado. Suscribirse a un plan no garantiza el acceso a operaciones.":"Inner Circle has a separate application. A subscription does not guarantee access to transactions."}</p>
        <p style={{color:C.textMuted,fontSize:13}}>{es?"Los datos de divisas del BCE también están disponibles gratuitamente en su web. La suscripción cubre las herramientas y el análisis de ZRC.":"ECB foreign exchange data is also available for free on its website. Your subscription covers ZRC tools and analysis."}{" "}<a href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" target="_blank" rel="noopener noreferrer" style={{color:C.gold}}>BCE / ECB</a></p>
        <p style={{color:C.textMuted,fontSize:13}}>{es?"Precios antes de impuestos aplicables. Pago mediante Stripe. Revisa las condiciones, importe final, fecha del próximo cargo y renovación antes de confirmar.":"Prices before applicable tax. Payment via Stripe. Review terms, final amount, next charge date and renewal before confirming."}</p>
      </div>
    </div>
  );
}
