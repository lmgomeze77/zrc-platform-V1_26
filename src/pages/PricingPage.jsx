import { useEffect, useRef, useState } from "react";
import { C } from "../theme/palette";

const plans = {
  intelligence: { monthly: [99, "https://buy.stripe.com/dRm3cwd5q5wEaEM1Mm2Nq0d"], annual: [948, "https://buy.stripe.com/7sYbJ22qMaQY5ksfDc2Nq0e"] },
  institutional: { monthly: [299, "https://buy.stripe.com/9B67sM5CY4sA5kscr02Nq02"], annual: [2868, "https://buy.stripe.com/bJe9AU9TecZ6cMU8aK2Nq03"] },
  founding: { monthly: [29, "https://buy.stripe.com/00waEYd5q3ow8wEgHg2Nq0h"], annual: [299, "https://buy.stripe.com/eVq6oI7L6cZ6fZ60Ii2Nq0g"] },
};

export default function PricingPage({ onClose, lang = "es", onRegister }) {
  const [billing, setBilling] = useState("monthly");
  const closeButton = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const es = lang === "es";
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
    <a href={plans[plan][billing][1]} target="_blank" rel="noopener noreferrer" style={highlighted ? accent : button}>{label}</a>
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
        <section style={{...card,marginBottom:20}}>
          <h2 style={{margin:"0 0 6px"}}>{es?"Gratis · Explora":"Free · Explore"}</h2>
          <p style={{margin:"0 0 12px",color:C.textSec}}>{es?"Observatorio, mapa y fichas país sin registro. Crea una cuenta gratuita para usar el Visor Inmobiliario.":"Browse the Observatory, map and country profiles without signing up. Create a free account to use the Real Estate Visor."}</p>
          <button type="button" onClick={() => { if (onRegister) { onClose(); onRegister(); } }} style={button}>{es?"Crear cuenta gratuita":"Create a free account"}</button>
        </section>

        <div role="group" aria-label={es?"Periodo de facturación":"Billing period"} style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16}}>
          {["monthly","annual"].map(value => <button type="button" key={value} aria-pressed={billing===value} style={billing===value?accent:button} onClick={()=>setBilling(value)}>{value==="monthly"?(es?"Mensual":"Monthly"):(es?"Anual":"Annual")}</button>)}
        </div>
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
            <div style={{padding:14,background:C.goldDim,border:`1px solid ${C.goldBorder}`,borderRadius:8}}>
              <h3 style={{margin:0}}>Founding Members</h3>
              <p style={{margin:"6px 0",color:C.textSec}}>{es?"Tarifa de lanzamiento del mismo plan Intelligence para los primeros 100 miembros. Se mantiene mientras la suscripción siga activa.":"A launch rate for the same Intelligence plan, for the first 100 members. The rate stays in place while your subscription is active."}</p>
              {price("founding")}
              {checkout("founding",es?"Elegir la tarifa fundadora":"Choose the founding rate",true)}
            </div>
          </section>
          <section style={card}>
            <h2 style={{margin:0}}>Institutional</h2>
            <p style={{color:C.textSec}}>{es?"Para departamentos financieros, family offices y equipos de análisis.":"For finance departments, family offices and research teams."}</p>
            {price("institutional")}
            {checkout("institutional",es?"Suscribir a mi equipo":"Subscribe my team")}
            <ul style={{paddingInlineStart:20,color:C.textSec}}>
              <li>{es?"Todo lo de Intelligence.":"Everything in Intelligence."}</li>
              <li>{es?"Cinco usuarios incluidos.":"Five users included."}</li>
              <li>{es?"Contacto directo con el equipo de ZRC.":"Direct contact with the ZRC team."}</li>
            </ul>
          </section>
        </div>

        <p style={{margin:"22px 0 10px",color:C.textSec,fontSize:14}}>{es?"Inner Circle se solicita por separado. Suscribirse a un plan no garantiza el acceso a operaciones.":"Inner Circle has a separate application. A subscription does not guarantee access to transactions."}</p>
        <p style={{color:C.textMuted,fontSize:13}}>{es?"Los datos de divisas del BCE también están disponibles gratuitamente en su web. La suscripción cubre las herramientas y el análisis de ZRC.":"ECB foreign exchange data is also available for free on its website. Your subscription covers ZRC tools and analysis."}{" "}<a href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" target="_blank" rel="noopener noreferrer" style={{color:C.gold}}>BCE / ECB</a></p>
        <p style={{color:C.textMuted,fontSize:13}}>{es?"Pago mediante Stripe. Revisa las condiciones y el importe final antes de confirmar.":"Payment via Stripe. Review the terms and final amount before confirming."}</p>
      </div>
    </div>
  );
}
