import GeoRiskMarketWatch from "../../components/GeoRiskMarketWatch.jsx";
import GeoRiskTaxonomyBridge from "../../components/GeoRiskTaxonomyBridge.jsx";
import GeoRiskGprData from "../../components/GeoRiskGprData";
import GeoRiskMarketImpact from "../../components/GeoRiskMarketImpact.jsx";
import MorningRiskCompanion from "../../components/MorningRiskCompanion.jsx";
// GeoRiskIndex.jsx — ZRC GeoRisk Index (public weekly benchmark)
// Self-contained component: fetches weekly history from the Worker,
// renders the chart + concrete asset-impact reference table.
// Import in App.jsx: import GeoRiskIndex from "./pages/intelligence/GeoRiskIndex";

import { useState, useEffect } from "react";
import { t as tVisor } from "../labs/visorI18n";
import { C, alpha } from "../../theme/palette";

// A diferencia del modal de leads del Visor (que sigue apuntando a
// zrc-api.onrender.com, el backend de leads en producción), esta captura
// apunta al propio Worker: la promesa aquí es "te mandamos el índice cada
// lunes", y eso requiere controlar el envío — el Worker ya tiene D1 +
// Resend montado y el cron semanal lo extiende para mandar el email real
// (ver sendWeeklyDigestEmails en src/worker/index.js). Los textos de
// sector se reutilizan del mismo diccionario (visorI18n) para no
// duplicar la lista.
// URL absoluta (no ruta relativa): www.zenithrisecapital.com no está
// vinculado a todas las rutas del Worker, así que un fetch relativo aquí
// devuelve 404 en texto plano en vez de llegar al Worker. El subdominio
// workers.dev sí resuelve siempre a este Worker — mismo patrón que API_URL.
const LEAD_API_URL = "https://zenith-risecapital.lmgomeze77.workers.dev/api/lead";
const LEAD_SECTOR_KEYS = [
  "leadSectorPromotor", "leadSectorFamilyOffice", "leadSectorAsesoria",
  "leadSectorAgencia", "leadSectorInversor", "leadSectorFondo", "leadSectorOtro",
];

const F = {
  display: "var(--zrc-font-display)", figures: "var(--zrc-font-figures)",
  body: "'Outfit','Helvetica Neue',sans-serif",
  mono: "'IBM Plex Mono','Fira Code',monospace",
};

const API_URL = "https://zenith-risecapital.lmgomeze77.workers.dev/api/georisk-index";

// Escala de riesgo propia (verde → ocre → carmín → granate), definida en
// theme.css para que funcione en tema claro y oscuro.
const RISK = {
  low: "var(--zrc-risk-low)", mod: "var(--zrc-risk-mod)",
  high: "var(--zrc-risk-high)", crit: "var(--zrc-risk-crit)",
};
const BANDS = [
  { key: "bajo", fill: 0.10, label: "BAJO", labelEn: "LOW", range: "0–40", lo: 0, hi: 40, mid: 20, color: RISK.low },
  { key: "moderado", fill: 0.13, label: "MODERADO", labelEn: "MODERATE", range: "40–65", lo: 40, hi: 65, mid: 52.5, color: RISK.mod },
  { key: "elevado", fill: 0.10, label: "ELEVADO", labelEn: "ELEVATED", range: "65–80", lo: 65, hi: 80, mid: 72.5, color: RISK.high },
  { key: "critico", fill: 0.22, label: "CRÍTICO", labelEn: "CRITICAL", range: "80–100", lo: 80, hi: 100, mid: 90, color: RISK.crit },
];

const bandOf = (v) => BANDS.find((b) => v < b.hi) || BANDS[BANDS.length - 1];
const riskLabel = (v) => bandOf(v).label;
const riskColor = (v) => bandOf(v).color;
const fmt = (v, d = 1) => Number(v).toFixed(d);

// Genera ~targetCount gridlines "redondas" (múltiplos de 1/2/5/10 según la
// escala) dentro de [min, max] — a diferencia de una lista fija de ticks,
// esto siempre produce una escala legible sea cual sea el rango real de
// valores del índice (evita quedarse con un único tick, como pasaba antes
// cuando el rango de la serie era estrecho).
function niceTicks(min, max, targetCount = 4) {
  const span = Math.max(max - min, 1e-6);
  const rough = span / targetCount;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / mag;
  const step = (norm > 5 ? 10 : norm > 2 ? 5 : norm > 1 ? 2 : 1) * mag;
  const start = Math.ceil(min / step) * step;
  const ticks = [];
  for (let t = start; t <= max + 1e-9; t += step) ticks.push(Math.round(t * 100) / 100);
  return ticks;
}

function IndexChart({ history, color }) {
  const W = 720, H = 220, PAD = { l: 40, r: 16, t: 28, b: 28 };
  const iW = W - PAD.l - PAD.r, iH = H - PAD.t - PAD.b;
  const vals = history.map((p) => p.index_value);
  const minV = Math.max(0, Math.min(...vals) - 8);
  const maxV = Math.min(100, Math.max(...vals) + 8);
  const range = maxV - minV || 1;
  const dates = history.map(p => Date.parse(p.week_start));
  const span = Math.max(1, dates.at(-1) - dates[0]);
  const xOf = (i) => history.length <= 1 ? PAD.l + iW / 2 : PAD.l + (dates[i] - dates[0]) / span * iW;
  const yOf = (v) => PAD.t + iH - ((v - minV) / range) * iH;
  // A missed weekly publication is a visible break, not a continuous observation.
  const linePath = history.map((p, i) => `${i === 0 || dates[i]-dates[i-1] > 8*86400000 ? "M" : "L"}${xOf(i)},${yOf(p.index_value)}`).join(" ");
  const yTicks = niceTicks(minV, maxV, 4);
  const firstLabel = history[0]?.week_start;
  const lastLabel = history[history.length - 1]?.week_start;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }}>
      {/* Zonas de riesgo visibles dentro del rango del gráfico */}
      {BANDS.filter((b) => b.hi > minV && b.lo < maxV).map((b) => {
        const top = yOf(Math.min(b.hi, maxV)), bottom = yOf(Math.max(b.lo, minV));
        const showThreshold = b.lo > minV && b.lo < maxV;
        return (
          <g key={b.key}>
            <rect x={PAD.l} y={top} width={iW} height={bottom - top} fill={b.color} opacity={b.fill} />
            {/* Barra lateral con el color de la banda: identifica la zona aunque el fondo sea suave */}
            <rect x={PAD.l} y={top} width={4} height={bottom - top} fill={b.color} />
            {showThreshold && (
              <>
                <line x1={PAD.l} y1={bottom} x2={W - PAD.r} y2={bottom} stroke={b.color} strokeWidth={1} strokeDasharray="4 3" />
                <text x={PAD.l + 8} y={bottom - 4} fill={b.color} fontSize={8} fontWeight={600} fontFamily={F.mono}>{b.lo}</text>
              </>
            )}
            {bottom - top >= 16 && <text x={W - PAD.r - 6} y={bottom - 5} textAnchor="end" fill={b.color} fontSize={9} fontWeight={700} fontFamily={F.mono} letterSpacing="0.1em">{b.label}</text>}
          </g>
        );
      })}
      {yTicks.map((t) => (
        <g key={t}>
          <line x1={PAD.l} y1={yOf(t)} x2={W - PAD.r} y2={yOf(t)} stroke={C.border} strokeWidth={0.5} />
          <text x={PAD.l - 6} y={yOf(t) + 4} textAnchor="end" fill={C.textMuted} fontSize={9} fontFamily={F.mono}>{fmt(t, t % 1 === 0 ? 0 : 1)}</text>
        </g>
      ))}
      <path d={linePath} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      {history.map((p, i) => {
        const isEndpoint = i === 0 || i === history.length - 1;
        const cx = xOf(i), cy = yOf(p.index_value);
        return (
          <g key={p.week_start}>
            <circle cx={cx} cy={cy} r={3} fill={color}>
              <title>{`${p.week_start} — ${fmt(p.index_value)} (${p.risk_label || riskLabel(p.index_value)})`}</title>
            </circle>
            {/* Solo se etiqueta el primer y el último punto (valor inicial vs.
                actual) — si se etiquetara cada punto, la serie se volvería
                ilegible según crezca el histórico semana a semana. */}
            {isEndpoint && (
              <text x={i === 0 ? cx + 8 : cx} y={cy - 9} textAnchor={i === 0 ? "start" : "end"} fill={color} fontSize={11} fontWeight={600} fontFamily={F.mono}>
                {fmt(p.index_value)}
              </text>
            )}
          </g>
        );
      })}
      {firstLabel && (
        <text x={PAD.l} y={H - 8} textAnchor="start" fill={C.textMuted} fontSize={9} fontFamily={F.mono}>{firstLabel}</text>
      )}
      {lastLabel && lastLabel !== firstLabel && (
        <text x={W - PAD.r} y={H - 8} textAnchor="end" fill={C.textMuted} fontSize={9} fontFamily={F.mono}>{lastLabel}</text>
      )}
    </svg>
  );
}

// Este índice es el único número público — el motor interactivo detrás
// (escenarios propios, forecast IA, decision engine) vive en GeoRisk
// Dashboard / Predictive ML, ambos exclusivos de Intelligence. A diferencia
// de Observatory (que ya tiene su propio flujo de prueba gratuita +
// paywall por historia), aquí no hay nada que gatear — el índice sigue
// siendo gratis — así que esto es una promoción directa, no una restricción.
function IntelligenceUpsell({ lang, openPricing }) {
  if (!openPricing) return null;
  return (
    <div style={{
      padding: "24px 28px", background: "var(--zrc-cta-blue-bg)", border: "1px solid var(--zrc-cta-blue-border)",
      borderTop: `3px solid ${C.gold}`, borderRadius: 20, overflow: "hidden", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap",
    }}>
      <div style={{ maxWidth: 460 }}>
        <div style={{ fontFamily: F.body, fontSize: 20, color: C.text, marginBottom: 6 }}>
          {lang === "es" ? "Este es solo el número público" : "This is just the public number"}
        </div>
        <p style={{ fontFamily: F.body, fontSize: 13, color: C.textSec, lineHeight: 1.6, margin: 0 }}>
          {lang === "es"
            ? "GeoRisk Dashboard te deja correr tus propios escenarios con sliders en tiempo real, y GeoRisk Predictive ML añade forecast a 12 meses, NLP analyzer y decision engine institucional — ambos incluidos en Intelligence."
            : "GeoRisk Dashboard lets you run your own scenarios with real-time sliders, and GeoRisk Predictive ML adds a 12-month forecast, NLP analyzer and institutional decision engine — both included in Intelligence."}
        </p>
      </div>
      <button
        onClick={openPricing}
        style={{
          padding: "12px 26px", background: C.gold, color: C.bg, border: "none",
          fontFamily: F.mono, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em",
          textTransform: "uppercase", cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
        }}
      >
        {lang === "es" ? "Ver Intelligence →" : "See Intelligence →"}
      </button>
    </div>
  );
}

// Captura de email para el envío semanal del índice — la serie histórica ya
// es pública y gratuita (sin esto no se perdía ningún dato), así que esto
// añade un imán de leads sin restringir nada que ya funcionaba.
function WeeklyDigestCapture({ lang }) {
  const [email, setEmail] = useState("");
  const [sector, setSector] = useState("");
  const [status, setStatus] = useState("idle"); // idle | submitting | done | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("submitting");
    try {
      const resp = await fetch(LEAD_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, sector, source: "georisk-index", rc: null, parcela: null }),
      });
      if (!resp.ok) throw new Error("request failed");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <div style={{ padding: "20px 24px", background: C.goldDim, border: `1px solid ${C.goldBorder}`, borderRadius: 18, fontFamily: F.body, fontSize: 13, color: C.text }}>
        {lang === "es"
          ? "Listo — ya formas parte de ZRC Morning Intelligence. Recibirás el briefing y el nuevo ZRC-GRI semanal."
          : "Done — you're now part of ZRC Morning Intelligence. You'll receive the briefing and the weekly ZRC-GRI."}
      </div>
    );
  }

  return (
    <div style={{ padding: "24px 28px", background: "var(--zrc-cta-sage-bg)", border: "1px solid var(--zrc-cta-sage-border)", borderLeft: `3px solid ${C.gold}`, borderRadius: 20, overflow: "hidden" }}>
      <div style={{ fontFamily: F.body, fontSize: 20, color: C.text, marginBottom: 6 }}>
        {lang === "es" ? "Únete a ZRC Morning Intelligence" : "Join ZRC Morning Intelligence"}
      </div>
      <p style={{ fontFamily: F.body, fontSize: 13, color: C.textSec, lineHeight: 1.6, margin: "0 0 18px", maxWidth: 480 }}>
        {lang === "es"
          ? "Recibe el briefing de inteligencia de ZRC y, cada semana, el nuevo GeoRisk Index con el escenario dominante y el cambio semana a semana."
          : "Receive ZRC’s intelligence briefing plus the weekly GeoRisk Index, dominant scenario and week-over-week change."}
      </p>
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input
          type="email" required placeholder={lang === "es" ? "email@empresa.com" : "email@company.com"}
          value={email} onChange={(e) => setEmail(e.target.value)}
          style={{
            flex: "1 1 220px", padding: "11px 14px", background: C.bg, color: C.text,
            border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 13, fontFamily: F.body, outline: "none",
          }}
        />
        <select
          required value={sector} onChange={(e) => setSector(e.target.value)}
          style={{
            flex: "1 1 180px", padding: "11px 14px", background: C.bg, color: C.text,
            border: `1px solid ${C.border}`, fontSize: 13, fontFamily: F.body, outline: "none", appearance: "none",
          }}
        >
          <option value="">{lang === "es" ? "Sector / actividad" : "Sector / role"}</option>
          {LEAD_SECTOR_KEYS.map((k) => <option key={k}>{tVisor(lang, k)}</option>)}
        </select>
        <button
          type="submit" disabled={status === "submitting"}
          style={{
            padding: "11px 22px", background: C.gold, color: C.bg, border: "none",
            fontFamily: F.mono, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em",
            textTransform: "uppercase", cursor: status === "submitting" ? "wait" : "pointer",
            opacity: status === "submitting" ? 0.6 : 1, whiteSpace: "nowrap",
          }}
        >
          {status === "submitting" ? (lang === "es" ? "Enviando…" : "Sending…") : (lang === "es" ? "Unirme al briefing" : "Join the briefing")}
        </button>
      </form>
      {status === "error" && (
        <p style={{ marginTop: 12, fontSize: 12, color: C.red }}>
          {lang === "es" ? "Error al enviar — inténtalo de nuevo." : "Something went wrong — please try again."}
        </p>
      )}
    </div>
  );
}

const INVESTOR_READOUT = {
  "es": {
    "label": "Lectura para el inversor",
    "title": "Del titular a la decisión",
    "context": "Escenario ilustrativo, independiente del índice.",
    "cards": [
      [
        "Señal",
        "El EUR/USD baja de 1,10 a 1,05."
      ],
      [
        "Impacto en caja",
        "Una factura de 100.000 dólares cuesta más en euros.",
        "Pasa de 90.909 a 95.238 euros, sin comisiones.",
        "Son 4.329 euros más."
      ],
      [
        "Decisión",
        "¿Qué coste adicional justificaría cubrir el riesgo de cambio?"
      ]
    ],
    "cta": "Explora las herramientas de GeoRisk",
    "disclaimer": "No es una previsión ni una recomendación."
  },
  "en": {
    "label": "Investor readout",
    "title": "From headline to decision",
    "context": "Illustrative scenario, independent of the index.",
    "cards": [
      [
        "Signal",
        "EUR/USD falls from 1.10 to 1.05."
      ],
      [
        "Cash impact",
        "A $100,000 invoice rises from €90,909 to €95,238.",
        "That is €4,329 extra, excluding fees."
      ],
      [
        "Decision",
        "What extra cost would justify hedging your currency exposure?"
      ]
    ],
    "cta": "Explore the GeoRisk tools",
    "disclaimer": "This is neither a forecast nor a recommendation."
  }
};

export default function GeoRiskIndex({ lang = "es", useAuth, FadeIn, Sec, SH, GoldDivider }) {
  const { openPricing } = useAuth();
  const readout = INVESTOR_READOUT[lang] || INVESTOR_READOUT.es;
  const [history, setHistory] = useState([]);
  const [live, setLive] = useState(null);
  const [diagnostics, setDiagnostics] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ok | error

  useEffect(() => {
    let mounted = true;
    fetch(API_URL)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("fetch failed"))))
      .then((d) => {
        if (!mounted) return;
        setHistory(Array.isArray(d.history) ? d.history : []);
        setLive(d.live || null);
        setDiagnostics(d.diagnostics || null);
        setStatus("ok");
      })
      .catch(() => {
        if (!mounted) return;
        setStatus("error");
      });
    return () => { mounted = false; };
  }, []);

  const verifiedHistory=history.filter(h=>h.source&&h.source!=="fallback_static"&&h.source!=="unknown");
  const current = verifiedHistory.length ? verifiedHistory[verifiedHistory.length - 1] : null;
  const previous = verifiedHistory.length > 1 ? verifiedHistory[verifiedHistory.length - 2] : null;
  const displayValue = current ? current.index_value : (live?.quality?.verified ? live.value : null);
  const displayLabel = current ? (current.risk_label || riskLabel(current.index_value)) : (live ? live.riskLabel : null);
  const displayScenario = current ? current.dominant_scenario : live?.dominantScenario;
  const weeklyChange = diagnostics?.delta_week ?? null;
  const inputStatus = live?.inputStatus || null;
  const inputDate = live?.inputDate || null;
  const shownWeek = current?.week_start || diagnostics?.last_verified_week || null;
  const latestTrend = weeklyChange === null ? null : Math.abs(weeklyChange)<0.05 ? "stable" : weeklyChange>0 ? "rising" : "falling";
  const dataFresh = Boolean(live?.quality?.verified && !live?.quality?.stale && !diagnostics?.history_stale);
  const historyAgeDays = shownWeek ? Math.floor((Date.now() - Date.parse(shownWeek + "T00:00:00Z")) / 86400000) : null;
  const publicationOverdue = historyAgeDays !== null && historyAgeDays > 10;


  const chartHistory = verifiedHistory.length
    ? verifiedHistory
    : (live?.quality?.verified ? [{ week_start: "hoy", index_value: live.value, risk_label: live.riskLabel }] : []);
  const chartValues = chartHistory.map(item => item.index_value);
  const chartRange = chartValues.length ? Math.max(...chartValues) - Math.min(...chartValues) : null;

  return (
    <Sec id="georisk-index">
      <SH
        label={lang === "es" ? "03 — ZRC GEORISK INDEX" : "03 — ZRC GEORISK INDEX"}
        title={lang === "es" ? "El Índice de Riesgo Geopolítico de ZRC" : "The ZRC Geopolitical Risk Index"}
        sub={lang === "es"
          ? "Índice semanal propio de riesgo geopolítico (0–100). Sigue su evolución y explora qué activos observar; las relaciones de mercado se investigan por separado."
          : "Proprietary weekly geopolitical risk index (0–100). Explore the trend and assets to watch; market relationships are evaluated separately."}
      />

      <FadeIn delay={0.1}>
        <style>{`
          .zrc-gri-hero { padding:clamp(16px,3vw,28px); }
          .zrc-gri-kpis { display:grid; grid-template-columns:minmax(0,0.88fr) minmax(0,1.12fr); gap:16px; align-items:stretch; }
          .zrc-gri-score { background:#14263C;color:#fff;border-radius:10px;padding:clamp(20px,3vw,32px); }
          .zrc-gri-context { background:var(--zrc-surface-2, #F2F1EE);border:1px solid var(--zrc-border, #ddd);border-radius:10px;padding:clamp(20px,3vw,32px);display:flex;flex-direction:column;justify-content:center; }
          .zrc-gri-focus { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px; }
          .zrc-gri-focus > div { border:1px solid var(--zrc-border, #d5d9d6);border-radius:12px;padding:12px;min-width:0; }
          @media(max-width:640px) {
             .zrc-gri-kpis { grid-template-columns:1fr;gap:10px; }
            .zrc-gri-focus { grid-template-columns:1fr;gap:8px; }
            .zrc-gri-focus > div { padding:10px 12px; }
          }
        `}</style>
        <div className="zrc-gri-hero" style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:12,marginBottom:16,overflow:"hidden"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8,marginBottom:16}}>
            <div style={{fontFamily:F.mono,fontSize:11,letterSpacing:".12em",color:C.navy||C.text}}>ZRC–GRI <span style={{color:C.textMuted}}>· {lang==="es"?"ESCENARIOS GEOPOLÍTICOS":"GEOPOLITICAL SCENARIOS"}</span></div>
            <span style={{fontFamily:F.body,fontSize:11,color:publicationOverdue?"#8B213B":C.green,fontWeight:650}}>{publicationOverdue?(lang==="es"?"Lectura histórica · actualización pendiente":"Historical reading · update pending"):(lang==="es"?"Lectura verificada":"Verified reading")}</span>
          </div>
          <div className="zrc-gri-kpis">
            <div className="zrc-gri-score">
              <div style={{fontFamily:F.mono,fontSize:10,letterSpacing:1.4,color:"#C9D3DF"}}>{lang==="es"?"ÚLTIMA LECTURA VERIFICADA":"LAST VERIFIED READING"} · {shownWeek||"—"}</div>
              <div style={{display:"flex",alignItems:"baseline",gap:10,flexWrap:"wrap"}}>
                 <div style={{fontFamily:F.figures,fontSize:"clamp(54px,11vw,82px)",color:"#fff",lineHeight:1.15,fontVariantNumeric:"tabular-nums"}}>{displayValue!==null?fmt(displayValue):"—"}</div>
                 <div style={{fontFamily:F.mono,fontSize:12,color:"#C9D3DF"}}>/ 100</div>
              </div>
               {displayValue!==null&&<div style={{display:"inline-block",fontFamily:F.body,fontSize:11,color:"#fff",border:"1px solid #AAB8C9",padding:"5px 12px",borderRadius:4,marginTop:9,fontWeight:700}}>{lang==="es"?displayLabel:bandOf(displayValue).labelEn}</div>}
               <div style={{marginTop:17,fontFamily:F.body,fontSize:12,color:"#D9E1E8",lineHeight:1.6}}>{lang==="es"?"Variación en la última semana comparable":"Change in last comparable week"}: <strong style={{color:"#fff"}}>{weeklyChange!==null ? (latestTrend==="stable" ? (lang==="es"?"sin cambio medible":"no measurable change") : `${weeklyChange>0?"+":"−"}${fmt(Math.abs(weeklyChange))} ${lang==="es"?"puntos":"points"}`) : (lang==="es"?"no disponible":"unavailable")}</strong></div>
               {displayScenario&&<div style={{fontFamily:F.body,fontSize:12,color:"#D9E1E8",marginTop:7,lineHeight:1.5}}>
                 {lang==="es"?"Escenario dominante":"Dominant scenario"}: <strong style={{color:"#fff"}}>{displayScenario}</strong>
              </div>}
            </div>
            <div className="zrc-gri-context">
              <div style={{fontFamily:F.mono,fontSize:10,color:C.textMuted,letterSpacing:".1em",marginBottom:9}}>{lang==="es"?"ESCALA DE RIESGO · 0–100":"RISK SCALE · 0–100"}</div>
              <div style={{position:"relative",margin:"8px 0 11px"}}>
                <div style={{display:"flex",height:13,overflow:"hidden",borderRadius:99}}>
                  {BANDS.map(b=><div key={b.key} style={{width:`${b.hi-b.lo}%`,background:b.color}} />)}
                </div>
                {displayValue!==null&&<div aria-label={`ZRC-GRI ${fmt(displayValue)} de 100`} style={{position:"absolute",top:-5,left:`${Math.min(99,Math.max(1,displayValue))}%`,transform:"translateX(-50%)",width:3,height:23,background:C.text,border:"2px solid "+C.surface,borderRadius:3}} />}
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontFamily:F.mono,fontSize:9,color:C.textMuted}}>
                <span>0 · {lang==="es"?"Bajo":"Low"}</span>
                <span>40</span><span>65</span><span>80</span><span>100</span>
              </div>
               <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",marginTop:20}}>
                 <span style={{fontSize:11,color:C.textSec}}>{lang==="es"?"Fecha de los inputs":"Input date"}: <strong>{inputDate||"—"}</strong></span>
                 <span style={{fontSize:10,color:dataFresh?C.green:"#8B213B",fontWeight:650}}>{dataFresh?(lang==="es"?"Vigentes":"Current"):(lang==="es"?"Revisión pendiente":"Review pending")}</span>
              </div>
            </div>
          </div>
           {publicationOverdue && <p role="status" style={{margin:"17px 0 0",padding:"10px 14px",background:C.surface2,borderLeft:"3px solid #7A1426",fontFamily:F.body,fontSize:12,lineHeight:1.55,color:C.textSec}}>{lang==="es"?"Pendiente de nuevos inputs aprobados. Este valor no representa el riesgo de hoy; consulta debajo la señal diaria de Morning Intelligence.":"Awaiting newly approved inputs. This value does not represent today's risk; see the separate daily Morning Intelligence signal below."}</p>}
           <div style={{borderTop:`1px solid ${C.border}`,marginTop:20,paddingTop:15}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap",marginBottom:4}}>
              <strong style={{fontFamily:F.body,fontSize:14}}>{lang==="es"?"Evolución semanal":"Weekly evolution"}</strong>
               <span style={{fontFamily:F.mono,fontSize:10,color:C.textMuted}}>{diagnostics?.verified??"—"} {lang==="es"?"observaciones verificadas · huecos sin unir":"verified observations · gaps shown"}</span>
            </div>
             {chartRange!==null&&<div style={{fontFamily:F.body,fontSize:11,color:C.textMuted,marginBottom:8}}>{lang==="es"?"Rango histórico visible":"Visible historical range"}: {fmt(Math.min(...chartValues))}–{fmt(Math.max(...chartValues))} / 100 · {lang==="es"?"variación total":"total change"} {fmt(chartValues.at(-1)-chartValues[0])} {lang==="es"?"puntos":"points"}</div>}
            {status==="error"?<p style={{fontSize:13,color:C.amber}}>{lang==="es"?"Histórico temporalmente no disponible.":"History temporarily unavailable."}</p>
              :chartHistory.length>0?<IndexChart history={chartHistory} color="var(--zrc-chart-line)"/>
              :<p style={{fontSize:13,color:C.textMuted}}>{lang==="es"?"Aún no hay observaciones verificables.":"No verified observations yet."}</p>}
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.12}><MorningRiskCompanion lang={lang}/></FadeIn>

      <FadeIn delay={0.14}>
        <article id="lectura-inversor" aria-labelledby="lectura-inversor-title" style={{scrollMarginTop:140,background:C.surface,border:`1px solid ${C.border}`,borderRadius:18,padding:"17px 20px",marginBottom:16}}>
          <div style={{fontFamily:F.mono,fontSize:10,color:C.gold,letterSpacing:".12em",textTransform:"uppercase",marginBottom:11}}>{readout.label}</div>
          <h3 id="lectura-inversor-title" style={{fontSize:17,fontFamily:F.body,fontWeight:650,color:C.text,margin:"0 0 6px"}}>{readout.title}</h3>
          <p style={{fontSize:12,color:C.textSec,margin:"0 0 13px"}}>{readout.context}</p>
          <div className="zrc-gri-focus">
            {readout.cards.map(([heading,...sentences], index) => (
              <div key={heading}>
                <strong style={{fontSize:12}}>{`0${index + 1} · ${heading}`}</strong>
                <p style={{margin:"7px 0 0",fontSize:12,color:C.textSec}}>{sentences.join(" ")}</p>
              </div>
            ))}
          </div>
          <a href="#intelligence" style={{display:"inline-block",color:C.gold,fontSize:13,fontWeight:650,marginTop:13,textUnderlineOffset:3}}>{readout.cta}</a>
          <p style={{fontSize:11,color:C.textMuted,margin:"8px 0 0"}}>{readout.disclaimer}</p>
        </article>
      </FadeIn>

      <FadeIn delay={0.17}>
        <details style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:16,marginBottom:18,padding:"13px 17px"}}>
           <summary style={{cursor:"pointer",fontSize:13,fontFamily:F.body,fontWeight:650,color:C.text}}>{lang==="es"?"Fuentes, calidad y metodología":"Sources, quality and methodology"}</summary>
          <div style={{padding:"14px 0 0",fontFamily:F.body,fontSize:12,lineHeight:1.65,color:C.textSec}}>
            <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8,marginBottom:8}}>
              <span>{lang==="es"?"Último índice verificable":"Last verified print"}: <strong>{shownWeek||"—"}</strong></span>
              <span>{lang==="es"?"Observaciones":"Observations"}: <strong>{diagnostics?.verified??"—"}</strong></span>
              <span>{lang==="es"?"Excluidas":"Excluded"}: <strong>{diagnostics?.excluded??"—"}</strong></span>
            </div>
            <div>{lang==="es"?"Últimos inputs":"Latest inputs"}: {inputDate||"—"} · {dataFresh?(lang==="es"?"vigencia comprobada":"freshness verified"):(lang==="es"?"antigüedad o calidad por revisar":"age or quality to review")}</div>
            <p>{lang==="es"?"El índice es una metodología propia de ZRC basada en cuatro escenarios y ponderaciones de referencia. No es una probabilidad de pérdidas ni una predicción de precios. Las contribuciones describen los inputs vigentes, no reconstruyen escenarios históricos.":"This proprietary ZRC index combines four reference scenarios. It is neither a probability of losses nor a price forecast. Contributors refer to current inputs, not reconstructed historical scenarios."}</p>
            <details style={{marginBottom:12}}>
              <summary style={{cursor:"pointer",fontWeight:650}}>{lang==="es"?"Contribución de los escenarios":"Scenario contributions"}</summary>
              <div style={{display:"grid",gap:9,marginTop:12}}>
                {live?.contributors?.length?live.contributors.map(item=><div key={item.key} style={{borderBottom:`1px solid ${C.border}`,paddingBottom:8}}>
                  <div style={{display:"flex",justifyContent:"space-between",gap:8}}><span>{item.label}</span><strong>{fmt(item.contribution)} pts</strong></div>
                  <div style={{height:5,background:C.border,borderRadius:8,overflow:"hidden",marginTop:7}}><div style={{width:`${Math.min(100,item.share_pct)}%`,height:"100%",background:C.gold}}/></div>
                  <div style={{fontSize:10,marginTop:4}}>{lang==="es"?"Peso":"Weight"}: {fmt(item.prob*100,0)}% · {lang==="es"?"Riesgo":"Risk"}: {item.risk}/100</div>
                </div>):<p>{lang==="es"?"Contribuciones no disponibles":"Contributions unavailable"}</p>}
              </div>
            </details>
            <GeoRiskTaxonomyBridge origin="index" lang={lang}/>
          </div>
        </details>
      </FadeIn>

      <FadeIn delay={0.19}><GeoRiskMarketWatch lang={lang}/></FadeIn>

      <FadeIn delay={0.2}>
        <GeoRiskMarketImpact lang={lang} />
      </FadeIn>

      <details style={{padding:"12px 16px",marginBottom:16,border:`1px solid ${C.border}`,borderRadius:14,color:C.textSec}}>
        <summary style={{cursor:"pointer",fontSize:12,fontWeight:650}}>{lang==="es"?"Detalle del estudio histórico de activos":"Asset evidence methodology"}</summary>
              <FadeIn delay={0.3}>
        <div style={{ padding: "16px 20px", background: C.surface, border: `1px dashed ${C.border}`, borderRadius: 18, fontSize: 11, color: C.textMuted, lineHeight: 1.7, fontFamily: F.body }}>
          {lang === "es"
            ? "Metodología: el ZRC-GRI es el promedio ponderado por probabilidad del riesgo intrínseco de los cuatro escenarios geopolíticos base de ZRC Research (sector Global, multiplicador ×1.00), recalculado cada lunes. La tabla de activos se basa en datos históricos públicos: cada mes desde 1985 se clasifica por el percentil del índice GPR de Caldara e Iacoviello (cortes 40/65/80, los mismos que las bandas del ZRC-GRI) y se mide la variación de cada activo en los 3 meses siguientes frente a la mediana de todo el periodo, con un bootstrap por bloques para separar los efectos sólidos del ruido. Fuentes: GPR (matteoiacoviello.com), FRED (Bund y Treasury a 10 años, Brent, EUR/USD), Shiller/Yale (S&P 500) y Banco Mundial (oro); precios medios mensuales. El ZRC-GRI aún no está calibrado frente al GPR, por eso la tabla usa las bandas del GPR. Es evidencia histórica, no una proyección, y no constituye asesoramiento de inversión. Para el análisis con escenarios propios, ver GeoRisk Dashboard y GeoRisk Predictive ML."
            : "Methodology: the ZRC-GRI is the probability-weighted average of the intrinsic risk of ZRC Research's four base geopolitical scenarios (Global sector, ×1.00 multiplier), recalculated every Monday. The asset table is based on public historical data: every month since 1985 is classified by its percentile of the Caldara–Iacoviello GPR index (cut points 40/65/80, the same as the ZRC-GRI bands) and each asset's change over the following 3 months is measured against the all-period median, with a block bootstrap to separate robust effects from noise. Sources: GPR (matteoiacoviello.com), FRED (10-year Bund and Treasury, Brent, EUR/USD), Shiller/Yale (S&P 500) and the World Bank (gold); monthly average prices. The ZRC-GRI is not yet calibrated against GPR, so the table uses GPR bands. Historical evidence, not a projection, and not investment advice. For scenario analysis, see GeoRisk Dashboard and GeoRisk Predictive ML."}
        </div>
      </FadeIn>


      </details>

      <GeoRiskGprData lang={lang} />

      <FadeIn delay={0.3}>
        <div style={{ marginTop: 20 }}>
          <IntelligenceUpsell lang={lang} openPricing={openPricing} />
        </div>
      </FadeIn>

      <FadeIn delay={0.35}>
        <div style={{ marginTop: 20 }}>
          <WeeklyDigestCapture lang={lang} />
        </div>
      </FadeIn>
    </Sec>
  );
}
