import { founderOfferCopy } from "../../lib/conversion.js";
// Observatory.jsx — ZRC Platform Intelligence Feed
// Self-contained component: FEED data + freshness + status + counter + CIO note
// Import in App.jsx: import Observatory from "./pages/intelligence/Observatory";

import { useState } from "react";
import { C, alpha } from "../../theme/palette";
import LatamCountryStrategy from "./LatamCountryStrategy";
import SpainOutlook from "./SpainOutlook.jsx";

// ── DESIGN TOKENS (mirrors App.jsx) ─────────────────────────
const F = {
  display: "var(--zrc-font-display)", figures: "var(--zrc-font-figures)",
  body:"'Outfit','Helvetica Neue',sans-serif",
  mono:"'IBM Plex Mono','Fira Code',monospace",
};

// ── STATIC FEED ──────────────────────────────────────────────
// NOTE: at most ONE signal per underlying story/topic cluster — if a story
// keeps developing (e.g. an ongoing conflict), it should be reflected via
// `status` ("developing" → "resolved") on the SAME item, not as new entries.
// Each signal carries a structured `market_impact` (asset + direction +
// magnitude) instead of freeform tags, so price/macro impact is explicit.
const FEED = [
  {
    id:1, tag:"CRITICAL", region:"EU", status:"live",
    title:{es:"BCE mantiene tipos — Lagarde abre puerta a recorte en junio ante desinflacion en servicios",en:"ECB holds rates — Lagarde signals June cut as services disinflation accelerates"},
    source:"Financial Times", source_url:"https://www.ft.com/content/ecb-rates-june-2026",
    published_at:"2026-05-06", time:"4h", impact:"high", confidence:88,
    summary:{es:"El BCE mantuvo los tipos en el 3.15% pero el tono de Lagarde fue acomodaticio. La inflacion en servicios bajo al 3.4%, abriendo la puerta a un recorte en junio.",en:"The ECB held rates at 3.15% but Lagarde was unambiguously dovish. Services inflation fell to 3.4%, opening the door to a June cut."},
    situation:{es:"El ciclo de desinflacion europeo lleva seis meses superando expectativas. El diferencial con la Fed se amplia — la Fed no recortara antes de septiembre. Los bonos soberanos europeos ya descuentan dos recortes en 2026.",en:"The European disinflation cycle has beaten expectations for six months. The Fed-ECB differential is widening — the Fed will not cut before September. European sovereign bonds are already pricing in two 2026 cuts."},
    investment_impact:{es:"Positivo para bonos soberanos europeos 2-5 anos. Presion bajista sobre EUR/USD. Utilities y REITs europeos podrian revalorizarse. Bancos enfrentan compresion de margen si los recortes se aceleran.",en:"Positive for European sovereign bonds 2-5yr. Structural downward pressure on EUR/USD. European utilities and REITs may reprice upward. Banks face NIM compression if cuts accelerate."},
    zrc_signal:{es:"SOBREPONDERAR bonos soberanos europeos 2-5 anos. El mercado no ha descontado completamente un tercer recorte. BTP italiano 3 anos ofrece relacion riesgo/retorno favorable con spread vs Bund en 165pb.",en:"OVERWEIGHT European sovereign bonds 2-5yr. The market has not fully priced in a third cut. Italian BTP 3yr offers favorable risk/return at 165bps vs Bund."},
    market_impact:[
      { asset:{es:"Bonos soberanos EU 2-5a",en:"EU sovereign bonds 2-5yr"}, direction:"up", magnitude:"high", note:{es:"Mercado aun no descuenta un tercer recorte",en:"Market has not priced a third cut yet"} },
      { asset:"EUR/USD", direction:"down", magnitude:"medium", note:{es:"Presion bajista estructural por diferencial Fed-BCE",en:"Structural downward pressure from Fed-ECB differential"} },
      { asset:{es:"Utilities y REITs europeos",en:"European utilities & REITs"}, direction:"up", magnitude:"medium", note:{es:"Sensibles a menor coste de capital",en:"Sensitive to lower cost of capital"} },
      { asset:{es:"Banca europea",en:"European banks"}, direction:"down", magnitude:"low", note:{es:"Riesgo de compresion de margen si se acelera el ciclo",en:"NIM compression risk if the cutting cycle accelerates"} },
    ],
    develops_into_edition:true,
    edition_note:{es:"El nuevo ciclo de divergencia monetaria Fed-BCE: implicaciones para carteras mixtas europeas.",en:"The new Fed-ECB monetary divergence cycle: implications for European multi-asset portfolios."},
    cio_note:{es:"Llevo posicionado en duracion europea desde enero. Este movimiento confirma la tesis — el mercado aun tiene margen para moverse. Detallo el sizing en la Edicion de Mayo.",en:"I have been positioned in European duration since January. This confirms the thesis — the market still has room to move. I detail the sizing in the May Edition."}
  },
  {
    id:2, tag:"CRITICAL", region:"MENA", status:"developing",
    title:{es:"EEUU e Iran intercambian ataques en el Golfo — trafico por Ormuz cae con fuerza",en:"US and Iran trade strikes across the Gulf — Hormuz transit drops sharply"},
    source:"Reuters", source_url:"https://www.reuters.com/world/middle-east/iran-hormuz-2026",
    published_at:"2026-07-09", time:"3h", impact:"high", confidence:95,
    summary:{es:"Iran ataco intereses vinculados a EEUU en el Golfo y restringio el transito de buques con seguro israeli por Ormuz. El trafico ha caido con fuerza y el flete de GNL se dispara.",en:"Iran struck US-linked interests across the Gulf and restricted transit for Israeli-insured vessels through Hormuz. Transit has dropped sharply and LNG freight is spiking."},
    situation:{es:"Ormuz canaliza cerca del 20% del petroleo mundial y una parte relevante del GNL destinado a Europa y Asia. Es, con diferencia, la historia geopolitica dominante de la jornada — el resto de titulares sobre Iran de hoy son variaciones de esta misma historia y se han consolidado aqui en una unica senal.",en:"Hormuz channels roughly 20% of global oil flows and a meaningful share of LNG bound for Europe and Asia. This is by far the dominant geopolitical story of the day — today's other Iran-related headlines are variations of this same story and have been consolidated here into a single signal."},
    investment_impact:{es:"Alza en futuros de crudo y GNL (TTF, Henry Hub). Positivo para productores americanos y de Oriente Medio no iranies. Presion sobre renta variable global y demanda de refugio (oro, bonos core).",en:"Upside for crude and LNG futures (TTF, Henry Hub). Positive for US and non-Iranian Middle East producers. Pressure on global equities and safe-haven demand (gold, core bonds)."},
    zrc_signal:{es:"COBERTURA via futuros de crudo/GNL o ETFs de energia. Reducir exposicion direccional a renta variable global hasta que se confirme una desescalada de 48h.",en:"HEDGE via crude/LNG futures or energy ETFs. Trim directional exposure to global equities until a 48h de-escalation is confirmed."},
    market_impact:[
      { asset:{es:"Crudo Brent/WTI",en:"Brent/WTI crude"}, direction:"up", magnitude:"high", note:{es:"~20% del petroleo mundial transita Ormuz",en:"~20% of global oil transits Hormuz"} },
      { asset:{es:"Oro",en:"Gold"}, direction:"up", magnitude:"medium", note:{es:"Demanda de refugio ante escalada militar",en:"Safe-haven demand on military escalation"} },
      { asset:{es:"Renta variable global",en:"Global equities"}, direction:"down", magnitude:"medium", note:{es:"Aversion al riesgo generalizada",en:"Broad-based risk aversion"} },
      { asset:{es:"Bonos soberanos core",en:"Core sovereign bonds"}, direction:"up", magnitude:"medium", note:{es:"Flujo hacia activos refugio",en:"Flight to safe-haven duration"} },
    ],
    develops_into_edition:true,
    edition_note:{es:"El shock energetico Ormuz 2026: escenarios de escalada y su transmision a inflacion y bancos centrales.",en:"The 2026 Hormuz energy shock: escalation scenarios and transmission to inflation and central banks."},
    cio_note:null
  },
  {
    id:3, tag:"ALERT", region:"EU", status:"live",
    title:{es:"Cumbre de la OTAN en Turquia — EEUU autoriza produccion de Patriot bajo licencia para Ucrania",en:"NATO Summit in Turkey — US authorizes licensed Patriot missile production for Ukraine"},
    source:"Le Monde", source_url:"https://www.lemonde.fr/international/nato-summit-2026",
    published_at:"2026-07-09", time:"5h", impact:"high", confidence:88,
    summary:{es:"En la cumbre de la OTAN, EEUU reafirmo el compromiso con el articulo 5 y autorizo a Ucrania a fabricar misiles Patriot bajo licencia, reforzando el apoyo militar occidental.",en:"At the NATO summit, the US reaffirmed Article 5 commitment and authorized Ukraine to manufacture Patriot missiles under license, reinforcing Western military backing."},
    situation:{es:"La reafirmacion del articulo 5 reduce el riesgo de fractura intraalianza a corto plazo. El anuncio sobre Patriot refuerza la capacidad defensiva de Kiev y beneficia al sector de defensa europeo.",en:"The Article 5 reaffirmation reduces near-term intra-alliance fracture risk. The Patriot announcement strengthens Kyiv's defensive capacity and benefits the European defense sector."},
    investment_impact:{es:"Positivo para fabricantes de defensa europeos con contratos de licencia. Sesgo alcista para el gasto militar en presupuestos 2027 de miembros de la OTAN.",en:"Positive for European defense manufacturers with licensing contracts. Bullish bias for 2027 defense budgets across NATO members."},
    zrc_signal:{es:"SOBREPONDERAR defensa europea con exposicion a contratos de licencia de sistemas de misiles. Monitorear presupuestos de defensa 2027 como catalizador.",en:"OVERWEIGHT European defense names with missile-system licensing exposure. Monitor 2027 defense budgets as a catalyst."},
    market_impact:[
      { asset:{es:"Defensa europea (equities)",en:"European defense equities"}, direction:"up", magnitude:"high", note:{es:"Contratos de licencia y presupuestos 2027",en:"Licensing contracts and 2027 budget outlook"} },
      { asset:"EUR/USD", direction:"mixed", magnitude:"low", note:{es:"Compromiso de seguridad compensa incertidumbre comercial",en:"Security commitment offsets trade uncertainty"} },
    ],
    develops_into_edition:false, edition_note:null, cio_note:null
  },
  {
    id:4, tag:"WATCH", region:"APAC", status:"developing",
    title:{es:"Washington amplia controles de exportacion de semiconductores avanzados a China",en:"Washington broadens advanced semiconductor export controls on China"},
    source:"Nikkei Asia", source_url:"https://asia.nikkei.com/economy/us-china-chip-controls-2026",
    published_at:"2026-07-08", time:"1d", impact:"medium", confidence:83,
    summary:{es:"EEUU amplio la lista de equipos de litografia y chips de IA sujetos a control de exportacion hacia China, endureciendo la disputa por soberania tecnologica.",en:"The US expanded the list of lithography equipment and AI chips subject to export controls on China, hardening the technology sovereignty dispute."},
    situation:{es:"China ha respondido en el pasado con restricciones a tierras raras. El mercado vigila una posible represalia sobre galio, germanio o grafito, insumos criticos para semiconductores y defensa.",en:"China has previously responded with rare-earth restrictions. Markets are watching for possible retaliation on gallium, germanium or graphite — critical inputs for semiconductors and defense."},
    investment_impact:{es:"Presion sobre fabricantes chinos de chips y sus proveedores de equipos. Beneficia a alternativas de fundicion fuera de China (Taiwan, Corea, EEUU). Riesgo de represalia sobre tierras raras.",en:"Pressure on Chinese chipmakers and their equipment suppliers. Benefits non-China foundry alternatives (Taiwan, Korea, US). Retaliation risk on rare earths."},
    zrc_signal:{es:"MONITOREAR cadena de suministro de tierras raras como indicador adelantado de represalia. Sesgo positivo en foundries fuera de China.",en:"MONITOR the rare-earth supply chain as a leading indicator of retaliation. Positive bias on non-China foundries."},
    market_impact:[
      { asset:{es:"Semiconductores chinos",en:"Chinese semiconductor equities"}, direction:"down", magnitude:"medium", note:{es:"Acceso restringido a equipos de litografia avanzada",en:"Restricted access to advanced lithography equipment"} },
      { asset:{es:"Tierras raras / criticos",en:"Rare earths / critical minerals"}, direction:"up", magnitude:"medium", note:{es:"Riesgo de represalia china sobre exportaciones",en:"Risk of Chinese retaliation on exports"} },
    ],
    develops_into_edition:false, edition_note:null, cio_note:null
  },
  {
    id:5, tag:"WATCH", region:"AFRICA", status:"developing",
    title:{es:"RD Congo y Ruanda avanzan un corredor minero de cobalto respaldado por EEUU",en:"DR Congo and Rwanda advance a US-backed cobalt mining corridor"},
    source:"Al Jazeera", source_url:"https://www.aljazeera.com/economy/drc-rwanda-cobalt-corridor-2026",
    published_at:"2026-07-07", time:"2d", impact:"medium", confidence:74,
    summary:{es:"RD Congo y Ruanda avanzan en un marco de tregua que habilita un corredor minero para cobalto y coltan respaldado por inversion estadounidense, buscando estabilizar el este del pais.",en:"DR Congo and Rwanda are advancing a truce framework enabling a US-backed mining corridor for cobalt and coltan, aiming to stabilize the country's east."},
    situation:{es:"El este de RD Congo concentra cerca del 70% del cobalto mundial, insumo critico para baterias de vehiculos electricos. Este tema apenas recibe cobertura de primera plana pero tiene relevancia geopolitica directa sobre las cadenas de suministro de la transicion energetica.",en:"Eastern DR Congo holds roughly 70% of global cobalt supply, a critical input for EV batteries. This story barely makes front pages but carries direct geopolitical relevance for energy-transition supply chains."},
    investment_impact:{es:"Reduce la prima de riesgo de suministro de cobalto si la tregua se mantiene. Positivo para fabricantes de baterias con contratos de suministro directo. Riesgo: fragilidad historica de acuerdos similares en la region.",en:"Lowers the cobalt supply risk premium if the truce holds. Positive for battery makers with direct offtake contracts. Risk: historical fragility of similar regional deals."},
    zrc_signal:{es:"MONITOREAR como indicador adelantado de precios de cobalto. No es aun una posicion direccional — la ventana de confirmacion es 60-90 dias.",en:"MONITOR as a leading indicator for cobalt prices. Not yet a directional position — the confirmation window is 60-90 days."},
    market_impact:[
      { asset:"Cobalto", direction:"down", magnitude:"low", note:{es:"Menor prima de riesgo de suministro si la tregua se sostiene",en:"Lower supply risk premium if the truce holds"} },
      { asset:{es:"Fabricantes de baterias EV",en:"EV battery makers"}, direction:"up", magnitude:"low", note:{es:"Mayor visibilidad de suministro a medio plazo",en:"Improved medium-term supply visibility"} },
    ],
    develops_into_edition:false, edition_note:null, cio_note:null
  },
  {
    id:6, tag:"WATCH", region:"EURASIA", status:"developing",
    title:{es:"Armenia y Azerbaiyan avanzan la apertura del corredor de Zangezur",en:"Armenia and Azerbaijan advance opening of the Zangezur corridor"},
    source:"Deutsche Welle", source_url:"https://www.dw.com/en/armenia-azerbaijan-zangezur-corridor-2026",
    published_at:"2026-07-06", time:"3d", impact:"medium", confidence:70,
    summary:{es:"Armenia y Azerbaiyan avanzan en la apertura del corredor de Zangezur, una ruta de transito que conectaria Azerbaiyan con su enclave de Najicheván y Turquia, con implicaciones para las rutas energeticas del Caspio.",en:"Armenia and Azerbaijan are advancing the opening of the Zangezur corridor, a transit route that would connect Azerbaijan with its Nakhchivan exclave and Turkey, with implications for Caspian energy routes."},
    situation:{es:"Un corredor operativo reconfiguraria las rutas de transito de gas y petroleo del Caspio hacia Europa, reduciendo la dependencia de rutas rusas e iranies. Es una historia de bajo perfil mediatico pero con relevancia estructural para la diversificacion energetica europea.",en:"An operational corridor would reshape Caspian gas and oil transit routes toward Europe, reducing dependence on Russian and Iranian routes. It is a low-profile story with structural relevance for European energy diversification."},
    investment_impact:{es:"Positivo para infraestructura de transporte energetico turca y azeri. Reduce a medio plazo el poder de negociacion de Rusia e Iran sobre rutas de transito regionales.",en:"Positive for Turkish and Azeri energy transport infrastructure. Medium-term reduction in Russian and Iranian leverage over regional transit routes."},
    zrc_signal:{es:"MONITOREAR como opcionalidad de largo plazo sobre infraestructura energetica turca. Sin posicion direccional hasta acuerdo operativo firmado.",en:"MONITOR as a long-term optionality on Turkish energy infrastructure. No directional position until an operational agreement is signed."},
    market_impact:[
      { asset:{es:"Infraestructura energetica turca",en:"Turkish energy infrastructure"}, direction:"up", magnitude:"low", note:{es:"Nueva ruta de transito Caspio-Europa",en:"New Caspian-to-Europe transit route"} },
      { asset:{es:"Gas natural (rutas alternativas)",en:"Natural gas (alternative routes)"}, direction:"down", magnitude:"low", note:{es:"Diversificacion reduce prima de riesgo de suministro",en:"Diversification lowers supply risk premium"} },
    ],
    develops_into_edition:false, edition_note:null, cio_note:null
  }
];

// ── INTERNATIONAL AGENDA ─────────────────────────────────────
// Calendario de cumbres, reuniones ministeriales, elecciones y vencimientos
// con relevancia de mercado. Fechas de eventos aun no confirmados oficialmente
// se marcan status:"tentative" y se etiquetan como tales en la UI.
const AGENDA = [
  {
    id:"AG-1", date:"2026-08-03", type:{es:"Reunion Ministerial",en:"Ministerial Meeting"}, status:"confirmed",
    title:{es:"Reunion Ministerial OPEP+",en:"OPEC+ Ministerial Meeting"},
    location:{es:"Viena, Austria",en:"Vienna, Austria"},
    relevance:{es:"Decision de cuotas de produccion — impacto directo en Brent/WTI, especialmente sensible dado el shock de Ormuz en curso.",en:"Production quota decision — direct impact on Brent/WTI, especially sensitive given the ongoing Hormuz shock."},
  },
  {
    id:"AG-2", date:"2026-09-15", type:{es:"Asamblea",en:"Assembly"}, status:"confirmed",
    title:{es:"Debate General de la Asamblea General de la ONU",en:"UN General Assembly High-Level General Debate"},
    location:{es:"Nueva York, EEUU",en:"New York, USA"},
    relevance:{es:"Discursos de politica exterior con potencial de anuncios sobre sanciones, alto el fuego o alianzas comerciales.",en:"Foreign policy addresses with potential announcements on sanctions, ceasefires or trade alliances."},
  },
  {
    id:"AG-3", date:"2026-10-04", type:{es:"Eleccion",en:"Election"}, status:"confirmed",
    title:{es:"Elecciones Generales de Brasil (1ª y 2ª vuelta)",en:"Brazil General Election (1st & 2nd round)"},
    location:{es:"Brasil",en:"Brazil"},
    relevance:{es:"Define la trayectoria fiscal y el ciclo de la Selic post-electoral. Alta sensibilidad para BRL y deuda soberana en moneda local.",en:"Determines the post-election fiscal path and Selic cycle. High sensitivity for BRL and local-currency sovereign debt."},
  },
  {
    id:"AG-4", date:"2026-10-12", type:{es:"Asamblea",en:"Assembly"}, status:"tentative",
    title:{es:"Reuniones Anuales FMI-Banco Mundial",en:"IMF-World Bank Annual Meetings"},
    location:{es:"Washington D.C. (sede habitual, fecha por confirmar)",en:"Washington D.C. (customary venue, date TBC)"},
    relevance:{es:"Revision de previsiones de crecimiento global y riesgo soberano en emergentes — punto de referencia para el ciclo actual de fragmentacion comercial.",en:"Review of global growth forecasts and EM sovereign risk — reference point for the current trade-fragmentation cycle."},
  },
  {
    id:"AG-5", date:"2026-11-03", type:{es:"Eleccion",en:"Election"}, status:"confirmed",
    title:{es:"Elecciones de Mitad de Mandato de EEUU",en:"US Midterm Elections"},
    location:{es:"Estados Unidos",en:"United States"},
    relevance:{es:"Define el control del Congreso y la trayectoria fiscal y arancelaria de la segunda mitad del mandato.",en:"Determines control of Congress and the fiscal/tariff trajectory for the remainder of the term."},
  },
  {
    id:"AG-6", date:"2026-09-12", endDate:"2026-09-13", type:{es:"Cumbre",en:"Summit"}, status:"confirmed",
    title:{es:"Cumbre BRICS",en:"BRICS Summit"}, location:{es:"Nueva Delhi, India",en:"New Delhi, India"},
    source:"https://www.pmindia.gov.in/en/news_updates/brics-new-delhi-declaration-building-for-resilience-innovation-cooperation-and-sustainability-september-12-2026/",
    relevance:{es:"Mecanismos de pago alternativos y desdolarizacion — vigilar anuncios sobre moneda comun o liquidacion bilateral.",en:"Alternative payment mechanisms and de-dollarization — watch for common-currency or bilateral-settlement announcements."},
  },
  {
    id:"AG-7", date:"2026-12-14", endDate:"2026-12-15", type:{es:"Cumbre",en:"Summit"}, status:"confirmed",
    title:{es:"Cumbre de Líderes del G20",en:"G20 Leaders’ Summit"}, location:{es:"Miami, EE. UU.",en:"Miami, United States"},
    source:"https://www.publicnow.com/view/16DC9D03B3E9506ACFFE80268DBD08FD59F9D142",
    relevance:{es:"Coordinacion fiscal global y postura arancelaria de EEUU frente al resto del G20.",en:"Global fiscal coordination and US tariff posture toward the rest of the G20."},
  },
  {
    id:"AG-8", date:"2026-11-09", endDate:"2026-11-20", type:{es:"Cumbre climática",en:"Climate Summit"}, status:"confirmed",
    title:{es:"COP31",en:"COP31"}, location:{es:"Antalya, Turquía",en:"Antalya, Türkiye"},
    source:"https://unfccc.int/cop31",
    relevance:{es:"Financiacion climatica y transicion energetica — relevante para materias primas criticas y renovables.",en:"Climate finance and energy transition — relevant for critical minerals and renewables."},
  },
];
// ── LOCKED OVERLAY ───────────────────────────────────────────
function LockedOverlay({ lang, openRegister, openLogin, expired, openPricing }) {
  if (expired) {
    return (
      <div style={{ padding:"24px 20px", textAlign:"center", background:C.surface, borderRadius:6, border:"1px solid rgba(239,68,68,0.3)" }}>
        <p style={{ fontFamily:F.body, fontSize:13, color:C.textSec, marginBottom:16 }}>
          {lang==="es"
            ? "Tu acceso de prueba de cuenta ha terminado. Consulta los planes para seguir con acceso al análisis completo."
            : "Your account trial access has ended. See the plans to continue accessing the full analysis."}
        </p>
        <button onClick={() => openPricing("observatory")} style={{ background:C.gold, border:"none", color:C.onGold, padding:"10px 24px", fontFamily:F.mono, fontSize:11, letterSpacing:"0.08em", cursor:"pointer", borderRadius:4, fontWeight:600 }}>
          {lang==="es" ? "VER PLANES" : "VIEW PLANS"}
        </button>
      </div>
    );
  }
  return (
    <div style={{ padding:"24px 20px", textAlign:"center", background:C.surface, borderRadius:6, border:`1px solid ${C.border}` }}>
      <p style={{ fontFamily:F.body, fontSize:13, color:C.textSec, marginBottom:16 }}>
        {lang==="es"
          ? "El análisis de inversión completo requiere una cuenta. La prueba de cuenta de 7 días es distinta de la prueba de suscripción Founding mensual de 15 días en Stripe."
          : "The full investment analysis requires an account. The 7-day account trial is distinct from the 15-day monthly Founding subscription trial in Stripe."}
      </p>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
        <button type="button" onClick={()=>openPricing("observatory")} style={{ background:C.gold, border:"none", color:C.onGold, padding:"10px 24px", fontFamily:F.mono, fontSize:11, letterSpacing:"0.08em", cursor:"pointer", borderRadius:4, fontWeight:600 }}>{founderOfferCopy(lang).cta}</button>
        <button onClick={openRegister} style={{ background:"transparent", border:`1px solid ${C.border}`, color:C.textSec, padding:"10px 24px", fontFamily:F.mono, fontSize:11, letterSpacing:"0.08em", cursor:"pointer", borderRadius:4, fontWeight:600 }}>
          {lang==="es" ? "CREAR CUENTA · PRUEBA DE 7 DÍAS" : "CREATE ACCOUNT · 7-DAY TRIAL"}
        </button>
        <button onClick={openLogin} style={{ background:"transparent", border:`1px solid ${C.border}`, color:C.textSec, padding:"8px 24px", fontFamily:F.mono, fontSize:11, letterSpacing:"0.08em", cursor:"pointer", borderRadius:4 }}>
          {lang==="es" ? "INICIAR SESION" : "SIGN IN"}
        </button>
      </div>
    </div>
  );
}

// ── MAIN COMPONENT ───────────────────────────────────────────
const currentBriefs=[[
  "espana-2027-red-computo",
  "Energía e infraestructura digital",
  "Energy and digital infrastructure",
  "Aragón: la potencia antes que el suelo",
  "Aragón: secure the power before the land",
  "La capacidad eléctrica disponible distingue un campus viable de un anuncio.",
  "Available grid capacity separates a viable campus from an announcement.",
  "2026-11-30",
  "Boletín Oficial de Aragón",
  "https://www.boa.aragon.es/cgi-bin/EBOA/BRSCGI?BASE=BOLE&CMD=VERDOC&DOCN=007962943&SEC=BUSQUEDA_AVANZADA",
  "Aragón aprobó inicialmente el plan de consolidación regional de AWS. Es un hito de tramitación, no prueba de inversión desembolsada ni de potencia firme.",
  "Aragón granted initial approval to AWS’s regional consolidation plan. It is a planning milestone, not proof of capital spent or firm power capacity.",
  "Pedir acceso y calendario de conexión, permisos de agua y contratos de operación antes de valorar el suelo.",
  "Ask for grid access and connection dates, water permits and operating contracts before valuing land."
],[
  "espana-2027-vivienda",
  "Demografía y vivienda",
  "Demographics and housing",
  "La falta de vivienda no sustituye al análisis local",
  "A housing shortage does not replace local diligence",
  "Suelo, licencias y coste de construcción deciden si la demanda se convierte en proyecto.",
  "Land, permits and construction costs determine whether demand becomes a viable project.",
  "2026-12-13",
  "Banco de España · Informe Anual 2025",
  "https://www.bde.es/f/webbe/SES/Secciones/Publicaciones/PublicacionesAnuales/InformesAnuales/25/InfAnual_2025_En.pdf#page=14",
  "El Banco de España identifica restricciones de oferta y un ritmo de construcción insuficiente frente a la formación de hogares y otros usos.",
  "Banco de España identifies supply constraints and construction that falls short of household formation and other sources of demand.",
  "Contrastar licencias, absorción y alquileres comparables por zona. Para atención a mayores, añadir disponibilidad de personal y modelo de reembolso.",
  "Check permits, take-up and comparable rents locally. For senior care, also assess staffing availability and reimbursement."
],[
  "espana-2027-agua",
  "Agua y seguridad alimentaria",
  "Water and food security",
  "Agua: el ahorro medido vale más que la promesa",
  "Water: measured savings beat promises",
  "Reutilización, detección de fugas y eficiencia industrial pueden responder a una demanda estructural.",
  "Reuse, leak detection and industrial efficiency may meet structural demand.",
  "2026-12-13",
  "Comisión Europea · Resiliencia hídrica",
  "https://commission.europa.eu/topics/environment/water-resilience-strategy_es",
  "La estrategia europea contempla mejorar la eficiencia hídrica un 10 % para 2030. Es una orientación común, no una garantía de adjudicaciones o ayudas a un proyecto.",
  "The EU strategy seeks a 10% improvement in water efficiency by 2030. It is a common direction, not a guarantee of project awards or subsidies.",
  "Pedir ahorros por metro cúbico medidos, consumo energético, duración del contrato y reparto del riesgo de demanda.",
  "Request independently measured savings per cubic metre, energy use, contract duration and demand-risk allocation."
],["golfo-crudo-diesel","Energía y fletes","Energy and freight","El crudo baja; el diésel sigue caro","Crude falls; diesel stays costly","La recuperación de las exportaciones del Golfo no elimina la presión sobre el transporte.","Recovering Gulf exports have not removed pressure on transport costs.","2026-11-13","AIE / IEA","https://www.iea.org/reports/oil-market-report-november-2026","La AIE informó de que el crudo North Sea Dated pasó de 136 USD por barril a principios de octubre a unos 93 al redactar el informe. El diésel europeo seguía un 77 % por encima del nivel anterior a la guerra, y el flete de crudo del Golfo a Asia se mantenía cerca de máximos.","The IEA reported that North Sea Dated crude fell from USD 136 per barrel in early October to around USD 93 at the time of writing. European diesel remained 77% above pre-war levels, and Gulf-to-Asia crude freight was near record highs.","Para una empresa de transporte, una caída del crudo no se traduce necesariamente en el mismo ahorro en combustible. Revisar diésel, recargos y fletes por separado.","A fall in crude does not necessarily translate into equivalent fuel savings for a transport company. Track diesel, surcharges and freight separately."],["mar-negro-maiz","Guerra y agroalimentación","War and agrifood","Mar Negro: el cuello de botella del maíz","Black Sea: the corn export bottleneck","El USDA recorta su previsión de exportación de maíz ucraniano por las restricciones logísticas.","The USDA cuts its Ukrainian corn export forecast as logistics remain constrained.","2026-11-13","USDA · Feed Outlook","https://www.ers.usda.gov/media/30368/fds-26k.pdf?v=58318","El USDA recortó en dos millones de toneladas su previsión de exportaciones ucranianas de maíz, hasta 20 millones. Su informe atribuye el ajuste a las restricciones logísticas y señala que el ferrocarril no compensa por completo la pérdida de capacidad marítima.","The USDA cut its Ukrainian corn export forecast by two million tonnes to 20 million. It cited logistics constraints and noted that rail cannot fully offset lost seaborne capacity.","Para fabricantes de piensos, contrastar ofertas entregadas, plazos y orígenes alternativos. Un recorte de exportaciones no determina por sí solo el precio local.","Feed manufacturers can compare delivered quotes, lead times and alternative origins. A cut in exports does not determine local prices on its own."],["china-materiales-enero","Política comercial y materiales","Trade policy and materials","China aplaza parte de los controles","China extends a pause on some controls","La prórroga hasta enero da margen para revisar proveedores y plazos de entrega.","The extension through January gives buyers time to review suppliers and lead times.","2026-11-09","MOFCOM · Anuncio / Announcement 58","https://www.mofcom.gov.cn/zcfb/zc/art/2026/art_2120417f1e21472bbe3efafdfcbd3f43.html","China prorrogó del 11 de noviembre al 10 de enero de 2027 la suspensión de seis anuncios del paquete de controles de octubre de 2025. La decisión se limita a esos seis anuncios.","China extended the suspension of six announcements from its October 2025 export control package from 11 November through 10 January 2027. The decision is limited to those six notices.","Para compras industriales, revisar qué referencias están afectadas, qué permisos siguen aplicando y cuánto tardaría en homologarse otro proveedor.","Industrial buyers can review affected parts, check which licences still apply and estimate how long it would take to qualify an alternative supplier."]];
const archivePublications=[{"id":"ai-europa-iberoamerica","copy":["Tecnología y política industrial","Technology and industrial policy","España y la IA iberoamericana","Spain and Ibero-American AI","Qué tendría que ocurrir para que la cooperación se traduzca en proyectos.","What it would take to turn cooperation into projects."]},{"id":"ciberriesgo-continuidad","copy":["Ciberriesgo y continuidad","Cyber risk and continuity","Producir sin poder facturar","Producing without being able to invoice","Cómo un fallo tecnológico puede convertirse en un problema de caja.","How a technology failure can turn into a cash flow problem."]},{"id":"materias-primas-criticas","copy":["Materias primas críticas","Critical raw materials","El suministro europeo, a prueba","Testing Europe’s supply resilience","Qué mirar para saber si los proyectos reducen la dependencia europea.","What to watch to see whether projects reduce European dependence."]}];
const featuredSpain = {
  "id": "espana-2027-inversion",
  "copy": [
    "Informe destacado",
    "Flagship outlook",
    "España 2027: invertir en los cuellos de botella",
    "Spain 2027: invest in the bottlenecks",
    "Cinco tesis y doce sectores para identificar quién aporta la infraestructura y los servicios que escasean.",
    "Five theses and twelve sectors to find who provides scarce infrastructure and services."
  ]
};
const shortPublications=currentBriefs.map(([id,...copy])=>({id,copy:copy.slice(0,6)}));
export const OBSERVATORY_PUBLICATIONS=[featuredSpain,...shortPublications,...archivePublications];
const featuredPublications=[featuredSpain,...shortPublications.slice(0,3)];
const olderPublications=[...shortPublications.slice(3),...archivePublications];
export function ObservatoryReader({id,lang,setLang,useAuth}) {
 const {user,openRegister,openPricing}=useAuth();
 return <main lang={lang} style={{maxWidth:760,margin:"0 auto",padding:"24px 20px 64px",fontFamily:F.body,color:C.textSec,fontSize:16,lineHeight:1.7,textSizeAdjust:"100%",WebkitTextSizeAdjust:"100%"}}>
 <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",borderBottom:`1px solid ${C.border}`,paddingBottom:16}}>
 <a href="/#observatory" style={{color:C.gold}}>{lang==="es"?"← Volver al Observatorio":"← Back to Observatory"}</a>
 <button type="button" onClick={()=>setLang(lang==="es"?"en":"es")} lang={lang==="es"?"en":"es"} style={{padding:"8px 12px",minHeight:44,background:C.surface2,color:C.text,border:`1px solid ${C.border}`,borderRadius:8,cursor:"pointer"}}>{lang==="es"?"Read in English":"Leer en español"}</button>
 </header>
 <style>{`main section > h1 {font-size:clamp(27px,5vw,44px);line-height:1.12;} main section > p:first-child {margin-top:28px;} main section li {margin-bottom:8px;}`}</style>
 {id===featuredSpain.id && <SpainOutlook lang={lang} />}
 {currentBriefs.filter(row=>row[0]===id).map(([key,topicEs,topicEn,titleEs,titleEn,teaserEs,teaserEn,date,source,url,factEs,factEn,watchEs,watchEn])=><section key={key}>
 <p style={{color:C.gold,fontFamily:F.mono,fontSize:11}}>{lang==="es"?topicEs:topicEn} · <time dateTime={date}>{date}</time></p>
 <h1 style={{color:C.text}}>{lang==="es"?titleEs:titleEn}</h1>
 <p>{lang==="es"?teaserEs:teaserEn}</p>
 <h2 style={{fontSize:20}}>{lang==="es"?"Qué sabemos":"What we know"}</h2><p>{lang==="es"?factEs:factEn}</p>
 <h2 style={{fontSize:20}}>{lang==="es"?"Qué vigilar · lectura ZRC":"What to watch · ZRC analysis"}</h2><p>{lang==="es"?watchEs:watchEn}</p>
 <p><a href={url} style={{color:C.gold}}>{source} · {date}</a></p>
 </section>)}
 {id==="ai-europa-iberoamerica" && (<section aria-labelledby="ai-europa-iberoamerica-title">
        <p style={{ color: C.gold, fontFamily: F.mono, fontSize: 11 }}>{lang === "es" ? "TESIS ZRC · TECNOLOGÍA Y POLÍTICA INDUSTRIAL" : "ZRC THESIS · TECHNOLOGY AND INDUSTRIAL POLICY"}</p>
        <h1 id="ai-europa-iberoamerica-title" style={{ color: C.text, margin: "8px 0" }}>{lang === "es" ? "Después de Madrid, ¿puede España impulsar proyectos de IA entre Europa e Iberoamérica?" : "After Madrid, can Spain bring Europe and Ibero-America together on AI projects?"}</h1>
        <p><strong>{lang === "es" ? "Qué pasó" : "What happened"}</strong> · {lang === "es" ? "El 3 de noviembre de 2026, los responsables iberoamericanos acordaron impulsar una alianza de IA en torno a datos, modelos adaptados a las lenguas de la región y capacidad de cómputo." : "On 3 November 2026, Ibero-American ministers agreed to advance an AI alliance focused on data, models adapted to the region’s languages, and computing capacity."}</p>
        <p><strong>{lang === "es" ? "Tesis ZRC" : "ZRC thesis"}</strong> · {lang === "es" ? "La Alianza Digital UE–América Latina y el Caribe ofrece un cauce de cooperación. Un piloto multilingüe permitiría comprobar si esa cooperación genera capacidad local para desarrollar y evaluar modelos." : "The EU–Latin America and Caribbean Digital Alliance offers a framework for cooperation. A multilingual pilot would test whether that cooperation builds local capacity to develop and evaluate models."}</p>
        <p><strong>{lang === "es" ? "Qué seguir" : "What to watch"}</strong></p>
        <ul>
          <li>{lang === "es" ? "Financiación: una convocatoria o un presupuesto asociado a un proyecto identificable." : "Funding: a call for proposals or budget tied to an identifiable project."}</li>
          <li>{lang === "es" ? "Responsables: instituciones en ambas regiones y reglas para acceder a los datos y al cómputo." : "Ownership: institutions in both regions and rules for access to data and computing capacity."}</li>
          <li>{lang === "es" ? "Ejecución: un calendario de pruebas y resultados de evaluación por lengua." : "Delivery: a testing schedule and evaluation results broken down by language."}</li>
        </ul>
        <details>
          <summary style={{ cursor: "pointer", color: C.gold }}>{lang === "es" ? "Hitos y fuentes oficiales" : "Milestones and official sources"}</summary>
          <ul>
            <li><time dateTime="2026-11-03">3 Nov 2026</time> · <a style={{ color: C.gold }} href="https://segib.org/es/publicacion/declaracion-de-madrid-sobre-transformacion-digital-e-inteligencia-artificial/">{lang === "es" ? "Declaración ministerial de Madrid · SEGIB" : "Madrid ministerial declaration · SEGIB"}</a></li>
            <li><time dateTime="2026-11-05">4–5 Nov 2026</time> · <a style={{ color: C.gold }} href="https://segib.org/es/publicacion/declaracion-de-la-xxx-cumbre-iberoamericana/">{lang === "es" ? "Declaración de la Cumbre · SEGIB" : "Summit declaration · SEGIB"}</a></li>
          </ul>
          <a style={{ color: C.gold }} href="https://www.eeas.europa.eu/eeas/eu-latin-america-and-caribbean-digital-alliance_en">{lang === "es" ? "Alianza Digital UE–América Latina y el Caribe · SEAE" : "EU–Latin America and Caribbean Digital Alliance · EEAS"}</a>
        </details>
        {!user && (
          <button type="button" onClick={openRegister} style={{ marginTop: 16, padding: "10px 14px", border: `1px solid ${C.gold}`, borderRadius: 6, background: "transparent", color: C.gold, cursor: "pointer" }}>{lang === "es" ? "Crear cuenta en ZRC" : "Create a ZRC account"}</button>
        )}
      </section>)}
{id==="ciberriesgo-continuidad" && (<section aria-labelledby="ciberriesgo-continuidad-title">
        <p style={{ color: C.gold, fontFamily: F.mono, fontSize: 11 }}>{lang === "es" ? "TESIS ZRC · CIBERRIESGO Y CONTINUIDAD" : "ZRC THESIS · CYBER RISK AND CONTINUITY"}</p>
        <h1 id="ciberriesgo-continuidad-title" style={{ color: C.text, margin: "8px 0" }}>{lang === "es" ? "Tu fábrica sigue produciendo. ¿Cuántos días puede pasar sin facturar?" : "Your factory is still producing. How long can it go without invoicing?"}</h1>
        <p>{lang === "es" ? "Una actualización defectuosa de CrowdStrike afectó en julio de 2024 a unos 8,5 millones de dispositivos Windows, según Microsoft. El fallo mostró cómo una dependencia tecnológica compartida puede interrumpir servicios en varios sectores a la vez." : "Microsoft estimated that a faulty CrowdStrike update affected 8.5 million Windows devices in July 2024. The outage showed how a shared technology dependency can disrupt services across sectors at the same time."}</p>
        <p><strong>{lang === "es" ? "Escenario ilustrativo" : "Illustrative scenario"}</strong> · {lang === "es" ? "Una fábrica mantiene la producción, pero durante tres días no puede validar albaranes ni emitir 150.000 € diarios en facturas. Al tercer día hay 450.000 € pendientes de facturar. El efecto sobre caja depende de cuándo se emitan las facturas, de los plazos de cobro y de los pagos que venzan mientras tanto." : "A factory keeps producing but cannot validate delivery notes or issue €150,000 in daily invoices for three days. By day three, €450,000 remains unbilled. The cash impact depends on when invoices are issued, when customers pay and which payments fall due in the meantime."}</p>
        <p><a style={{ color: C.gold }} href="https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/">Microsoft · 20 Jul 2024</a>{" · "}<a style={{ color: C.gold }} href="https://www.enisa.europa.eu/publications/enisa-threat-landscape-2026">ENISA · 22 Sep 2026</a></p>
        {user ? (
          <details>
            <summary style={{ cursor: "pointer", color: C.gold }}>{lang === "es" ? "Lista de comprobación para las primeras 72 horas" : "First 72 hours checklist"}</summary>
            <ul>
              {(lang === "es" ? [
                "Identifica qué procesos dependen del ERP, el correo o el operador logístico.",
                "Designa un responsable y un suplente para activar el procedimiento alternativo.",
                "Ensaya una entrega y valida su albarán con un pedido simulado.",
                "Mide cuántas facturas puedes emitir por la vía alternativa y cómo evitarás duplicados.",
                "Desplaza los cobros previstos y compara el saldo mínimo de caja con los pagos que vencen.",
                "Pide al proveedor evidencia de la última prueba de recuperación y del tiempo observado.",
              ] : [
                "Map the processes that depend on your ERP, email or logistics provider.",
                "Assign a lead and a deputy to activate the fallback process.",
                "Rehearse a delivery and validate the delivery note using a test order.",
                "Measure fallback invoicing capacity and plan how to prevent duplicate invoices.",
                "Shift expected collections and compare the minimum cash balance against upcoming payments.",
                "Ask the provider for evidence and timings from its most recent recovery exercise.",
              ]).map(item => <li key={item}>{item}</li>)}
            </ul>
          </details>
        ) : (
          <button type="button" onClick={() => {
            window.history.replaceState(window.history.state, "", "#ciberriesgo-continuidad");
            openRegister();
          }} style={{ padding: "10px 14px", border: `1px solid ${C.gold}`, borderRadius: 6, background: "transparent", color: C.gold, cursor: "pointer" }}>{lang === "es" ? "Crear cuenta para ver la lista de comprobación" : "Create an account to view the checklist"}</button>
        )}
        <p><a style={{ color: C.gold }} href="mailto:luis@zenithrisecapital.com?subject=ZRC%20-%20Piloto%20de%20continuidad">{lang === "es" ? "Consultar disponibilidad para el piloto" : "Enquire about pilot availability"}</a></p>
      </section>)}
{id==="materias-primas-criticas" && (<section aria-labelledby="critical-materials-title">
        <p style={{ color: C.gold, fontFamily: F.mono, fontSize: 11 }}>{lang === "es" ? "TESIS ZRC · CASO HISTÓRICO" : "ZRC THESIS · HISTORICAL CASE"}</p>
        <h1 id="critical-materials-title" style={{ color: C.text, margin: "8px 0" }}>{lang === "es" ? "Materias primas críticas: ¿puede Europa diversificar su suministro?" : "Critical raw materials: can Europe diversify its supply?"}</h1>
        <p>{lang === "es" ? "La UE incorporó proyectos fuera de su territorio a su estrategia. La designación abre una vía de diversificación, pero la exposición industrial depende de que los proyectos lleguen a producir y suministrar a escala." : "The EU added projects outside its borders to its strategy. Designation opens a route to diversification, but industrial exposure depends on projects reaching commercial production and supplying at scale."}</p>
        <p><strong>{lang === "es" ? "Tesis condicional" : "Conditional thesis"}</strong> · {lang === "es" ? "Si avanzan los permisos, la financiación y los contratos de suministro, los fabricantes europeos podrían depender menos de sus proveedores actuales. Si se retrasan los proyectos o el procesado sigue concentrado, la exposición puede persistir. Sectores a seguir: baterías e imanes permanentes." : "If permits, funding and supply contracts progress, European manufacturers could rely less on their current suppliers. If projects stall or processing stays concentrated, exposure may persist. Sectors to watch: batteries and permanent magnets."}</p>
        <details>
          <summary style={{ cursor: "pointer", color: C.gold }}>{lang === "es" ? "Historial y fuentes oficiales" : "Timeline and official sources"}</summary>
          <ul>
            <li><time dateTime="2025-03-25">25 Mar 2025</time> · {lang === "es" ? "La Comisión aprobó la primera lista de proyectos estratégicos dentro de la UE." : "The Commission approved the first list of strategic projects within the EU."}</li>
            <li><time dateTime="2025-06-04">4 Jun 2025</time> · {lang === "es" ? "La primera lista exterior amplió la estrategia a proyectos fuera de la UE." : "The first external list extended the strategy to projects outside the EU."}</li>
          </ul>
          <a style={{ color: C.gold }} href="https://single-market-economy.ec.europa.eu/sectors/raw-materials/areas-specific-interest/critical-raw-materials/strategic-projects-under-crma/selected-projects_en">{lang === "es" ? "Listas oficiales · Comisión Europea" : "Official lists · European Commission"}</a>
        </details>
        <a href="/#intelligence">{lang === "es" ? "Explorar las herramientas de Intelligence →" : "Explore the Intelligence tools →"}</a>
      </section>)}
 {!user&&<section aria-label={lang==="es"?"Oferta de Intelligence":"Intelligence offer"} style={{margin:"36px 0 0",padding:24,border:`1px solid ${C.goldBorder}`,borderRadius:8,background:C.goldDim}}>
   <h2 style={{fontFamily:F.body,fontSize:21,color:C.text,margin:"0 0 8px"}}>{lang==="es"?"Del análisis a la decisión":"From research to decision"}</h2>
   <p>{lang==="es"?"Prueba los escenarios GeoRisk y prepara tu análisis financiero con Intelligence.":"Try GeoRisk scenarios and prepare your financial analysis with Intelligence."}</p>
   <button type="button" onClick={()=>openPricing("observatory")} style={{minHeight:44,padding:"10px 14px",border:`1px solid ${C.gold}`,borderRadius:6,background:C.gold,color:C.bg,cursor:"pointer",fontWeight:600}}>{founderOfferCopy(lang).cta}</button>
   <p style={{fontSize:12,margin:"10px 0 0"}}>{founderOfferCopy(lang).terms}</p>
 </section>}
 </main>;
}

function PublicationsCarousel({lang}) {
 const [track,setTrack]=useState(null);
 const step=direction=>{const card=track?.firstElementChild;if(card)track.scrollBy({left:direction*(card.getBoundingClientRect().width+14)});};
 const en=lang==="en";
 return <section aria-label={en?"ZRC publications":"Publicaciones ZRC"} style={{marginBottom:28}}>
 <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginBottom:12}}><h3 style={{margin:0,fontSize:19,fontFamily:F.body,fontWeight:600}}>{en?"ZRC publications":"Publicaciones ZRC"}</h3><div style={{display:"flex",gap:6}}>{[-1,1].map(n=><button key={n} type="button" aria-label={en?(n<0?"Previous publication":"Next publication"):(n<0?"Publicación anterior":"Publicación siguiente")} onClick={()=>step(n)} style={{minWidth:44,minHeight:44,border:`1px solid ${C.border}`,borderRadius:8,background:C.surface2,color:C.text,cursor:"pointer"}}>{n<0?"←":"→"}</button>)}</div></header>
 <ul ref={setTrack} style={{display:"flex",gap:14,overflowX:"auto",scrollSnapType:"x mandatory",listStyle:"none",margin:0,padding:"4px 4px 12px"}}>
 {featuredPublications.map(({id,copy})=><li key={id} style={{flex:"0 0 min(85%, 340px)",scrollSnapAlign:"start",display:"flex"}}><a href={`#${id}`} style={{width:"100%",background:"linear-gradient(145deg,#223C5B,#111F32)",border:"1px solid #344F70",borderRadius:14,padding:20,color:"#F4F7FC",textDecoration:"none",display:"flex",flexDirection:"column",gap:10}}>
 <span style={{fontSize:11,color:"#B8D5F4",fontFamily:F.body,letterSpacing:".08em"}}>{copy[en?1:0]}</span><strong style={{fontSize:22,lineHeight:1.2,fontFamily:F.body,fontWeight:600}}>{copy[en?3:2]}</strong><span style={{fontSize:14,lineHeight:1.45,color:"#DFE7F2",marginBottom:5}}>{copy[en?5:4]}</span><span style={{marginTop:"auto",fontSize:13,color:"#C5DFFF"}}>{en?"Read analysis →":"Leer análisis →"}</span></a></li>)}
 </ul>
 <details style={{marginTop:10,color:C.text}}>
   <summary style={{cursor:"pointer",color:C.gold}}>{lang==="es"?"Archivo de publicaciones":"Publication archive"}</summary>
   <ul>{olderPublications.map(({id,copy})=><li key={id}><a href={`#${id}`} style={{color:C.gold}}>{copy[lang==="es"?2:3]}</a></li>)}</ul>
 </details></section>;
}

export default function Observatory({ lang, useAuth, useSubscription, useHeadlines, FadeIn, Sec, SH, GoldDivider, T }) {
  const t = T[lang].obs;
  const { user, openRegister, openLogin, openPricing } = useAuth();
  const { status: subStatus } = useSubscription(user?.email);
  const trialExpired = subStatus === "expired";
  const hasAccess = user && !trialExpired;
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter]     = useState("ALL");
  const [viewMode, setViewMode] = useState("feed");
  const regions = ["ALL","MENA","EU","LATAM","APAC","AFRICA","EURASIA"];

  // Live data from daily pipeline. Static FEED only when API has nothing.
  const { headlines: liveData, generatedAt } = useHeadlines(null);
  const isLive = Array.isArray(liveData) && liveData.length > 0;
  const feed = isLive
    ? liveData
    : FEED.map(f => ({ ...f, _static: true }));

  const filtered = filter === "ALL" ? feed : feed.filter(f => f.region === filter);

  // El pipeline corre a diario. Si lleva más de 48h sin refrescar, algo se ha
  // roto aguas arriba (créditos de API, cron, RSS) y el feed queda congelado
  // mostrando titulares viejos como si fueran de hoy. Se avisa explícitamente.
  const staleDays = (isLive && generatedAt)
    ? Math.floor((Date.now() - new Date(generatedAt)) / 86400000)
    : null;
  const isStale = staleDays !== null && staleDays >= 2;

  // ── FRESHNESS ─────────────────────────────────────────────
  const getFreshness = (d) => {
    if (!d) return { dot:C.textMuted, lbl:"" };
    const days = Math.floor((Date.now() - new Date(d)) / 86400000);
    if (days <= 1) return { dot:C.green, lbl: lang==="es" ? "Hoy" : "Today" };
    if (days <= 3) return { dot:C.amber, lbl: days+"d" };
    return { dot:C.textMuted, lbl: days+"d" };
  };

  // ── STATUS CONFIG ─────────────────────────────────────────
  const sCfg = {
    live:       { c:C.green, l:{es:"EN VIVO",     en:"LIVE"       } },
    developing: { c:C.amber, l:{es:"EN CURSO",    en:"DEVELOPING" } },
    priced_in:  { c:C.textMuted,  l:{es:"DESCONTADO",  en:"PRICED IN"  } },
    resolved:   { c:C.textMuted,  l:{es:"RESUELTO",    en:"RESOLVED"   } },
  };

  // ── TAG COLORS ────────────────────────────────────────────
  const tagColors = {
    CRITICAL:{ bg:"rgba(239,68,68,0.12)", c:C.red },
    ALERT:   { bg:"rgba(245,158,11,0.12)", c:C.amber },
    WATCH:   { bg:"rgba(59,130,246,0.12)", c:C.blue },
    DATA:    { bg:"rgba(212,168,83,0.12)", c:C.gold },
  };

  // ── MARKET IMPACT HELPERS ─────────────────────────────────
  // `asset`/`note` may be a plain string (legacy/live pipeline) or {es,en}.
  const txt = (v) => (v == null ? "" : typeof v === "object" ? (v[lang] ?? v.es ?? v.en ?? "") : v);
  const dirCfg = {
    up:    { arrow:"▲", c:C.green },
    down:  { arrow:"▼", c:C.red },
    mixed: { arrow:"◆", c:C.amber },
  };

  // Directional count for public teaser
  const directionalCount = feed.filter(f => f.zrc_signal).length;
  const glanceImpacts = filtered.flatMap(signal =>
    Array.isArray(signal.market_impact)
      ? signal.market_impact.map(mi => ({ ...mi, signal }))
      : []
  );
  const glanceAssets = new Set(glanceImpacts.map(mi => txt(mi.asset).trim()).filter(Boolean));
  const glanceUp = glanceImpacts.filter(mi => mi.direction === "up").length;
  const glanceDown = glanceImpacts.filter(mi => mi.direction === "down").length;
  const exampleSignal = filtered.find(signal => Array.isArray(signal.market_impact) && signal.market_impact.length);

  return (
    <Sec id="observatory">
      <SH label={t.label} title={t.title} sub={t.sub} extra={
        <div style={{ display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>
          <span style={{ fontFamily:F.mono, fontSize:10, color:C.textMuted }}>
            ({feed.length} {lang==="es" ? "señales" : "signals"})
          </span>
          {!hasAccess && directionalCount > 0 && (
            <span style={{ fontFamily:F.mono, fontSize:9, color:C.gold, letterSpacing:"0.05em" }}>
              {directionalCount} {lang==="es"
                ? "con posición direccional ZRC — regístrate para ver"
                : "carry a ZRC directional position — sign in to view"}
            </span>
          )}
        </div>
      } />

      <PublicationsCarousel lang={lang} />
      <LatamCountryStrategy lang={lang} />
      <a href="#georisk-index" style={{display:"inline-flex",alignItems:"center",minHeight:46,padding:"0 22px",margin:"0 0 26px",borderRadius:6,background:"#7A1426",color:"#fff",fontFamily:"var(--zrc-font-body, 'Outfit', sans-serif)",fontWeight:650,fontSize:13,textDecoration:"none"}}>{lang==="es"?"Explorar el índice de riesgo ZRC":"Explore the ZRC risk index"}</a>

      {/* STALE FEED NOTICE — pipeline diario sin refrescar */}
      {isStale && (
        <FadeIn delay={0.05}>
          <div style={{
            display:"flex", alignItems:"flex-start", gap:10, marginBottom:20,
            padding:"10px 14px", borderRadius:6,
            background:"rgba(245,158,11,0.08)", border:`1px solid rgba(245,158,11,0.25)`
          }}>
            <span style={{ color:C.amber, fontFamily:F.mono, fontSize:11, lineHeight:1.5, flexShrink:0 }}>⚠</span>
            <p style={{ fontFamily:F.body, fontSize:12, color:C.textSec, lineHeight:1.6, margin:0, fontWeight:300 }}>
              {lang==="es"
                ? `Última actualización del feed hace ${staleDays} días. Las señales mostradas no reflejan la actualidad de hoy.`
                : `Feed last updated ${staleDays} days ago. The signals below do not reflect today's developments.`}
            </p>
          </div>
        </FadeIn>
      )}

      {/* OBSERVATORY VIEW TABS */}
      <FadeIn delay={0.08}>
        <div role="tablist" aria-label={lang==="es" ? "Vistas del Observatorio" : "Observatory views"}
          style={{ display:"flex", gap:6, marginBottom:12, borderBottom:`1px solid ${C.border}`, paddingBottom:10 }}>
          {[
            { id:"feed", label:lang==="es" ? "SEÑALES" : "SIGNALS" },
            { id:"glance", label:lang==="es" ? "EN UN VISTAZO" : "AT A GLANCE" },
          ].map(tab => (
            <button key={tab.id} role="tab" aria-selected={viewMode===tab.id}
              onClick={() => setViewMode(tab.id)}
              style={{ fontFamily:F.mono, fontSize:9, letterSpacing:"0.08em", padding:"7px 12px",
                background:viewMode===tab.id ? C.gold : C.surface2,
                color:viewMode===tab.id ? C.onGold : C.textMuted,
                border:`1px solid ${viewMode===tab.id ? C.gold : C.border}`,
                borderRadius:3, cursor:"pointer", transition:"all 0.2s" }}>
              {tab.label}
            </button>
          ))}
        </div>
      </FadeIn>

      {/* REGION FILTER */}
      <FadeIn delay={0.1}>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:24 }}>
          {regions.map(r => (
            <button key={r} onClick={() => setFilter(r)} style={{
              fontFamily:F.mono, fontSize:9, letterSpacing:"0.08em", padding:"4px 10px",
              background: filter===r ? C.gold : C.surface2,
              color: filter===r ? C.onGold : C.textMuted,
              border:`1px solid ${filter===r ? C.gold : C.border}`,
              borderRadius:3, cursor:"pointer", transition:"all 0.2s"
            }}>{r}</button>
          ))}
        </div>
      </FadeIn>

      {viewMode === "glance" ? (
        <FadeIn delay={0.05}>
          <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:6, padding:18, marginBottom:24 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:16, flexWrap:"wrap", marginBottom:16 }}>
              <div>
                <p style={{ fontFamily:F.mono, fontSize:9, letterSpacing:"0.1em", color:C.gold, margin:"0 0 5px", textTransform:"uppercase" }}>
                  {lang==="es" ? "DEL TITULAR A LA EXPOSICIÓN" : "FROM HEADLINE TO EXPOSURE"}
                </p>
                <h3 style={{ fontFamily:F.body, fontSize:22, fontWeight:600, color:C.text, margin:"0 0 4px" }}>
                  {lang==="es" ? "¿Qué puede significar para el mercado?" : "What could this mean for markets?"}
                </h3>
                <p style={{ fontFamily:F.body, fontSize:12, color:C.textSec, margin:0, lineHeight:1.6 }}>
                  {lang==="es" ? "Una lectura rápida de las señales y los activos relacionados." : "A quick read of signals and the related assets."}
                </p>
              </div>
              <span style={{ fontFamily:F.mono, fontSize:9, color:C.textMuted, padding:"5px 8px", background:C.surface2, borderRadius:3 }}>
                {filter==="ALL" ? (lang==="es" ? "TODAS LAS REGIONES" : "ALL REGIONS") : filter}
              </span>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(145px, 1fr))", gap:8, marginBottom:18 }}>
              {[
                { value:filtered.length, label:lang==="es" ? "señales observadas" : "signals tracked" },
                { value:glanceAssets.size, label:lang==="es" ? "activos / variables vinculados" : "linked assets / variables" },
                { value:`▲ ${glanceUp}  ▼ ${glanceDown}`, label:lang==="es" ? "sesgo direccional mapeado" : "mapped directional bias" },
              ].map((metric, i) => (
                <div key={i} style={{ padding:"11px 12px", background:C.surface2, borderRadius:4, border:`1px solid ${C.border}` }}>
                  <div style={{ fontFamily:F.mono, fontSize:18, color:C.text, marginBottom:3 }}>{metric.value}</div>
                  <div style={{ fontFamily:F.body, fontSize:10, color:C.textMuted }}>{metric.label}</div>
                </div>
              ))}
            </div>

            {exampleSignal ? (
              <div style={{ border:`1px solid ${C.border}`, borderRadius:5, overflow:"hidden" }}>
                <div style={{ padding:"12px 14px", background:C.surface2 }}>
                  <div style={{ fontFamily:F.mono, fontSize:8, letterSpacing:"0.08em", color:C.gold, marginBottom:5 }}>
                    {lang==="es" ? "EJEMPLO VISUAL · SEÑAL" : "VISUAL EXAMPLE · SIGNAL"}
                  </div>
                  <div style={{ fontFamily:F.body, fontSize:13, color:C.text, fontWeight:500, lineHeight:1.5 }}>
                    {txt(exampleSignal.title)}
                  </div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(150px, 1fr))", gap:8, padding:12 }}>
                  {exampleSignal.market_impact.slice(0,4).map((mi, i) => {
                    const dc = dirCfg[mi.direction] || dirCfg.mixed;
                    const strength = mi.magnitude ? (lang==="es"
                      ? ({ high:"alta", medium:"media", low:"baja" }[mi.magnitude] || mi.magnitude)
                      : mi.magnitude) : "";
                    return (
                      <div key={i} style={{ padding:"10px 11px", border:`1px solid ${C.border}`, borderRadius:4 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:5 }}>
                          <span style={{ color:dc.c, fontFamily:F.mono, fontSize:13 }}>{dc.arrow}</span>
                          <span style={{ fontFamily:F.mono, fontSize:10, color:C.text, fontWeight:600 }}>{txt(mi.asset)}</span>
                        </div>
                        <div style={{ fontFamily:F.body, fontSize:10, color:C.textSec, lineHeight:1.5 }}>{txt(mi.note)}</div>
                        {strength && <div style={{ fontFamily:F.mono, fontSize:8, color:dc.c, marginTop:6, textTransform:"uppercase" }}>
                          {lang==="es" ? "magnitud indicativa" : "indicative magnitude"} · {strength}
                        </div>}
                      </div>
                    );
                  })}
                </div>
                <div style={{ borderTop:`1px solid ${C.border}`, padding:"10px 14px", fontFamily:F.body, fontSize:10, color:C.textMuted, lineHeight:1.55 }}>
                  {lang==="es"
                    ? "Valor: conectar un acontecimiento con exposiciones que conviene revisar. Las flechas indican dirección potencial, no una previsión de rentabilidad ni un objetivo de precio."
                    : "Value: connect an event to exposures worth reviewing. Arrows show potential direction, not a return forecast or price target."}
                </div>
              </div>
            ) : (
              <div style={{ padding:16, background:C.surface2, borderRadius:4, fontFamily:F.body, fontSize:12, color:C.textMuted }}>
                {lang==="es" ? "No hay impactos de mercado mapeados para esta selección." : "No market impacts are mapped for this selection."}
              </div>
            )}
          </div>
        </FadeIn>
      ) : (
        <>
      {/* SIGNAL CARDS */}
      <div style={{ display:"flex", flexDirection:"column", gap:1 }}>
        {filtered.map((item, i) => {
          const tc   = tagColors[item.tag] || tagColors.DATA;
          const fr   = getFreshness(item.published_at);
          const stat = sCfg[item.status];
          const isOpen = expanded === item.id;

          return (
            <FadeIn key={item.id} delay={i * 0.04}>
              <div style={{
                background:C.surface, border:`1px solid ${isOpen ? C.borderHover : C.border}`,
                borderRadius:6, marginBottom:4, overflow:"hidden",
                transition:"border-color 0.2s"
              }}>
                {/* CARD HEADER */}
                <div onClick={() => setExpanded(isOpen ? null : item.id)}
                  style={{ padding:"14px 18px", cursor:"pointer", display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12 }}>

                  <div style={{ flex:1, minWidth:0 }}>
                    {/* TOP ROW: tag + meta */}
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6, flexWrap:"wrap" }}>
                      <span style={{ fontFamily:F.mono, fontSize:9, letterSpacing:"0.1em", color:tc.c, background:tc.bg, padding:"2px 6px", borderRadius:2, textTransform:"uppercase", flexShrink:0 }}>
                        {item.tag}
                      </span>

                      {/* FRESHNESS DOT */}
                      <span style={{ display:"inline-flex", alignItems:"center", gap:4, fontFamily:F.mono, fontSize:9, color:C.textMuted }}>
                        <span style={{ width:6, height:6, borderRadius:"50%", background:fr.dot, display:"inline-block", flexShrink:0 }} />
                        {fr.lbl}
                      </span>

                      <span style={{ color:C.borderHover }}>·</span>
                      <span style={{ fontFamily:F.mono, fontSize:9, color:C.textMuted }}>{item.region}</span>

                      {item.source && <>
                        <span style={{ color:C.borderHover }}>·</span>
                        <span style={{ fontFamily:F.mono, fontSize:9, color:C.textMuted }}>{item.source}</span>
                      </>}

                      {item.published_at && <>
                        <span style={{ color:C.borderHover }}>·</span>
                        <span style={{ fontFamily:F.mono, fontSize:9, color:C.textMuted }}>{item.published_at}</span>
                      </>}

                      {/* STATUS BADGE */}
                      {stat && (
                        <span style={{ fontFamily:F.mono, fontSize:8, letterSpacing:"0.08em", color:stat.c, fontWeight:700, flexShrink:0 }}>
                          · {stat.l[lang]}
                        </span>
                      )}
                    </div>

                    {/* TITLE */}
                    <h3 style={{ fontFamily:F.body, fontSize:14, fontWeight:500, color:C.text, lineHeight:1.4, margin:"0 0 4px" }}>
                      {item.title[lang]}
                    </h3>

                    {/* MARKET IMPACT PREVIEW — public teaser: asset + direction, no rationale */}
                    {Array.isArray(item.market_impact) && item.market_impact.length > 0 && (
                      <div style={{ display:"flex", gap:6, flexWrap:"wrap", margin:"6px 0 2px" }}>
                        {item.market_impact.slice(0,3).map((mi, j) => {
                          const dc = dirCfg[mi.direction] || dirCfg.mixed;
                          return (
                            <span key={j} style={{ fontFamily:F.mono, fontSize:9, letterSpacing:"0.03em", padding:"2px 7px", borderRadius:3, background:C.surface2, color:C.textSec, display:"inline-flex", alignItems:"center", gap:4 }}>
                              <span style={{ color:dc.c }}>{dc.arrow}</span>{txt(mi.asset)}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* SOURCE LINK — only render for live (non-static) items with valid Tier-1 URL */}
                    {(() => {
                      if (item._static || !item.source_url) return null;
                      const TIER1 = ["bbc.co.uk","bbc.com","dw.com","lemonde.fr","elpais.com","france24.com","aljazeera.com","theguardian.com","nytimes.com","reuters.com","ft.com","bloomberg.com","wsj.com","economist.com"];
                      let host = "";
                      try { host = new URL(item.source_url).hostname; } catch { return null; }
                      const ok = TIER1.some(d => host.endsWith(d));
                      if (!ok) return null;
                      return (
                        <a href={item.source_url} target="_blank" rel="noopener noreferrer"
                          onClick={e => e.stopPropagation()}
                          style={{ fontFamily:F.mono, fontSize:9, color:C.gold, textDecoration:"none", letterSpacing:"0.05em" }}>
                          {lang==="es" ? "Ver artículo →" : "Read article →"}
                        </a>
                      );
                    })()}
                  </div>

                  {/* IMPACT + EXPAND */}
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:6, flexShrink:0 }}>
                    <span style={{ fontFamily:F.mono, fontSize:8, letterSpacing:"0.06em", padding:"2px 6px", borderRadius:2,
                      color: item.impact==="high" ? C.red : item.impact==="medium" ? C.amber : C.textMuted,
                      background: item.impact==="high" ? "rgba(239,68,68,0.1)" : item.impact==="medium" ? "rgba(245,158,11,0.1)" : "transparent"
                    }}>{item.impact?.toUpperCase()}</span>
                    <span style={{ fontFamily:F.mono, fontSize:10, color:C.textMuted }}>{isOpen ? "−" : "+"}</span>
                  </div>
                </div>

                {/* EXPANDED: MEMBER ANALYSIS */}
                {isOpen && (
                  <div style={{ padding:"0 18px 18px", borderTop:`1px solid ${C.border}` }}>
                    {hasAccess ? (
                      <div style={{ paddingTop:16 }}>

                        {/* SITUATION */}
                        <p style={{ fontFamily:F.mono, fontSize:9, fontWeight:700, letterSpacing:"0.1em", color:C.gold, textTransform:"uppercase", margin:"0 0 4px" }}>
                          {lang==="es" ? "Situación" : "Situation"}
                        </p>
                        <p style={{ fontFamily:F.body, fontSize:13, color:C.textSec, lineHeight:1.7, margin:"0 0 14px", fontWeight:300 }}>
                          {(item.situation || item.summary)[lang]}
                        </p>

                        {/* ASSET EXPOSURE */}
                        <p style={{ fontFamily:F.mono, fontSize:9, fontWeight:700, letterSpacing:"0.1em", color:C.gold, textTransform:"uppercase", margin:"0 0 4px" }}>
                          {lang==="es" ? "Exposición de activos" : "Asset exposure"}
                        </p>
                        <p style={{ fontFamily:F.body, fontSize:13, color:C.textSec, lineHeight:1.7, margin:"0 0 14px", fontWeight:300 }}>
                          {item.investment_impact ? item.investment_impact[lang] : ""}
                        </p>

                        {/* ZRC SIGNAL */}
                        {item.zrc_signal && (
                          <div style={{ background:"rgba(212,168,83,0.08)", border:"1px solid rgba(212,168,83,0.22)", borderRadius:6, padding:"12px 16px", marginBottom:14 }}>
                            <p style={{ fontFamily:F.mono, fontSize:9, fontWeight:700, letterSpacing:"0.1em", color:C.gold, margin:"0 0 6px" }}>
                              ZRC SIGNAL
                            </p>
                            <p style={{ fontFamily:F.body, fontSize:13, color:C.text, lineHeight:1.65, margin:0 }}>
                              {item.zrc_signal[lang]}
                            </p>
                          </div>
                        )}

                        {/* MARKET / MACRO IMPACT — structured asset · direction · magnitude */}
                        {Array.isArray(item.market_impact) && item.market_impact.length > 0 ? (
                          <div style={{ marginBottom:14 }}>
                            <p style={{ fontFamily:F.mono, fontSize:9, fontWeight:700, letterSpacing:"0.1em", color:C.gold, textTransform:"uppercase", margin:"0 0 8px" }}>
                              {lang==="es" ? "Impacto en precios / variables macro" : "Price / macro impact"}
                            </p>
                            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                              {item.market_impact.map((mi, j) => {
                                const dc = dirCfg[mi.direction] || dirCfg.mixed;
                                return (
                                  <div key={j} style={{ display:"flex", alignItems:"baseline", gap:8, padding:"6px 10px", background:C.surface2, borderRadius:4 }}>
                                    <span style={{ color:dc.c, fontFamily:F.mono, fontSize:11, flexShrink:0 }}>{dc.arrow}</span>
                                    <span style={{ fontFamily:F.mono, fontSize:10, color:C.text, flexShrink:0, minWidth:110 }}>{txt(mi.asset)}</span>
                                    {mi.magnitude && (
                                      <span style={{ fontFamily:F.mono, fontSize:8, letterSpacing:"0.06em", color:C.textMuted, flexShrink:0, textTransform:"uppercase" }}>{mi.magnitude}</span>
                                    )}
                                    {mi.note && (
                                      <span style={{ fontFamily:F.body, fontSize:12, color:C.textSec, fontWeight:300 }}>{txt(mi.note)}</span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (item.signals||[]).length > 0 && (
                          <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
                            {item.signals.map((s,j) => (
                              <span key={j} style={{ fontFamily:F.mono, fontSize:9, letterSpacing:"0.04em", padding:"3px 8px", background:C.surface2, color:C.textMuted, borderRadius:3 }}>
                                {s}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* MONTHLY EDITION FLAG */}
                        {item.develops_into_edition && item.edition_note && (
                          <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:12, marginBottom:12 }}>
                            <p style={{ fontFamily:F.mono, fontSize:9, fontWeight:700, letterSpacing:"0.1em", color:C.amber, margin:"0 0 4px" }}>
                              {lang==="es" ? "→ EDICIÓN MENSUAL" : "→ MONTHLY EDITION"}
                            </p>
                            <p style={{ fontFamily:F.body, fontSize:12, color:C.textSec, lineHeight:1.6, margin:0, fontStyle:"italic" }}>
                              {item.edition_note[lang]}
                            </p>
                          </div>
                        )}

                        {/* CIO NOTE */}
                        {item.cio_note && item.cio_note[lang] && (
                          <div style={{ padding:"12px 14px", background:"rgba(212,168,83,0.06)", borderLeft:`3px solid ${C.gold}`, borderRadius:"0 4px 4px 0" }}>
                            <p style={{ fontFamily:F.mono, fontSize:9, fontWeight:700, letterSpacing:"0.1em", color:C.gold, margin:"0 0 6px" }}>
                              L. GÓMEZ · CIO
                            </p>
                            <p style={{ fontFamily:F.body, fontSize:13, color:C.text, lineHeight:1.7, margin:0, fontStyle:"italic" }}>
                              {item.cio_note[lang]}
                            </p>
                          </div>
                        )}

                      </div>
                    ) : (
                      <div style={{ paddingTop:16 }}>
                        <LockedOverlay lang={lang} openRegister={openRegister} openLogin={openLogin} expired={trialExpired} openPricing={openPricing} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </FadeIn>
          );
        })}
      </div>

        </>
      )}

      {/* ── INTERNATIONAL AGENDA ──────────────────────────── */}
      <FadeIn delay={0.15}>
        <div style={{ marginTop:40 }}>
          <div style={{ marginBottom:16 }}>
            <p style={{ fontFamily:F.mono, fontSize:10, letterSpacing:"0.1em", color:C.gold, textTransform:"uppercase", margin:"0 0 4px" }}>
              {lang==="es" ? "Agenda Internacional" : "International Agenda"}
            </p>
            <p style={{ fontFamily:F.body, fontSize:12, color:C.textMuted, margin:0 }}>
              {lang==="es"
                ? "Cumbres, reuniones ministeriales, elecciones y vencimientos con relevancia de mercado."
                : "Summits, ministerial meetings, elections and deadlines with market relevance."}
            </p>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {AGENDA
              .filter(ev => (ev.endDate || ev.date) >= new Date().toISOString().slice(0,10))
              .sort((a,b) => new Date(a.date) - new Date(b.date))
              .map((ev, i) => {
                const d = new Date(ev.date);
                const formatter = new Intl.DateTimeFormat(lang==="es" ? "es-ES" : "en-US", { day:"2-digit", month:"short", year:"numeric", timeZone:"UTC" });
                const dateLabel = ev.endDate ? formatter.formatRange(d,new Date(ev.endDate)) : formatter.format(d);
                return (
                  <FadeIn key={ev.id} delay={i*0.03}>
                    <div style={{ display:"flex", gap:16, alignItems:"flex-start", padding:"12px 16px", background:C.surface, border:`1px solid ${C.border}`, borderRadius:6 }}>
                      <div style={{ flexShrink:0, width:84, fontFamily:F.mono, fontSize:11, color:C.textSec }}>{dateLabel}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:3 }}>
                          <span style={{ fontFamily:F.mono, fontSize:8, letterSpacing:"0.08em", color:C.blue, background:"rgba(59,130,246,0.1)", padding:"2px 6px", borderRadius:2, textTransform:"uppercase" }}>
                            {txt(ev.type)}
                          </span>
                          {ev.status==="tentative" && (
                            <span style={{ fontFamily:F.mono, fontSize:8, letterSpacing:"0.06em", color:C.amber }}>
                              {lang==="es" ? "· fecha/sede por confirmar" : "· date/venue TBC"}
                            </span>
                          )}
                        </div>
                        <h4 style={{ fontFamily:F.body, fontSize:13, fontWeight:500, color:C.text, margin:"0 0 3px" }}>{txt(ev.title)}</h4>
                        <p style={{ fontFamily:F.mono, fontSize:9, color:C.textMuted, margin:"0 0 6px" }}>{txt(ev.location)}</p>
                        <p style={{ fontFamily:F.body, fontSize:12, color:C.textSec, lineHeight:1.6, fontWeight:300, margin:0 }}>{txt(ev.relevance)}</p>
                        {ev.source && <a href={ev.source} style={{color:C.gold,fontSize:12}}>{lang==="es"?"Fuente oficial":"Official source"}</a>}
                      </div>
                    </div>
                  </FadeIn>
                );
              })}
          </div>
        </div>
      </FadeIn>

      <GoldDivider />
    </Sec>
  );
}
