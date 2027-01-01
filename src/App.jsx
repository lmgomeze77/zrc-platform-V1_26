import { IcLocaleProvider } from "./pages/innercircle/icLocale";
import { useState, useEffect, useRef, useCallback, createContext, useContext, lazy, Suspense, Component } from "react";
import GeoRiskDashboard from "./pages/intelligence/GeoRiskDashboard";
import { MORNING_RISK_API } from "./components/MorningRiskCompanion";
import Observatory, { ObservatoryReader, OBSERVATORY_PUBLICATIONS } from "./pages/intelligence/Observatory";
import RealEstateVisor from "./pages/labs/RealEstateVisor";
import FinancialIntelligenceSystem from "./pages/labs/FinancialIntelligenceSystem";
import Community from "./pages/community/Community";
import InnerCircleAccess from "./pages/innercircle/InnerCircleAccess";
import ProtectedInnerCircle from "./pages/innercircle/ProtectedInnerCircle";
import PricingPage from "./pages/PricingPage";
import { emitFunnelEvent, founderOfferCopy, landingSource, safeSource, PLANS, FOUNDER_TRIAL_DAYS } from "./lib/conversion.js";
import MacroPulse from "./pages/intelligence/MacroPulse";
import GeoRiskML from "./pages/intelligence/GeoRiskML";
import GeoRiskIndex from "./pages/intelligence/GeoRiskIndex";
class GeoRiskMapErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { console.error("GeoRisk World Map failed to render", error, info); }
  render() {
    if (this.state.failed) return (
      <div role="alert" style={{ background: "#F7F9FC", color: "#15233B", minHeight: "100dvh", padding: "28px 20px", fontFamily: "Arial, sans-serif" }}>
        <h2>{this.props.lang === "en" ? "The map could not load" : "No se ha podido cargar el mapa"}</h2>
        <p>{this.props.lang === "en" ? "The map resource did not finish loading. Reload to request the current version." : "El recurso del mapa no terminó de cargar. Recarga para solicitar la versión actual."}</p>
        <button type="button" onClick={() => window.location.reload()} style={{ padding: "12px 18px", marginRight: 12 }}>{this.props.lang === "en" ? "Reload map" : "Recargar mapa"}</button>
        <button type="button" onClick={this.props.onClose} style={{ padding: "12px 18px" }}>{this.props.lang === "en" ? "Close" : "Cerrar"}</button>
      </div>
    );
    return this.props.children;
  }
}
const loadGeoRiskWorldMap = () => import("./pages/intelligence/GeoRiskWorldMap");
const GeoRiskWorldMap = lazy(loadGeoRiskWorldMap);
import ZenithAssistant from "./components/assistant/ZenithAssistant";
import LockIcon from "./components/LockIcon";
import { C, alpha, getTheme, setTheme } from "./theme/palette";

// ══════════════════════════════════════════════════════════════════════════
// ZENITH RISE CAPITAL — PLATFORM v3.4
// Live ticker · Clickable hero nav · GeoRisk Dashboard + GeoRiskML
// Hero Background: Dark Overlay v1 — mapa, radar, montañas, nodos
// + Financial Intelligence System (FIS) · + GeoRisk Predictive ML
// ══════════════════════════════════════════════════════════════════════════


const F = {
  display: "var(--zrc-font-display)", figures: "var(--zrc-font-figures)",
  body: "'Outfit', 'Helvetica Neue', sans-serif",
  mono: "'IBM Plex Mono', 'Fira Code', monospace",
};

// API base — always hits the Cloudflare Worker regardless of frontend host
const API_BASE = "https://zenith-risecapital.lmgomeze77.workers.dev";

const getRegistrationLeadSource = () => {
  if (typeof window === "undefined") return "website-registration";
  const params = new URLSearchParams(window.location.search);
  const campaign = params.get("utm_campaign");
  const segment = params.get("utm_content");
  if (!campaign) return "website-registration";
  return ["observatory", campaign, segment]
    .filter(Boolean)
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
};

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

const AuthProvider = ({ children, lang }) => {
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authCallback, setAuthCallback] = useState(null);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const emittedVisit = useRef(false);
  const [pricingSource, setPricingSource] = useState(() => typeof window === "undefined" ? "direct" : landingSource(window.location.search, window.location.hash));
  const [showPricing, setShowPricing] = useState(() => {
    if (typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    return params.get("offer") === "founder" || window.location.hash === "#founder";
  });

  useEffect(() => {
    if (emittedVisit.current) return;
    emittedVisit.current = true;
    const source = landingSource(window.location.search, window.location.hash);
    emitFunnelEvent("visit", source);
    if (new URLSearchParams(window.location.search).get("offer") === "founder" || window.location.hash === "#founder") {
      emitFunnelEvent("offer_open", source);
    }
  }, []);

  const openPricing = (entry = "direct") => {
    const source = safeSource(entry);
    setPricingSource(source);
    emitFunnelEvent("offer_open", source);
    setShowPricing(true);
  };

  useEffect(() => {
    if (!registrationComplete) return;
    const observatory = document.getElementById("observatory");
    const linkedSection = document.getElementById(window.location.hash.slice(1));
    const target = observatory?.contains(linkedSection) ? linkedSection : observatory;
    target?.scrollIntoView({ block: "start" });
    setRegistrationComplete(false);
  }, [registrationComplete]);

  const closeAuth = () => {
    setShowAuth(false);
    setAuthCallback(null);
  };

  const login = (userData, registered) => {
    setUser(userData);
    closeAuth();
    if (authCallback) authCallback();
    else if (registered) setRegistrationComplete(true);
  };

  const logout = () => setUser(null);

  const requireAuth = (callback) => {
    if (user) {
      callback();
    } else {
      setAuthCallback(() => callback);
      setAuthMode("register");
      setShowAuth(true);
    }
  };

  const openLogin = () => {
    setAuthCallback(null);
    setAuthMode("login");
    setShowAuth(true);
  };

  const openRegister = () => {
    setAuthCallback(null);
    setAuthMode("register");
    setShowAuth(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        requireAuth,
        openLogin,
        openRegister,
        showAuth,
        closeAuth,
        authMode,
        setAuthMode,
        openPricing,
      }}
    >
      {children}
      {showAuth && <AuthModal lang={lang} />}
      {showPricing && <PricingPage onClose={() => setShowPricing(false)} lang={lang} onRegister={openRegister} onLogin={openLogin} user={user} source={pricingSource} />}
    </AuthContext.Provider>
  );
};

const LEGAL_TEXT = {
  es: {
    privacy: {
      title: "Política de Privacidad",
      updated: "Última actualización: julio 2026",
      sections: [
        { h: "1. Responsable del tratamiento", p: ["Calesius Global SL (\"ZRC\", \"nosotros\"), CIF B56399207, con domicilio en Madrid, España, es responsable del tratamiento de los datos personales que nos facilitas a través de zenithrisecapital.com. Puedes contactarnos en luis@zenithrisecapital.com para cualquier cuestión relativa a privacidad."] },
        { h: "2. Datos que recopilamos", p: ["Recopilamos los datos que nos facilitas voluntariamente al registrarte, solicitar información, aplicar a The Inner Circle o contactar con Advisory/Brokerage: nombre, email, teléfono, empresa, cargo y mensaje. También recopilamos datos técnicos de navegación (dirección IP, tipo de dispositivo, páginas visitadas) a través de cookies y herramientas analíticas."] },
        { h: "3. Finalidad del tratamiento", p: ["Utilizamos tus datos para gestionar el acceso a la plataforma, responder a solicitudes de información, prestar los servicios de Observatorio, Intelligence, Brokerage, Advisory y Academia, gestionar la membresía de The Inner Circle, y enviar comunicaciones relacionadas cuando lo hayas autorizado."] },
        { h: "4. Base legal", p: ["El tratamiento se basa en la ejecución de una relación contractual o precontractual, en el consentimiento del usuario y, en su caso, en el interés legítimo de ZRC para el correcto funcionamiento y seguridad de la plataforma."] },
        { h: "5. Conservación de datos", p: ["Conservamos los datos personales durante el tiempo necesario para cumplir la finalidad para la que se recabaron y, posteriormente, durante los plazos de prescripción legal aplicables."] },
        { h: "6. Destinatarios y transferencias", p: ["No cedemos tus datos a terceros salvo obligación legal o proveedores tecnológicos necesarios para operar la plataforma (hosting, email, procesamiento de pagos), que actúan como encargados del tratamiento bajo contrato. Algunos proveedores pueden ubicarse fuera del Espacio Económico Europeo, en cuyo caso se aplican garantías adecuadas conforme al RGPD (cláusulas contractuales tipo)."] },
        { h: "7. Tus derechos", p: ["Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad de los datos escribiendo a luis@zenithrisecapital.com. Asimismo, tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (aepd.es)."] },
        { h: "8. Cookies", p: ["Utilizamos cookies propias y de terceros para el funcionamiento esencial de la plataforma y, con tu consentimiento, para análisis de uso. Puedes gestionar tus preferencias desde la configuración de tu navegador."] },
        { h: "9. Seguridad", p: ["Aplicamos medidas técnicas y organizativas razonables para proteger tus datos frente a accesos no autorizados, pérdida o alteración."] },
      ],
    },
    legal: {
      title: "Aviso Legal",
      updated: "Última actualización: julio 2026",
      sections: [
        { h: "1. Datos identificativos", p: ["El presente sitio web zenithrisecapital.com (\"ZRC\", \"Zenith Rise Capital\") es titularidad de Calesius Global SL, con CIF B56399207 y domicilio social en Madrid, España. Presencia adicional en Luxemburgo. Contacto: luis@zenithrisecapital.com."] },
        { h: "2. Objeto", p: ["ZRC opera una plataforma de inteligencia geopolítica, análisis de inversión, brokerage de oportunidades off-market, advisory estratégico y formación (Zenith Academia). El acceso y uso de este sitio atribuye la condición de usuario e implica la aceptación de las condiciones aquí recogidas."] },
        { h: "3. Naturaleza de los contenidos — no es asesoramiento de inversión", p: ["Los contenidos, señales, análisis y datos publicados en ZRC tienen carácter informativo y educativo. No constituyen recomendación personalizada de inversión, asesoramiento financiero, legal o fiscal, ni una oferta o invitación a comprar o vender ningún instrumento financiero. Toda decisión de inversión es responsabilidad exclusiva del usuario, que debe contar con asesoramiento profesional independiente cuando sea necesario."] },
        { h: "4. Propiedad intelectual", p: ["Todos los contenidos del sitio (textos, marcas, logotipos, diseño, bases de datos, software) son propiedad de Calesius Global SL o de terceros licenciantes, y están protegidos por la normativa de propiedad intelectual e industrial. Queda prohibida su reproducción o distribución sin autorización expresa."] },
        { h: "5. Exclusión de responsabilidad", p: ["ZRC no garantiza la exactitud, exhaustividad o actualidad permanente de la información publicada, ni se hace responsable de las decisiones adoptadas con base en ella. El acceso a determinadas secciones (Observatorio, Intelligence, Inner Circle) puede estar restringido a usuarios registrados o autorizados."] },
        { h: "6. Enlaces a terceros", p: ["El sitio puede incluir enlaces a fuentes o webs de terceros (medios, datos de mercado). ZRC no controla ni se responsabiliza del contenido de dichos sitios externos."] },
        { h: "7. Legislación aplicable y jurisdicción", p: ["Las presentes condiciones se rigen por la legislación española. Para cualquier controversia, las partes se someten a los Juzgados y Tribunales de Madrid, salvo que la normativa de consumidores establezca un fuero distinto de carácter imperativo."] },
        { h: "8. Modificaciones", p: ["Calesius Global SL se reserva el derecho a modificar el presente aviso legal para adaptarlo a novedades legislativas o cambios en el servicio."] },
      ],
    },
  },
  en: {
    privacy: {
      title: "Privacy Policy",
      updated: "Last updated: July 2026",
      sections: [
        { h: "1. Data controller", p: ["Calesius Global SL (\"ZRC\", \"we\"), tax ID B56399207, registered in Madrid, Spain, is the controller of the personal data you provide through zenithrisecapital.com. You can contact us at luis@zenithrisecapital.com for any privacy-related matter."] },
        { h: "2. Data we collect", p: ["We collect data you voluntarily provide when registering, requesting information, applying to The Inner Circle, or contacting Advisory/Brokerage: name, email, phone, company, role and message. We also collect technical browsing data (IP address, device type, pages visited) through cookies and analytics tools."] },
        { h: "3. Purpose of processing", p: ["We use your data to manage platform access, respond to information requests, deliver the Observatory, Intelligence, Brokerage, Advisory and Academia services, manage The Inner Circle membership, and send related communications when authorized."] },
        { h: "4. Legal basis", p: ["Processing is based on the performance of a contract or pre-contractual relationship, user consent, and, where applicable, ZRC's legitimate interest in the proper functioning and security of the platform."] },
        { h: "5. Data retention", p: ["We retain personal data for as long as necessary to fulfil the purpose for which it was collected, and afterwards for the applicable legal limitation periods."] },
        { h: "6. Recipients and international transfers", p: ["We do not share your data with third parties except where legally required or with technology providers necessary to operate the platform (hosting, email, payment processing), acting as data processors under contract. Some providers may be located outside the European Economic Area, in which case appropriate GDPR safeguards apply (standard contractual clauses)."] },
        { h: "7. Your rights", p: ["You may exercise your rights of access, rectification, erasure, objection, restriction of processing and data portability by writing to luis@zenithrisecapital.com. You also have the right to lodge a complaint with the Spanish Data Protection Agency (aepd.es)."] },
        { h: "8. Cookies", p: ["We use first- and third-party cookies for the essential operation of the platform and, with your consent, for usage analytics. You can manage your preferences in your browser settings."] },
        { h: "9. Security", p: ["We apply reasonable technical and organizational measures to protect your data against unauthorized access, loss or alteration."] },
      ],
    },
    legal: {
      title: "Legal Notice",
      updated: "Last updated: July 2026",
      sections: [
        { h: "1. Identification", p: ["This website zenithrisecapital.com (\"ZRC\", \"Zenith Rise Capital\") is owned by Calesius Global SL, tax ID B56399207, registered office in Madrid, Spain, with additional presence in Luxembourg. Contact: luis@zenithrisecapital.com."] },
        { h: "2. Purpose", p: ["ZRC operates a platform for geopolitical intelligence, investment analysis, off-market brokerage opportunities, strategic advisory, and education (Zenith Academia). Access to and use of this site grants the status of user and implies acceptance of the terms set out here."] },
        { h: "3. Nature of content — not investment advice", p: ["Content, signals, analysis and data published on ZRC are for informational and educational purposes only. They do not constitute personalized investment advice, financial, legal or tax advice, nor an offer or solicitation to buy or sell any financial instrument. Any investment decision is the sole responsibility of the user, who should seek independent professional advice where necessary."] },
        { h: "4. Intellectual property", p: ["All content on the site (text, trademarks, logos, design, databases, software) is owned by Calesius Global SL or third-party licensors and is protected by intellectual and industrial property law. Reproduction or distribution without express authorization is prohibited."] },
        { h: "5. Disclaimer", p: ["ZRC does not guarantee the accuracy, completeness or ongoing timeliness of the information published, nor is it liable for decisions made based on it. Access to certain sections (Observatory, Intelligence, Inner Circle) may be restricted to registered or authorized users."] },
        { h: "6. Third-party links", p: ["The site may include links to third-party sources or websites (media, market data). ZRC does not control and is not responsible for the content of such external sites."] },
        { h: "7. Governing law and jurisdiction", p: ["These terms are governed by Spanish law. Any dispute shall be submitted to the Courts of Madrid, unless mandatory consumer-protection rules establish a different venue."] },
        { h: "8. Changes", p: ["Calesius Global SL reserves the right to amend this legal notice to reflect legislative developments or changes to the service."] },
      ],
    },
  },
};

const T = {
  es: {
    nav: ["Observatorio", "Toolkit", "GeoRisk Index", "World Map", "Oportunidades", "Asesoramiento", "Academia", "Inner Circle", "Morning Intelligence"],
    hero: {
      tag: "ZRC INTELLIGENCE",
      h1: "Inteligencia macroeconómica y geopolítica para decidir dónde invertir y cómo crecer.",
      sub: "Sigue los cambios que afectan a tu negocio y mide su impacto en costes, caja y valoración.",
      cta1: "Explorar el Observatorio",
      cta2: "Ver las herramientas",
      label: "Inteligencia ZRC",
      observatory: { eyebrow: "01 · ACCESO ABIERTO", title: "Observatorio Macro-Geopolítico", text: "Indicadores, mapas y fichas país con fuentes y metodología.", cta: "Abrir el Observatorio" },
      morning: { eyebrow: "02 · BRIEFING DIARIO", title: "Morning Intelligence", text: "Qué ha cambiado, por qué importa y qué conviene vigilar.", cta: "Ver el briefing" },
      toolkit: { eyebrow: "03 · APLICACIONES", title: "Intelligence Toolkit", text: "Compara países, simula escenarios y mide el impacto financiero.", question: "¿Qué pasa si el tránsito se alarga 15 días?", example: "Caso ilustrativo: a 8.000 € al día, son 120.000 € adicionales inmovilizados en circulante." },
      advisory: { eyebrow: "TRABAJO A MEDIDA", title: "Corporate Advisory", text: "M&A, captación de capital y expansión internacional.", cta: "Ver asesoramiento" },
    },
    obs: {
      label: "01 — OBSERVATORIO GEOPOLÍTICO",
      title: "Observatorio de economía y geopolítica",
      sub: "Noticias y análisis fechados, con contexto sobre su posible impacto en empresas y mercados.",
      full: "ANÁLISIS COMPLETO →",
      share: "COMPARTIR",
      locked: "Registrate para acceder al análisis completo",
    },
    intel: {
      label: "02 — INVESTOR INTELLIGENCE",
      title: "Herramientas para analizar riesgos y caja",
      sub: "Prueba escenarios, prepara tu previsión de tesorería o consulta un activo inmobiliario.",
      mlBadge: "MACHINE LEARNING · MODELOS PROPIETARIOS",
      mlText: "Nuestros protocolos de screening y forecasting están potenciados por modelos de machine learning propietarios en desarrollo continuo.",
      locked: "Acceso exclusivo para miembros registrados",
      soonLabel: "PRÓXIMAMENTE",
      soonSub: "En desarrollo activo. Disponibles próximamente.",
    },
    brok: {
      label: "04 — BROKERAGE",
      title: "Singular Opportunities",
      sub: "Oportunidades off-market curadas. Due diligence de grado institucional.",
      req: "SOLICITAR TEASER →",
    },
    adv: {
      label: "05 — ADVISORY",
      title: "Asesoramiento para empresas",
      sub: "Te ayudamos a valorar opciones, preparar la documentación y negociar.",
    },
    acad: {
      label: "06 — ZENITH ACADEMIA",
      title: "Formación práctica en finanzas y riesgo",
      sub: "Lecciones cortas con casos que puedes aplicar en tu empresa.",
    },
    comm: {
      label: "07 — THE INNER CIRCLE",
      title: "Comunidad de Inteligencia",
      sub: "Red privada de inversores, operadores y estrategas.",
      applyTitle: "Solicitar Membresía",
      applyText: "The Inner Circle es solo por invitación. Envía tu perfil profesional y tesis de inversión.",
      applyCta: "SOLICITAR ACCESO →",
    },
    auth: {
      login: "Iniciar Sesión",
      register: "Crear Cuenta",
      name: "Nombre completo",
      email: "Email",
      pass: "Contraseña",
      company: "Empresa / Institución",
      role: "Cargo",
      interest: "Área de interés principal",
      submit: "Acceder",
      registerBtn: "Registrarse",
      noAccount: "¿No tienes cuenta?",
      hasAccount: "¿Ya tienes cuenta?",
      create: "Crear cuenta",
      loginLink: "Iniciar sesión",
    },
    form: {
      title: "Solicitar Información",
      name: "Nombre",
      email: "Email",
      phone: "Teléfono",
      company: "Empresa",
      message: "Mensaje",
      send: "ENVIAR SOLICITUD →",
      sent: "Solicitud enviada correctamente",
      teaserTitle: "Solicitar Investment Teaser",
      enrollTitle: "Avisadme cuando abra",
      contactTitle: "Contactar Advisory",
      applyTitle: "Solicitar Membresía — Inner Circle",
    },
    footer: {
      legal: "© 2026 Calesius Global SL · CIF B56399207 · Todos los derechos reservados",
      loc: "MADRID · LUXEMBURGO · GLOBAL",
      privacyLink: "Política de Privacidad",
      legalLink: "Aviso Legal",
    },
    live: "EN VIVO",
  },
  en: {
    nav: ["Observatory", "Toolkit", "GeoRisk Index", "World Map", "Opportunities", "Advisory", "Academia", "Inner Circle", "Morning Intelligence"],
    hero: {
      tag: "ZRC INTELLIGENCE",
      h1: "Macroeconomic and geopolitical intelligence for investment and growth decisions.",
      sub: "Track the changes that affect your business and measure their impact on costs, cash flow and valuation.",
      cta1: "Explore the Observatory",
      cta2: "Explore the Toolkit",
      label: "ZRC Intelligence",
      observatory: { eyebrow: "01 · OPEN ACCESS", title: "Macro & Geopolitical Observatory", text: "Indicators, maps and country profiles with sources and methodology.", cta: "Open the Observatory" },
      morning: { eyebrow: "02 · DAILY BRIEFING", title: "Morning Intelligence", text: "What changed, why it matters and what to watch next.", cta: "Read the briefing" },
      toolkit: { eyebrow: "03 · APPLICATIONS", title: "Intelligence Toolkit", text: "Compare countries, test scenarios and quantify the financial impact.", question: "What if transit takes 15 days longer?", example: "Illustrative case: at €8,000 a day, an additional €120,000 is tied up in working capital." },
      advisory: { eyebrow: "TAILORED ADVICE", title: "Corporate Advisory", text: "M&A, fundraising and international expansion.", cta: "Explore advisory services" },
    },
    obs: {
      label: "01 — GEOPOLITICAL OBSERVATORY",
      title: "Economics and geopolitics observatory",
      sub: "Dated news and analysis on what global developments could mean for businesses and markets.",
      full: "FULL ANALYSIS →",
      share: "SHARE",
      locked: "Register to access full analysis",
    },
    intel: {
      label: "02 — INVESTOR INTELLIGENCE",
      title: "Tools for risk and cash flow analysis",
      sub: "Test scenarios, forecast cash flow or research a property.",
      mlBadge: "MACHINE LEARNING · PROPRIETARY MODELS",
      mlText: "Our screening and forecasting protocols are powered by proprietary machine learning models under continuous development.",
      locked: "Exclusive access for registered members",
      soonLabel: "COMING SOON",
      soonSub: "In active development. Available soon.",
    },
    brok: {
      label: "04 — BROKERAGE",
      title: "Singular Opportunities",
      sub: "Curated off-market opportunities. Institutional-grade due diligence.",
      req: "REQUEST TEASER →",
    },
    adv: {
      label: "05 — ADVISORY",
      title: "Corporate advisory",
      sub: "We help you assess options, prepare information and negotiate.",
    },
    acad: {
      label: "06 — ZENITH ACADEMIA",
      title: "Practical training in finance and risk",
      sub: "Short lessons with cases you can apply in your business.",
    },
    comm: {
      label: "07 — THE INNER CIRCLE",
      title: "Intelligence Community",
      sub: "Private network of investors, operators, and strategists.",
      applyTitle: "Apply for Membership",
      applyText: "The Inner Circle is invitation-only. Submit your professional background and investment thesis.",
      applyCta: "APPLY NOW →",
    },
    auth: {
      login: "Sign In",
      register: "Create Account",
      name: "Full name",
      email: "Email",
      pass: "Password",
      company: "Company / Institution",
      role: "Position",
      interest: "Primary area of interest",
      submit: "Sign In",
      registerBtn: "Register",
      noAccount: "Don't have an account?",
      hasAccount: "Already have an account?",
      create: "Create account",
      loginLink: "Sign in",
    },
    form: {
      title: "Request Information",
      name: "Name",
      email: "Email",
      phone: "Phone",
      company: "Company",
      message: "Message",
      send: "SEND REQUEST →",
      sent: "Request sent successfully",
      teaserTitle: "Request Investment Teaser",
      enrollTitle: "Notify me when it opens",
      contactTitle: "Contact Advisory",
      applyTitle: "Apply for Membership — Inner Circle",
    },
    footer: {
      legal: "© 2026 Calesius Global SL · CIF B56399207 · All rights reserved",
      loc: "MADRID · LUXEMBOURG · GLOBAL",
      privacyLink: "Privacy Policy",
      legalLink: "Legal Notice",
    },
    live: "LIVE",
  },
};

const TICKER_DISPLAY = {
  "EUR/USD": "EUR/USD",
  "IBEX 35": "IBEX 35",
  "BRENT crude": "BRENT",
  "WTI crude": "WTI",
  "GOLD (XAU/USD)": "GOLD",
  "BTC/USD": "BTC",
  VIX: "VIX",
  "US 10Y yield": "US 10Y",
  "S&P 500": "S&P 500",
  "DAX 40": "DAX",
  "EUR/GBP": "EUR/GBP",
  "DXY dollar index": "DXY",
  "Natural Gas": "NATGAS",
  Copper: "COPPER",
  "USD/CNY": "USD/CNY",
};

const TICKER_SHOW = [
  "EUR/USD", "IBEX 35", "S&P 500", "BRENT crude", "GOLD (XAU/USD)",
  "BTC/USD", "VIX", "US 10Y yield", "DAX 40", "EUR/GBP",
  "DXY dollar index", "Natural Gas", "Copper", "USD/CNY",
];

const DOLLAR_SYMBOLS = [
  "BRENT crude", "WTI crude", "GOLD (XAU/USD)", "BTC/USD", "Copper", "Natural Gas",
];

const useTickerData = () => {
  const [data, setData] = useState([]);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        const res = await fetch("/data/headlines.json?v=" + Date.now());
        if (!res.ok) throw new Error("fetch failed");
        const json = await res.json();

        if (json.market_ticker && Array.isArray(json.market_ticker) && mounted) {
          const mapped = [];
          for (let i = 0; i < TICKER_SHOW.length; i++) {
            const symbol = TICKER_SHOW[i];
            const item = json.market_ticker.find((t) => t.symbol === symbol);
            if (item) {
              let displayVal = item.value;
              if (DOLLAR_SYMBOLS.indexOf(symbol) >= 0) {
                const num = parseFloat(String(item.value).replace(/[,$]/g, ""));
                if (!isNaN(num)) {
                  displayVal = "$" + num.toLocaleString("en-US", {
                    minimumFractionDigits: num >= 1000 ? 0 : 2,
                    maximumFractionDigits: num >= 1000 ? 0 : 2,
                  });
                }
              } else if (symbol === "US 10Y yield") {
                displayVal = String(item.value).indexOf("%") >= 0 ? item.value : item.value + "%";
              }
              mapped.push({
                s: TICKER_DISPLAY[symbol] || symbol,
                v: displayVal,
                c: item.change || "—",
                up: item.up !== false,
                live: true,
              });
            }
          }
          setData(mapped);
          setLastUpdate(json.market_updated_at ? new Date(json.market_updated_at) : new Date());
        }
      } catch (err) {
        console.warn("Ticker fetch failed:", err.message);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 300000);
    return () => { mounted = false; clearInterval(interval); };
  }, []);

  return { data, lastUpdate };
};

// Devuelve { headlines, generatedAt }. `generatedAt` permite al Observatorio
// avisar cuando el pipeline diario lleva días sin refrescar — sin él, un feed
// congelado se ve exactamente igual que uno fresco.
const useHeadlines = (fallback) => {
  const [data, setData] = useState({ headlines: fallback, generatedAt: null });

  useEffect(() => {
    let mounted = true;
    fetch("/data/headlines.json?v=" + Date.now())
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (mounted && json && Array.isArray(json.headlines) && json.headlines.length > 0) {
          setData({ headlines: json.headlines, generatedAt: json.generated_at || null });
        }
      })
      .catch((err) => console.warn("Headlines fetch failed:", err.message));
    return () => { mounted = false; };
  }, []);

  return data;
};

const useSubscription = (email) => {
  const [tier, setTier] = useState("free");
  const [status, setStatus] = useState("none");
  const [trialEnd, setTrialEnd] = useState(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!email) { setTier("free"); setStatus("none"); setTrialEnd(null); setLoading(false); return; }
    setLoading(true);
    const normalised = email.trim().toLowerCase();
    fetch(`${API_BASE}/api/subscription?email=${encodeURIComponent(normalised)}`)
      .then((r) => (r.ok ? r.json() : { tier: "free", status: "none", trialEnd: null }))
      .then((d) => {
        setTier(d.tier || "free");
        setStatus(d.status || "none");
        setTrialEnd(d.trialEnd || null);
        setLoading(false);
      })
      .catch(() => { setTier("free"); setStatus("none"); setTrialEnd(null); setLoading(false); });
  }, [email]);
  return { tier, status, trialEnd, loading };
};

const FEED = [
  {
    id: 1, tag: "CRITICAL", region: "EU",
    title: { es: "BCE mantiene tipos — Lagarde abre puerta a recorte en junio ante desinflacion en servicios", en: "ECB holds rates — Lagarde signals June cut as services disinflation accelerates" },
    source: "Financial Times", source_url: "https://www.ft.com/content/ecb-rates-june-2026",
    published_at: "2026-05-06", time: "4h", impact: "high", confidence: 88,
    summary: {
      es: "El BCE mantuvo los tipos de interes en el 3.15% pero el tono de Lagarde fue claramente acomodaticio. La inflacion en servicios bajo al 3.4%, el nivel mas bajo desde 2022, abriendo la puerta a un recorte de 25pb en junio.",
      en: "The ECB held rates at 3.15% but Lagarde's tone was unambiguously dovish. Services inflation fell to 3.4%, its lowest since 2022, opening the door to a 25bp cut in June."
    },
    situation: {
      es: "El ciclo de desinflacion europeo lleva seis meses superando las expectativas del mercado. El diferencial con la Fed se amplia — la Fed no recortara antes de septiembre. Esto presiona al EUR/USD hacia la banda baja del 1.06-1.10 que ha dominado el ano. Los bonos soberanos europeos ya descuentan dos recortes en 2026.",
      en: "The European disinflation cycle has beaten market expectations for six consecutive months. The differential with the Fed is widening — the Fed will not cut before September. This pressures EUR/USD toward the low end of the 1.06-1.10 band that has dominated the year. European sovereign bonds are already pricing in two cuts in 2026."
    },
    investment_impact: {
      es: "Positivo para bonos soberanos europeos a 2-5 anos (Bund, BTP, Bono). Presion bajista estructural sobre EUR/USD. Las utilities y REITs europeos — sectores sensibles a tipos — podrian revalorizarse. Los bancos europeos enfrentan compresion de margen de intermediacion si los recortes se aceleran.",
      en: "Positive for European sovereign bonds 2-5yr (Bund, BTP, Bono). Structural downward pressure on EUR/USD. European utilities and REITs — rate-sensitive sectors — may reprice upward. European banks face net interest margin compression if cuts accelerate."
    },
    zrc_signal: {
      es: "SOBREPONDERAR bonos soberanos europeos 2-5 anos. El mercado aun no ha descontado completamente un tercer recorte en 2026. La ventana de entrada en BTP italiano 3 anos ofrece una relacion riesgo/retorno favorable dado el spread vs Bund en 165pb.",
      en: "OVERWEIGHT European sovereign bonds 2-5yr. The market has not fully priced in a third 2026 cut. Entry in Italian BTP 3yr offers favorable risk/return with spread vs Bund at 165bps."
    },
    signals: ["ECB", "rates", "EUR/USD", "European bonds", "disinflation"],
    develops_into_edition: true,
    edition_note: {
      es: "El nuevo ciclo de divergencia monetaria Fed-BCE: implicaciones para carteras mixtas europeas con exposicion a renta fija y divisa.",
      en: "The new Fed-ECB monetary divergence cycle: implications for European multi-asset portfolios with fixed income and FX exposure."
    }
  },
  {
    id: 2, tag: "ALERT", region: "MENA",
    title: { es: "Iran cierra parcialmente el estrecho de Ormuz a buques con bandera israelí — flete GNL +18%", en: "Iran partially closes Strait of Hormuz to Israeli-flagged vessels — LNG freight +18%" },
    source: "Reuters", source_url: "https://www.reuters.com/world/middle-east/iran-hormuz-lng-2026",
    published_at: "2026-05-05", time: "12h", impact: "high", confidence: 82,
    summary: {
      es: "Iran anuncio restricciones de transito para buques con bandera o seguro israelí a traves del estrecho de Ormuz. El mercado de fletes de GNL reacciono con una subida inmediata del 18%. Arabia Saudita no ha confirmado posicion.",
      en: "Iran announced transit restrictions for Israeli-flagged or Israeli-insured vessels through the Strait of Hormuz. The LNG freight market reacted with an immediate 18% spike. Saudi Arabia has not confirmed its position."
    },
    situation: {
      es: "El estrecho de Ormuz canaliza el 21% del comercio mundial de petroleo y el 17% del GNL. Esta no es la primera amenaza de Iran pero si la primera con implementacion parcial verificable. La reaccion saudita en las proximas 48h determinara si se trata de una escalada real o de una movida diplomatica. Europa importa el 12% de su GNL de rutas que transitan Ormuz.",
      en: "The Strait of Hormuz channels 21% of global oil trade and 17% of LNG. This is not Iran's first threat but the first with verifiable partial implementation. Saudi Arabia's response in the next 48h will determine whether this is a real escalation or a diplomatic move. Europe imports 12% of its LNG via routes transiting Hormuz."
    },
    investment_impact: {
      es: "Alza inmediata en futuros de GNL TTF europeo y Henry Hub. Positivo para productores de GNL americanos (LNG exporters) y australianos. Compresion de margenes en sectores industriales europeos con alta dependencia energetica. Pressure sobre EUR dado riesgo inflacionario de segunda ronda.",
      en: "Immediate upside for European TTF and Henry Hub LNG futures. Positive for US and Australian LNG exporters. Margin compression for European energy-intensive industrials. Pressure on EUR given second-round inflation risk."
    },
    zrc_signal: {
      es: "COBERTURA en cartera via futuros de GNL TTF o ETFs de energia europea. Si la escalada se confirma en 48h, rotar hacia productores americanos de LNG. Reducir exposicion a utilities europeas con alta dependencia de gas de importacion.",
      en: "HEDGE portfolio via TTF LNG futures or European energy ETFs. If escalation is confirmed in 48h, rotate toward US LNG producers. Reduce exposure to European utilities with high import gas dependency."
    },
    signals: ["Hormuz", "LNG", "energy security", "Iran", "freight rates"],
    develops_into_edition: false,
    edition_note: null
  },
  {
    id: 3, tag: "WATCH", region: "LATAM",
    title: { es: "Brazil eleva tasa Selic al 13.75% — real se aprecia 2.1% en sesion ante carry trade renovado", en: "Brazil hikes Selic to 13.75% — real appreciates 2.1% intraday on renewed carry trade" },
    source: "Bloomberg", source_url: "https://www.bloomberg.com/news/brazil-selic-hike-2026",
    published_at: "2026-05-06", time: "6h", impact: "medium", confidence: 91,
    summary: {
      es: "El Banco Central de Brasil subio la Selic 50pb hasta el 13.75%, sorprendiendo al mercado que esperaba 25pb. El real se aprecio un 2.1% frente al dolar en sesion. Los bonos del Tesoro Tesouro Direto a 2 anos subieron 35pb en rendimiento.",
      en: "Brazil's Central Bank hiked the Selic by 50bps to 13.75%, surprising markets expecting 25bps. The real appreciated 2.1% against the dollar intraday. Tesouro Direto 2yr bonds rose 35bps in yield."
    },
    situation: {
      es: "La inflacion brasilena se mantiene por encima del rango objetivo (4.5% objetivo, 5.8% actual) impulsada por servicios y expectativas desancladas. La sorpresa hawkish del BCB recupera credibilidad pero aumenta el riesgo de recession en H2 2026. El diferencial de tipos Brasil-EEUU de 650pb hace al BRL uno de los carry trades mas atractivos del G20.",
      en: "Brazilian inflation remains above target range (4.5% target, 5.8% actual) driven by services and unanchored expectations. The BCB's hawkish surprise rebuilds credibility but raises H2 2026 recession risk. The 650bp Brazil-US rate differential makes BRL one of the most attractive G20 carry trades."
    },
    investment_impact: {
      es: "Apreciacion del BRL favorable para empresas exportadoras con costes en real (commodities agricolas brasilenas, Vale, Petrobras). Negativo para importadores domesticos. Atractivo renovado para bonos soberanos brasilenos en moneda local via NDF o fondos LATAM. Riesgo: reversion si el ciclo global de risk-off se activa.",
      en: "BRL appreciation favorable for exporters with real-denominated costs (Brazilian agricultural commodities, Vale, Petrobras). Negative for domestic importers. Renewed appeal for Brazilian local-currency sovereign bonds via NDF or LATAM funds. Risk: reversal if global risk-off cycle activates."
    },
    zrc_signal: {
      es: "MONITOREAR con sesgo positivo en BRL y bonos locales brasilenos. El carry es atractivo pero la ventana es estrecha — posicionarse antes de que el mercado descuente completamente la pausa del ciclo de subidas. Stop si BRL supera 5.20/USD.",
      en: "MONITOR with positive bias on BRL and Brazilian local bonds. The carry is attractive but the window is narrow — position before the market fully prices in the hike cycle pause. Stop if BRL crosses 5.20/USD."
    },
    signals: ["Selic", "BRL", "carry trade", "Brazil rates", "LATAM"],
    develops_into_edition: false,
    edition_note: null
  },
  {
    id: 4, tag: "DATA", region: "GLOBAL",
    title: { es: "FMI revisa PIB global 2026 a 2.8% — advierte de fragmentacion comercial como riesgo principal", en: "IMF revises 2026 global GDP to 2.8% — warns trade fragmentation is primary risk" },
    source: "Wall Street Journal", source_url: "https://www.wsj.com/economy/imf-gdp-revision-2026",
    published_at: "2026-05-05", time: "1d", impact: "medium", confidence: 85,
    summary: {
      es: "El FMI publico su revision del PIB global para 2026 a la baja hasta el 2.8% (desde 3.1%). La principal razon citada es la fragmentacion comercial y la proliferacion de barreras arancelarias. EEUU se revisa al 1.9%, China al 4.2%.",
      en: "The IMF published its 2026 global GDP revision down to 2.8% (from 3.1%). The primary reason cited is trade fragmentation and proliferating tariff barriers. US revised to 1.9%, China to 4.2%."
    },
    situation: {
      es: "La fragmentacion comercial no es un riesgo nuevo pero el FMI cuantifica por primera vez su impacto en el crecimiento con modelos de equilibrio general. El diferencial de crecimiento emergente/desarrollado se amplia. Los paises con mayor dependencia de cadenas de suministro globales (Mexico, Vietnam, Malasia) son los mas expuestos.",
      en: "Trade fragmentation is not a new risk but the IMF quantifies its growth impact for the first time using general equilibrium models. The EM/developed growth differential is widening. Countries with the highest global supply chain dependency (Mexico, Vietnam, Malaysia) are most exposed."
    },
    investment_impact: {
      es: "Presion a la baja en activos de mercados emergentes integrados en cadenas de suministro globales. Beneficiarios: economias con demanda interna solida y baja dependencia exportadora (India, Indonesia). Negativo para ETFs de renta variable global market-cap weighted. Positivo para estrategias de seleccion regional activa.",
      en: "Downward pressure on EM assets integrated in global supply chains. Beneficiaries: economies with solid domestic demand and low export dependency (India, Indonesia). Negative for market-cap-weighted global equity ETFs. Positive for active regional selection strategies."
    },
    zrc_signal: {
      es: "INFRAPONDERAR indices globales de RV en favor de seleccion regional activa. Sobreponderar India e Indonesia dentro de emergentes. Reducir exposicion a Mexico y Vietnam ante riesgo de recomposicion de cadenas de suministro acelerada por aranceles EEUU.",
      en: "UNDERWEIGHT global equity indices in favor of active regional selection. Overweight India and Indonesia within EM. Reduce Mexico and Vietnam exposure given supply chain recomposition risk from US tariffs."
    },
    signals: ["IMF", "GDP revision", "trade fragmentation", "tariffs", "emerging markets"],
    develops_into_edition: true,
    edition_note: {
      es: "La nueva geografia del crecimiento global: ganadores y perdedores de la desglobalizacion y como posicionar carteras institucionales para el ciclo 2026-2028.",
      en: "The new geography of global growth: winners and losers from deglobalization and how to position institutional portfolios for the 2026-2028 cycle."
    }
  },
  {
    id: 5, tag: "WATCH", region: "APAC",
    title: { es: "PBOC inyecta 500.000M CNY via operaciones repo — yuan onshore toca minimo de 3 meses vs USD", en: "PBOC injects CNY 500bn via repo operations — onshore yuan hits 3-month low vs USD" },
    source: "Nikkei Asia", source_url: "https://asia.nikkei.com/economy/pboc-yuan-2026",
    published_at: "2026-05-06", time: "8h", impact: "medium", confidence: 79,
    summary: {
      es: "El Banco Popular de China inyecto 500.000 millones de CNY en el sistema financiero a traves de operaciones repo a 7 dias, la mayor inyeccion desde febrero. El yuan onshore (CNY) se deprecio a 7.28/USD, minimo de tres meses.",
      en: "The People's Bank of China injected CNY 500bn into the financial system via 7-day repo operations, the largest injection since February. The onshore yuan (CNY) depreciated to 7.28/USD, a three-month low."
    },
    situation: {
      es: "La inyeccion de liquidez del PBOC es una respuesta al enfriamiento del credito privado y a la debilidad del sector inmobiliario que persiste a pesar de los estimulos de 2025. La depreciacion del CNY es tolerada por las autoridades como mecanismo de compensacion competitiva ante los aranceles EEUU. Historicamente, depreciaciones sostenidas del CNY generan salidas de capital de mercados emergentes asiaticos.",
      en: "The PBOC's liquidity injection responds to cooling private credit and persistent real estate weakness despite 2025 stimulus. CNY depreciation is being tolerated by authorities as a competitive offset to US tariffs. Historically, sustained CNY depreciation generates capital outflows from Asian EM markets."
    },
    investment_impact: {
      es: "Presion sobre divisas asiaticas vinculadas al yuan (KRW, TWD, THB). Negativo para renta variable china en moneda local para inversores extranjeros. Positivo para exportadores chinos de manufactura. Los mercados de materias primas denominados en USD se benefician de la debilidad del CNY (reduccion de demanda China en terminos reales menores).",
      en: "Pressure on Asian currencies linked to yuan (KRW, TWD, THB). Negative for Chinese equities in local currency for foreign investors. Positive for Chinese manufacturing exporters. USD-denominated commodity markets benefit from CNY weakness (lower effective Chinese demand in real terms)."
    },
    zrc_signal: {
      es: "INFRAPONDERAR renta variable china A-shares y H-shares con exposicion a demanda interna. MONITOREAR salidas de capital de mercados asiaticos emergentes como indicador adelantado. Oportunidad tactica en USD/CNH si deprecia mas alla de 7.35.",
      en: "UNDERWEIGHT Chinese A-shares and H-shares with domestic demand exposure. MONITOR Asian EM capital outflows as leading indicator. Tactical opportunity in USD/CNH if depreciation extends beyond 7.35."
    },
    signals: ["PBOC", "CNY", "yuan", "China liquidity", "Asian FX"],
    develops_into_edition: false,
    edition_note: null
  }
];

const OPS = [
  { id: 1, type: "REAL ESTATE", name: "Automotive Platform Madrid", loc: "Chamberí, Madrid" },
  { id: 2, type: "AGRI-LAND", name: "Finca Cabrerizas", loc: "Vilches, Jaén" },
];

const ADVISORY_MANDATES = [
 {id:"agri",sector:["AGROALIMENTACIÓN","AGRIFOOD"],title:["Empresa hortofrutícola","Fruit and vegetable company"],area:["España · Exportación","Spain · Export business"],service:["M&A · Crecimiento","M&A · Growth"],description:["Operador consolidado con actividad internacional y oportunidades de expansión.","Established international operator with expansion potential."]},
 {id:"restaurant",sector:["HOSTELERÍA","HOSPITALITY"],title:["Restaurante emblemático en Madrid","Landmark restaurant in Madrid"],area:["Comunidad de Madrid","Madrid region"],service:["Transmisión · Operador estratégico","Transaction · Strategic operator"],description:["Negocio de restauración reconocido y consolidado. Operación bajo confidencialidad.","Established landmark restaurant business. Confidential transaction."]},
 {id:"asian",sector:["RESTAURACIÓN","RESTAURANTS"],title:["Participación del 30% en restaurante asiático","30% stake in Asian restaurant"],area:["Madrid · Participación minoritaria","Madrid · Minority equity"],service:["Inversión minoritaria","Minority investment"],description:["Participación minoritaria en negocio de restauración con condiciones y documentación por confirmar.","Minority stake in restaurant business with terms and documentation subject to confirmation."]},
 {id:"saas",sector:["SAAS · LEGALTECH","SAAS · LEGALTECH"],title:["Startup SaaS de optimización fiscal","Tax optimization SaaS startup"],area:["España · Tecnología B2B","Spain · B2B technology"],service:["Fundraising · Capital crecimiento","Fundraising · Growth capital"],description:["Plataforma de automatización y cumplimiento fiscal para autónomos y pymes en captación de capital.","Tax automation and compliance platform for SMEs and self-employed professionals, raising capital."]}
];

const TOOLS = [
  {
    name: "GeoRisk Dashboard",
    desc: { es: "Compara escenarios geopolíticos y explora su sensibilidad por región y sector.", en: "Compare geopolitical scenarios and assess sensitivity by region and sector." },
    icon: "◈", status: "LIVE", ml: true, requiredTier: "intelligence",
  },
  {
    name: "GeoRisk Predictive ML",
    desc: { es: "Modelos experimentales para contrastar escenarios. Las previsiones se muestran solo si los datos superan las comprobaciones.", en: "Experimental models for comparing scenarios. Forecasts are shown only when the data pass validation checks." },
    icon: "◈", status: "LIVE", ml: true, requiredTier: "intelligence",
  },
  {
    name: "Financial Intelligence System",
    desc: {
      es: "Motor de inteligencia financiera para PYMEs familiares: cash flow 13 semanas, capital circulante, motor de riesgos e informe semanal generado por IA.",
      en: "Financial intelligence engine for family-owned SMEs: 13-week cash flow, working capital optimizer, risk engine and AI-generated board report.",
    },
    icon: "◆", status: "LIVE", ml: true, requiredTier: "intelligence",
  },
  {
    name: "Macro Pulse",
    desc: { es: "Tracker de señales de bancos centrales con NLP. Ciclos de tipos, divergencia Fed–BCE, señales de cartera.", en: "Central bank signal tracker with NLP. Rate cycles, Fed–ECB divergence, portfolio signals." },
    icon: "○", status: "BETA", ml: true, requiredTier: "intelligence",
  },
  {
    name: "Real Estate Visor",
    desc: { es: "Visor inmobiliario con catastro, capas de riesgo, planeamiento y matching de mandatos ZRC.", en: "Real estate visor with cadastre, risk layers, planning and ZRC mandate matching." },
    icon: "◇", status: "LIVE", ml: false, requiredTier: null,
  },
];

// Apps sin funcionalidad activa todavia: se muestran aparte como "próximamente".
const TOOLS_SOON = [
  {
    name: "Valuation Engine",
    desc: { es: "DCF automatizado, múltiplos y valoración normalizada para PYMEs.", en: "Automated DCF, multiples, and normalized valuation for SMEs." },
    icon: "◇", status: "SOON", ml: true, requiredTier: "intelligence",
  },
  {
    name: "Deal Flow Radar",
    desc: { es: "Pipeline ML-enhanced identificando empresas sub-optimizadas en Europa del Sur.", en: "ML-enhanced pipeline identifying sub-optimized companies across Southern Europe." },
    icon: "◆", status: "SOON", ml: true, requiredTier: "intelligence",
  },
];

const SERVICES = [
  { title: {es:"Vender o comprar una empresa", en:"Sell or acquire a business"}, desc:{es:"Valoramos la compañía, preparamos la operación y te acompañamos en la negociación.",en:"We value the business, prepare the transaction and support you through negotiations."} },
  { title: {es:"Captar capital", en:"Raise capital"}, desc:{es:"Definimos cuánto capital necesitas, para qué y cómo presentar la oportunidad.",en:"We define how much capital you need, what it is for and how to present the opportunity."} },
  { title: {es:"Preparar el crecimiento", en:"Plan for growth"}, desc:{es:"Comparamos opciones de expansión, sus riesgos y su impacto en caja.",en:"We compare expansion options, their risks and their impact on cash flow."} },
];

const COURSES = [
  { id: 1, title: { es: "Riesgo Geopolítico y Estrategia de Inversión", en: "Geopolitical Risk & Investment Strategy" }, mod: 12, hrs: 24, level: "Advanced", status: "ENROLLING" },
  { id: 2, title: { es: "Masterclass de Valoración Corporativa", en: "Corporate Valuation Masterclass" }, mod: 8, hrs: 16, level: "Intermediate", status: "ENROLLING" },
  { id: 3, title: { es: "M&A: De la LOI al Cierre", en: "M&A Execution: From LOI to Close" }, mod: 10, hrs: 20, level: "Advanced", status: "COMING" },
  { id: 4, title: { es: "Macro y Estrategia de Bancos Centrales", en: "Macro & Central Bank Strategy" }, mod: 6, hrs: 12, level: "Intermediate", status: "COMING" },
];

const THREADS = [
  { id: 1, author: "L. Gómez Elvira", role: "Founder & CIO", title: { es: "Por qué el Mar Rojo es un evento de reasignación de €200B", en: "Why the Red Sea is a €200B reallocation event" }, replies: 34, views: 1247 },
  { id: 2, author: "Guest Analyst", role: "Macro Strategist", title: { es: "Divergencia BCE: posicionamiento para carry trades EUR", en: "ECB divergence: positioning for EUR carry trades" }, replies: 18, views: 892 },
  { id: 3, author: "ZRC Research", role: "Observatorio", title: { es: "Briefing Semanal #47: Desregulación LATAM", en: "Weekly Briefing #47: LATAM deregulation wave" }, replies: 22, views: 1560 },
];

const useInView = (th = 0.12) => {
  const r = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: th });
    if (r.current) o.observe(r.current);
    return () => o.disconnect();
  }, [th]);
  return [r, v];
};

const FadeIn = ({ children, delay = 0, style = {} }) => {
  const [r, v] = useInView();
  return (
    <div ref={r} style={{ opacity: v ? 1 : 0, transform: v ? "none" : "translateY(20px)", transition: `all 0.6s ease ${delay}s`, ...style }}>
      {children}
    </div>
  );
};

const Badge = ({ label, variant }) => {
  const m = {
    critical:  { bg: "rgba(239,68,68,0.12)",   c: C.red,   b: "rgba(239,68,68,0.25)" },
    monitor:   { bg: "rgba(59,130,246,0.12)",   c: C.blue,  b: "rgba(59,130,246,0.25)" },
    emerging:  { bg: "rgba(34,197,94,0.12)",    c: C.green, b: "rgba(34,197,94,0.25)" },
    strategic: { bg: C.goldDim,                 c: C.gold,  b: C.goldBorder },
    alert:     { bg: "rgba(239,68,68,0.18)",    c: C.red,   b: "rgba(239,68,68,0.35)" },
    exclusive: { bg: C.goldDim,                 c: C.gold,  b: C.goldBorder },
    mandate:   { bg: "rgba(59,130,246,0.12)",   c: C.blue,  b: "rgba(59,130,246,0.25)" },
    advisory:  { bg: "rgba(34,197,94,0.12)",    c: C.green, b: "rgba(34,197,94,0.25)" },
    live:      { bg: "rgba(34,197,94,0.12)",    c: C.green, b: "rgba(34,197,94,0.25)" },
    beta:      { bg: "rgba(245,158,11,0.12)",   c: C.amber, b: "rgba(245,158,11,0.25)" },
    ml:        { bg: "var(--zrc-ml-bg)",        c: C.violet, b: "var(--zrc-ml-border)" },
    soon:      { bg: "rgba(148,163,184,0.10)",  c: C.textMuted, b: "rgba(148,163,184,0.22)" },
  };
  const s = m[(variant || label || "").toLowerCase()] || m.strategic;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", padding: "2px 8px", fontSize: 9, fontFamily: F.mono, fontWeight: 600, letterSpacing: "0.12em", color: s.c, background: s.bg, border: `1px solid ${s.b}`, lineHeight: 1.6 }}>
      {label}
    </span>
  );
};

const GoldDivider = () => (
  <div style={{ height: 1, background: `linear-gradient(90deg, transparent 0%, ${C.goldBorder} 30%, ${alpha(C.gold, 0.27)} 50%, ${C.goldBorder} 70%, transparent 100%)` }} />
);

const Sec = ({ id, children }) => (
  <section id={id} style={{ padding: "clamp(60px,10vw,120px) clamp(16px,4vw,48px)", maxWidth: 1100, margin: "0 auto" }}>
    {children}
  </section>
);

const SH = ({ label, title, sub, extra }) => (
  <FadeIn style={{ marginBottom: 44 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
      <span className="zrc-section-label" style={{ fontFamily: F.mono, fontSize: 11, color: "var(--zrc-label)", letterSpacing: "0.18em", fontWeight: 500 }}>{label}</span>
      {extra}
    </div>
    <h2 style={{ fontFamily: F.display, fontSize: "clamp(28px,4vw,42px)", fontWeight: 500, color: C.text, margin: 0, lineHeight: 1.2 }}>{title}</h2>
    {sub && <p style={{ fontFamily: F.body, fontSize: 15, color: C.textSec, marginTop: 12, maxWidth: 640, lineHeight: 1.65, fontWeight: 300 }}>{sub}</p>}
  </FadeIn>
);

const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: C.surface, border: `1px solid ${C.border}`, maxWidth: 520, width: "100%", maxHeight: "90vh", overflow: "auto", position: "relative" }}>
        <div style={{ padding: "24px 28px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontFamily: F.body, fontSize: 22, fontWeight: 600, color: C.text, margin: 0 }}>{title}</h3>
          <button onClick={onClose} disabled={!onClose} style={{ background: "none", border: "none", color: C.textMuted, fontSize: 20, cursor: "pointer", padding: 4 }}>✕</button>
        </div>
        <div style={{ padding: "24px 28px" }}>{children}</div>
      </div>
    </div>
  );
};

const FormInput = ({ label, type = "text", value, onChange, required = true }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ fontFamily: F.mono, fontSize: 10, color: C.textMuted, letterSpacing: "0.1em", display: "block", marginBottom: 6 }}>
      {label}{required && " *"}
    </label>
    {type === "textarea" ? (
      <textarea value={value} onChange={onChange} rows={4} style={{ width: "100%", padding: "10px 14px", background: C.surface2, border: `1px solid ${C.border}`, color: C.text, fontFamily: F.body, fontSize: 14, resize: "vertical", outline: "none" }} />
    ) : type === "select" ? (
      <select value={value} onChange={onChange} style={{ width: "100%", padding: "10px 14px", background: C.surface2, border: `1px solid ${C.border}`, color: C.text, fontFamily: F.body, fontSize: 14, outline: "none" }}>
        <option value="">—</option>
        <option value="geopolitics">Geopolitical Intelligence</option>
        <option value="brokerage">Brokerage / Investment</option>
        <option value="advisory">M&A / Advisory</option>
        <option value="academia">Academia / Education</option>
        <option value="community">Community / Networking</option>
      </select>
    ) : (
      <input type={type} value={value} onChange={onChange} style={{ width: "100%", padding: "10px 14px", background: C.surface2, border: `1px solid ${C.border}`, color: C.text, fontFamily: F.body, fontSize: 14, outline: "none" }} />
    )}
  </div>
);

const ContactForm = ({ context, onClose, lang }) => {
  const t = T[lang].form;
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", message: "" });
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.name || !form.email) return;
    try {
      const res = await fetch("https://zrc-api.onrender.com/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "contact", ...form, context }),
      });
      if (res.ok) setSent(true);
    } catch (err) {
      console.error("Submit error:", err);
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div style={{ textAlign: "center", padding: "40px 0" }}>
        <div style={{ fontSize: 36, marginBottom: 16 }}>✓</div>
        <h3 style={{ fontFamily: F.body, fontSize: 22, color: C.gold, marginBottom: 8 }}>{t.sent}</h3>
        <p style={{ fontFamily: F.body, fontSize: 14, color: C.textSec }}>{lang === "es" ? "Nuestro equipo se pondrá en contacto en las próximas 24h." : "Our team will reach out within 24h."}</p>
        <button onClick={onClose} style={{ marginTop: 24, fontFamily: F.mono, fontSize: 10, letterSpacing: "0.1em", padding: "10px 24px", background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600 }}>OK</button>
      </div>
    );
  }

  return (
    <div>
      {context && <div style={{ fontFamily: F.mono, fontSize: 10, color: C.gold, letterSpacing: "0.1em", marginBottom: 16, padding: "8px 12px", background: C.goldDim, border: `1px solid ${C.goldBorder}` }}>{context}</div>}
      <FormInput label={t.name} value={form.name} onChange={set("name")} />
      <FormInput label={t.email} type="email" value={form.email} onChange={set("email")} />
      <FormInput label={t.phone} value={form.phone} onChange={set("phone")} required={false} />
      <FormInput label={t.company} value={form.company} onChange={set("company")} />
      <FormInput label={t.message} type="textarea" value={form.message} onChange={set("message")} required={false} />
      <button onClick={handleSubmit} style={{ width: "100%", fontFamily: F.mono, fontSize: 11, letterSpacing: "0.12em", padding: "13px 24px", background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600, marginTop: 8 }}>{t.send}</button>
    </div>
  );
};

const AuthModal = ({ lang }) => {
  const { authMode, setAuthMode, login, closeAuth } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [registrationError, setRegistrationError] = useState(false);
  const t = T[lang].auth;
  const [form, setForm] = useState({ name: "", email: "", password: "", company: "", role: "", interest: "" });
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async () => {
    const email = form.email.trim();
    if (submitting || !email || !form.password) return;
    const registered = authMode === "register";
    if (registered) {
      setSubmitting(true);
      setRegistrationError(false);
      // Start the trial before flipping `user` on, so the first
      // useSubscription fetch (triggered the instant login() sets user)
      // already sees the trialing row instead of racing it.
      try {
        const response = await fetch(`${API_BASE}/api/trial/start`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
          signal: AbortSignal.timeout(15000),
        });
        if (!response.ok) throw new Error(`Trial start failed: ${response.status}`);
      } catch (error) {
        console.error("Trial start error:", error);
        setRegistrationError(true);
        setSubmitting(false);
        return;
      }
      fetch("https://zrc-api.onrender.com/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email, company: form.company, role: form.role, interest: form.interest }),
      }).catch((err) => console.error("Reg error:", err));
      fetch(`${API_BASE}/api/lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          sector: form.role || form.interest || "unspecified",
          source: getRegistrationLeadSource(),
        }),
      }).catch((err) => console.error("Campaign attribution error:", err));
    }
    login({ name: form.name || email.split("@")[0], email, tier: "member" }, registered);
  };

  return (
    <Modal open={true} onClose={submitting ? undefined : closeAuth} title={authMode === "login" ? t.login : t.register}>
      {authMode === "register" && <FormInput label={t.name} value={form.name} onChange={set("name")} />}
      <FormInput label={t.email} type="email" value={form.email} onChange={set("email")} />
      <FormInput label={t.pass} type="password" value={form.password} onChange={set("password")} />
      {authMode === "register" && (
        <>
          <FormInput label={t.company} value={form.company} onChange={set("company")} required={false} />
          <FormInput label={t.role} value={form.role} onChange={set("role")} required={false} />
          <FormInput label={t.interest} type="select" value={form.interest} onChange={set("interest")} required={false} />
        </>
      )}
      {registrationError && (
        <p role="alert" style={{ color: C.text }}>
          {lang === "es" ? "No se pudo completar el alta. Revisa tu correo e inténtalo de nuevo." : "Registration could not be completed. Check your email address and try again."}
        </p>
      )}
      <button onClick={handleSubmit} disabled={submitting} style={{ width: "100%", fontFamily: F.mono, fontSize: 11, letterSpacing: "0.12em", padding: "13px 24px", background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600, marginTop: 8 }}>
        {submitting ? (lang === "es" ? "Procesando…" : "Processing…") : authMode === "login" ? t.submit : t.registerBtn}
      </button>
      <div style={{ textAlign: "center", marginTop: 16 }}>
        <span style={{ fontFamily: F.body, fontSize: 13, color: C.textMuted }}>{authMode === "login" ? t.noAccount : t.hasAccount} </span>
        <button disabled={submitting} onClick={() => { setRegistrationError(false); setAuthMode(authMode === "login" ? "register" : "login"); }} style={{ background: "none", border: "none", color: C.gold, fontFamily: F.body, fontSize: 13, cursor: "pointer", textDecoration: "underline" }}>
          {authMode === "login" ? t.create : t.loginLink}
        </button>
      </div>
    </Modal>
  );
};

const LockedOverlay = ({ message, lang }) => {
  const { openRegister, openLogin, openPricing } = useAuth();
  const offer = founderOfferCopy(lang);
  return (
    <div style={{ padding: "32px 24px", background: `linear-gradient(180deg, transparent, ${C.bg})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ width: 40, height: 40, border: `1px solid ${C.goldBorder}`, display: "flex", alignItems: "center", justifyContent: "center", color: C.gold }}><LockIcon size={18} /></div>
      <p style={{ fontFamily: F.body, fontSize: 13, color: C.textSec, textAlign: "center" }}>{message}</p>
      <button type="button" onClick={() => openPricing("toolkit")} style={{ fontFamily: F.body, fontSize: 14, padding: "12px 20px", minHeight:44, background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600 }}>{offer.cta}</button>
      <p style={{fontFamily:F.body,fontSize:12,color:C.textSec,textAlign:"center",margin:"0 0 6px"}}>{offer.terms}</p>
      <button onClick={openRegister} style={{ fontFamily: F.mono, fontSize: 10, letterSpacing: "0.1em", padding: "8px 20px", background: C.surface, color: C.gold, border: `1px solid ${C.goldBorder}`, cursor: "pointer", fontWeight: 600 }}>
        {lang === "es" ? "CREAR CUENTA GRATUITA →" : "CREATE FREE ACCOUNT →"}
      </button>
      <button onClick={openLogin} style={{ background: "transparent", border: `1px solid ${C.border}`, color: C.textSec, padding: "10px 24px", fontFamily: F.mono, fontSize: 11, letterSpacing: "0.08em", cursor: "pointer", borderRadius: 4, marginTop: 8 }}>
        {lang === "es" ? "INICIAR SESIÓN" : "SIGN IN"}
      </button>
    </div>
  );
};

const MarketTicker = ({ lang }) => {
  const { data, lastUpdate } = useTickerData();
  const laneRef = useRef(null);

  // Auto-scroll by moving scrollLeft (not a CSS transform) so the bar can
  // also be swiped/dragged by hand. The list is doubled, so wrapping at half
  // the scroll width is seamless. Auto-scroll pauses while the user
  // interacts and resumes shortly after.
  useEffect(() => {
    const lane = laneRef.current;
    if (!lane || data.length === 0) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf, last = performance.now(), pausedUntil = 0, pos = lane.scrollLeft;
    const SPEED = 40; // px per second
    const pause = (ms) => { pausedUntil = performance.now() + ms; };
    const onTouch = () => pause(1e9);
    const onRelease = () => pause(2500);
    const onWheel = () => pause(2500);
    // Hover pause only for a real mouse: touch devices emulate mouseenter on
    // tap without a matching leave, which would freeze the bar.
    const onEnter = (e) => { if (e.pointerType === "mouse") pause(1e9); };
    const onLeave = (e) => { if (e.pointerType === "mouse") pause(800); };
    const tick = (now) => {
      const dt = Math.min(now - last, 100); last = now;
      const half = lane.scrollWidth / 2;
      if (now >= pausedUntil) {
        if (Math.abs(lane.scrollLeft - pos) > 2) pos = lane.scrollLeft; // user moved it
        pos += (SPEED * dt) / 1000;
        if (half > 0 && pos >= half) pos -= half;
        lane.scrollLeft = pos;
      } else {
        pos = lane.scrollLeft;
        if (half > 0 && pos >= half) { pos -= half; lane.scrollLeft = pos; }
        else if (pos <= 0 && half > 0) { pos += half; lane.scrollLeft = pos; }
      }
      raf = requestAnimationFrame(tick);
    };
    lane.addEventListener("pointerdown", onTouch);
    lane.addEventListener("touchstart", onTouch, { passive: true });
    lane.addEventListener("pointerenter", onEnter);
    lane.addEventListener("pointerup", onRelease);
    lane.addEventListener("pointercancel", onRelease);
    lane.addEventListener("touchend", onRelease);
    lane.addEventListener("pointerleave", onLeave);
    lane.addEventListener("wheel", onWheel, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lane.removeEventListener("pointerdown", onTouch);
      lane.removeEventListener("touchstart", onTouch);
      lane.removeEventListener("pointerenter", onEnter);
      lane.removeEventListener("pointerup", onRelease);
      lane.removeEventListener("pointercancel", onRelease);
      lane.removeEventListener("touchend", onRelease);
      lane.removeEventListener("pointerleave", onLeave);
      lane.removeEventListener("wheel", onWheel);
    };
  }, [data.length]);

  if (data.length === 0) {
    return (
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, position: "fixed", top: 0, left: 0, right: 0, height: 44, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 101 }}>
        <span style={{ fontFamily: F.mono, fontSize: 9, color: C.textMuted, letterSpacing: "0.1em" }}>LOADING MARKET DATA…</span>
      </div>
    );
  }

  const doubled = [...data, ...data];

  return (
    <div className="zrc-ticker" style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, overflow: "hidden", position: "fixed", top: 0, left: 0, right: 0, height: 44, zIndex: 101, display: "flex" }}>
      {/* Scrolling track in its own clipped lane, faded at both edges, so
          items never slide underneath the "live" badge. */}
      <div ref={laneRef} className="zrc-ticker-lane" style={{ position: "relative", flex: 1, minWidth: 0, overflowX: "auto", overflowY: "hidden", touchAction: "pan-x" }}>
        <div className="zrc-ticker-track" style={{ display: "flex", alignItems: "center", whiteSpace: "nowrap", width: "max-content" }}>
          {doubled.map((m, i) => (
            <div key={i} className="zrc-ticker-item">
              <span className="zrc-ticker-sym">{m.s}</span>
              <span className="zrc-ticker-val">{m.v}</span>
              <span className="zrc-ticker-chg" style={{ color: m.up ? C.green : C.red }}>{m.c}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="zrc-ticker-live" style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 5, padding: "0 14px 0 10px", borderLeft: `1px solid ${C.border}`, background: C.surface }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: lastUpdate ? C.green : C.amber, animation: "pulse 2s infinite" }} />
        <span className="zrc-ticker-live-label" style={{ fontFamily: F.mono, fontSize: 9, color: lastUpdate ? C.green : C.amber, letterSpacing: "0.1em" }}>{T[lang].live}</span>
      </div>
    </div>
  );
};

const MORNING_HOME = "https://zenith-news-room.netlify.app/";

const Nav = ({ lang, setLang, onNav }) => {
  const { user, openLogin, logout, openPricing } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const ids = ["observatory", "intelligence", "georisk-index", "mapa-geopolitico", "brokerage", "advisory", "academia", "inner-circle", "morning-intelligence"];
  const primaryNav = [0, 8, 1, 5];
  const secondaryNav = [4, 6, 7, 2, 3];
  const labels = T[lang].nav;

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !moreOpen) return undefined;
    const closeMenus = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setMoreOpen(false);
      }
    };
    window.addEventListener("keydown", closeMenus);
    return () => window.removeEventListener("keydown", closeMenus);
  }, [mobileOpen, moreOpen]);

  const [theme, setThemeState] = useState(getTheme);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setThemeState(next);
  };

  const go = (id) => { onNav(id); setMobileOpen(false); setMoreOpen(false); };
  const renderNavItem = (index, extraClass = "") => ids[index] === "morning-intelligence" ? (
    <a key={ids[index]} className={`zrc-nav-link ${extraClass}`.trim()} href={MORNING_HOME} target="_blank" rel="noopener noreferrer" onClick={() => { setMobileOpen(false); setMoreOpen(false); }}>
      {labels[index]}
    </a>
  ) : (
    <button key={ids[index]} className={`zrc-nav-link ${extraClass}`.trim()} onClick={() => go(ids[index])}>
      {labels[index]}
    </button>
  );

  return (
    <nav aria-label={lang === "es" ? "Navegación principal" : "Main navigation"} style={{ position: "fixed", top: 44, left: 0, right: 0, zIndex: 100, background: scrolled ? "var(--zrc-nav-bg)" : "var(--zrc-nav-bg-top)", backdropFilter: "blur(20px)", borderBottom: `1px solid ${scrolled ? C.border : "var(--zrc-nav-border-top)"}`, transition: "background 0.25s, border-color 0.25s" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 72, padding: "0 clamp(18px,3vw,40px)" }}>
        <button className="zrc-brand" onClick={() => go("hero")} aria-label={lang === "es" ? "ZRC — inicio" : "ZRC — home"}>
          <div style={{ width: 24, height: 24, border: `1.5px solid ${C.gold}`, transform: "rotate(45deg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 6, height: 6, background: C.gold, transform: "rotate(-45deg)" }} />
          </div>
          <span style={{ fontFamily: F.body, fontSize: 15, color: C.text, fontWeight: 500, letterSpacing: "0.12em" }}>ZRC</span>
        </button>

        <button className="nav-hamburger" onClick={() => setMobileOpen((o) => !o)} aria-label={lang === "es" ? "Abrir menú" : "Open menu"} aria-expanded={mobileOpen} aria-controls="zrc-main-menu"
          style={{ display: "none", background: "none", border: `1px solid ${C.border}`, color: C.gold, width: 36, height: 36, alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          <span style={{ fontFamily: F.mono, fontSize: 14 }}>{mobileOpen ? "✕" : "☰"}</span>
        </button>

        <div id="zrc-main-menu" className={`nav-links${mobileOpen ? " nav-links-open" : ""}`}>
          <div className="nav-primary-links">
            {primaryNav.map((index) => renderNavItem(index))}
            <div className="nav-more-wrap">
              <button className="zrc-nav-link nav-more-trigger" onClick={() => setMoreOpen((open) => !open)} aria-expanded={moreOpen} aria-haspopup="true">
                {lang === "es" ? "Más" : "More"}<span aria-hidden="true" className={moreOpen ? "nav-chevron is-open" : "nav-chevron"}>⌄</span>
              </button>
              {moreOpen && <div className="nav-more-popover">{secondaryNav.map((index) => renderNavItem(index, "nav-popover-link"))}</div>}
            </div>
          </div>
          <div className="nav-mobile-extra">{secondaryNav.map((index) => renderNavItem(index))}</div>
          <div className="nav-actions">
          <button className="nav-action nav-pricing" onClick={() => { openPricing("nav"); setMobileOpen(false); }}>
            {lang === "es" ? "Planes" : "Plans"}
          </button>
          <button className="nav-action nav-language" onClick={() => setLang(lang === "es" ? "en" : "es")} aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}>
            {lang === "es" ? "EN" : "ES"}
          </button>
          <button className="nav-action nav-language" onClick={toggleTheme}
            aria-label={theme === "dark" ? (lang === "es" ? "Cambiar a tema claro" : "Switch to light theme") : (lang === "es" ? "Cambiar a tema oscuro" : "Switch to dark theme")}>
            {theme === "dark" ? "☀" : "☾"}
          </button>
          {user ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontFamily: F.mono, fontSize: 9, color: C.gold }}>{user.name}</span>
              <button onClick={logout} aria-label={lang === "es" ? "Cerrar sesión" : "Sign out"} style={{ fontFamily: F.mono, fontSize: 8, padding: "2px 8px", background: "transparent", color: C.textMuted, border: `1px solid ${C.border}`, cursor: "pointer" }}>✕</button>
            </div>
          ) : (
            <button className="nav-action nav-login" onClick={() => { openLogin(); setMobileOpen(false); }}>{lang === "es" ? "Acceder" : "Sign in"}</button>
          )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const Hero = ({ lang, onNav }) => {
  const t = T[lang].hero;
  const es = lang === "es";
  const { user, openPricing } = useAuth();
  const offer = founderOfferCopy(lang);
  const [signals, setSignals] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    const get = path => fetch(path, { signal: controller.signal }).then(r => {
      if (!r.ok) throw new Error("Signal unavailable");
      return r.json();
    });
    get("/data/georisk-fred-cpi.json").then(data => {
      const byDate = new Map((data.points || [])
        .filter(p => /^\d{4}-\d{2}-01$/.test(p.date) && Number.isFinite(p.value) && p.value > 0)
        .map(p => [p.date, p.value]));
      const date = [...byDate.keys()].sort().at(-1);
      const prior = date && byDate.get(String(Number(date.slice(0, 4)) - 1) + date.slice(4));
      if (prior && !controller.signal.aborted) setSignals(s => ({ ...s, cpi: { date, value: byDate.get(date) / prior - 1 } }));
    }).catch(() => {});
    get(MORNING_RISK_API).then(({ latest }) => {
      if (latest && /^\d{4}-\d{2}-\d{2}$/.test(latest.date) &&
          Number.isFinite(latest.value) && latest.value >= 0 && latest.value <= 100 && !controller.signal.aborted) {
        setSignals(s => ({ ...s, morning: latest }));
      }
    }).catch(() => {});
    return () => controller.abort();
  }, []);
  const locale = es ? "es-ES" : "en-GB";
  const formatDate = (date, monthly) => new Intl.DateTimeFormat(locale,
    { ...(monthly ? {} : { day: "numeric" }), month: "short", year: "numeric", timeZone: "UTC" })
    .format(new Date(date + "T00:00:00Z"));
  const cpi = signals.cpi && (es ? "IPC de EE. UU.: " : "US CPI: ") + new Intl.NumberFormat(locale,
    { style: "percent", signDisplay: "always", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(signals.cpi.value)
    + (es ? " interanual · " : " year on year · ") + formatDate(signals.cpi.date, true) + " · BLS/FRED";
  const morning = signals.morning && (es ? "Riesgo de mercado: " : "Market risk: ") + signals.morning.value
    + " / 100 · " + formatDate(signals.morning.date, false);
  return (
    <section id="hero" className="zrc-advisory-hero">
      <div className="zrc-hero-layout">
        <div className="zrc-hero-content">
          <div className="zrc-hero-eyebrow">{t.tag}</div>
          <h1>{t.h1}</h1>
          <p>{t.sub}</p>
          <div className="zrc-hero-actions">
            {user
              ? <button type="button" onClick={() => onNav("intelligence")} className="zrc-hero-button zrc-hero-primary">{t.cta2}</button>
              : <button type="button" onClick={() => openPricing("home")} className="zrc-hero-button zrc-hero-primary">{offer.cta}</button>}
            <button type="button" onClick={() => onNav("observatory")} className="zrc-hero-button zrc-hero-secondary">{t.cta1}</button>
          </div>
          {!user && <div style={{maxWidth:540, marginTop:12, fontFamily:F.body, fontSize:12, lineHeight:1.55, color:C.textSec}}>{offer.terms} {es ? "Se solicita método de pago." : "Payment method required."}</div>}
        </div>
        <figure className="zrc-hero-photo">
          <img src="/images/zrc-intelligence-globe.webp" width="1536" height="1024" fetchPriority="high"
            alt={es ? "Ilustración de un globo oscuro con conexiones en dorado" : "Illustration of a dark globe with gold connections"} />
        </figure>
      </div>
      <section className="zrc-home-intelligence" aria-labelledby="zrc-home-intel-title">
        <h2 id="zrc-home-intel-title">{t.label}</h2>
        <div className="zrc-hero-paths">
          {[{ ...t.observatory, signal: cpi }, { ...t.morning, signal: morning }].map((item, index) => (
            <article key={item.title} className="zrc-hero-path zrc-home-card">
              <span className="zrc-hero-path-eyebrow">{item.eyebrow}</span>
              <h3 className="zrc-hero-path-title">{item.title}</h3>
              <p className="zrc-hero-path-text">{item.text}</p>
              {item.signal && <p className="zrc-home-signal">{item.signal}</p>}
              {index === 0
                ? <button type="button" className="zrc-home-link" onClick={() => onNav("observatory")}>{item.cta} <span aria-hidden="true">→</span></button>
                : <a className="zrc-home-link" href={MORNING_HOME} target="_blank" rel="noopener noreferrer">{item.cta} <span aria-hidden="true">↗</span></a>}
            </article>
          ))}
        </div>
        <div className="zrc-home-toolkit">
          <div><span className="zrc-home-kicker">{t.toolkit.eyebrow}</span><h3>{t.toolkit.title}</h3><p>{t.toolkit.text}</p></div>
          <div className="zrc-home-scenario"><strong>{t.toolkit.question}</strong><p>{t.toolkit.example}</p>
            <button type="button" className="zrc-home-link" onClick={() => onNav("intelligence")}>{t.cta2} <span aria-hidden="true">→</span></button>
            {!user && <button type="button" className="zrc-home-link" onClick={() => openPricing("toolkit")}>{offer.cta} <span aria-hidden="true">→</span></button>}
          </div>
        </div>
        <div className="zrc-home-advisory">
          <div><span className="zrc-home-kicker">{t.advisory.eyebrow}</span><h3>{t.advisory.title}</h3><p>{t.advisory.text}</p></div>
          <button type="button" className="zrc-home-link" onClick={() => onNav("advisory")}>{t.advisory.cta} <span aria-hidden="true">→</span></button>
        </div>
      </section>
    </section>
  );
};

const UpgradeModal = ({ tool, lang, onClose, onOpenPricing }) => {
  const offer = founderOfferCopy(lang);
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 310, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: C.surface, border: `1px solid ${C.goldBorder}`, maxWidth: 460, width: "100%", padding: 36, position: "relative" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: C.gold }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <span style={{ fontFamily: F.mono, fontSize: 9, color: C.gold, letterSpacing: "0.15em" }}>INTELLIGENCE · {lang === "es" ? "ACCESO PREMIUM" : "PREMIUM ACCESS"}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: C.textMuted, fontSize: 18, cursor: "pointer", padding: 0 }}>✕</button>
        </div>
        <h3 style={{ fontFamily: F.body, fontSize: 26, fontWeight: 600, color: C.text, margin: "0 0 10px" }}>{tool.name}</h3>
        <p style={{ fontFamily: F.body, fontSize: 13, color: C.textSec, lineHeight: 1.65, fontWeight: 300, margin: "0 0 24px" }}>{tool.desc[lang]}</p>
        <div style={{ padding: "16px 20px", background: C.goldDim, border: `1px solid ${C.goldBorder}`, marginBottom: 20 }}>
          <div style={{ fontFamily: F.mono, fontSize: 9, color: C.textMuted, letterSpacing: "0.1em", marginBottom: 6 }}>
            {lang === "es" ? "DESDE" : "FROM"}
          </div>
          <div style={{ fontFamily: F.figures, fontSize: 32, color: C.gold, lineHeight: 1 }}>€{PLANS.founding.monthly[0]}<span style={{ fontSize: 14, color: C.textMuted, fontFamily: F.mono }}>{lang === "es" ? "/mes" : "/mo"}</span></div>
          <div style={{ fontFamily: F.body, fontSize: 12, color: C.textSec, marginTop: 8 }}>{offer.terms}</div>
        </div>


        <button
          onClick={() => { onClose(); onOpenPricing("upgrade"); }}
          style={{
            width: "100%", fontFamily: F.mono, fontSize: 10, letterSpacing: "0.12em", padding: "12px 20px",
            background: C.gold, color: C.bg,
            border: "none", cursor: "pointer", fontWeight: 600,
          }}
        >
          {offer.cta}
        </button>
      </div>
    </div>
  );
};

const Intelligence = ({ lang, countryContext }) => {
  const t = T[lang].intel;
  const { user, openPricing, openLogin, showAuth } = useAuth();
  const { tier, status: subStatus, trialEnd, loading: tierLoading } = useSubscription(user?.email);
  const [showGeoRisk, setShowGeoRisk] = useState(false);
  const [geoRiskContext, setGeoRiskContext] = useState(null);
  const [showGeoRiskML, setShowGeoRiskML] = useState(false);
  const [showVisor, setShowVisor] = useState(false);
  const [showFIS, setShowFIS] = useState(false);
  const [showMacroPulse, setShowMacroPulse] = useState(false);
  const [upgradeTool, setUpgradeTool] = useState(null);
  const [pendingVisorReport, setPendingVisorReport] = useState(null);
  const [showToolkitGuide, setShowToolkitGuide] = useState(false);

  // Vuelta desde el Payment Link de Stripe tras comprar el Teaser/Informe
  // Investigado del Visor Inmobiliario: ?visor_report=teaser|informe&session_id=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reportType = params.get("visor_report");
    const sessionId = params.get("session_id");
    if ((reportType === "teaser" || reportType === "informe") && sessionId) {
      setPendingVisorReport({ type: reportType, sessionId });
      setShowVisor(true);
      params.delete("visor_report");
      params.delete("session_id");
      const rest = params.toString();
      window.history.replaceState({}, "", window.location.pathname + (rest ? `?${rest}` : ""));
    }
  }, []);

  // status === "expired": the 7-day free trial ran out with no payment
  // method added — locks out everything, even tools that were previously
  // always-free (requiredTier: null). status === "none" (legacy accounts
  // with no subscription row, registered before the trial system existed)
  // keeps the old always-free behavior.
  const canAccess = (tool) => {
    if (subStatus === "expired") return false;
    if (!tool.requiredTier) return true;
    if (tier === "institutional") return true;
    return tier === tool.requiredTier;
  };

  const handleLaunch = (tool, context = null) => {
    if (!canAccess(tool)) { setUpgradeTool(tool); return; }
    if (tool.name === "GeoRisk Dashboard") {
      setGeoRiskContext(context);
      setShowGeoRisk(true);
    }
    if (tool.name === "GeoRisk Predictive ML") setShowGeoRiskML(true);
    if (tool.name === "Real Estate Visor") setShowVisor(true);
    if (tool.name === "Financial Intelligence System") setShowFIS(true);
    if (tool.name === "Macro Pulse") setShowMacroPulse(true);
  };

  useEffect(() => {
    if (showAuth) setShowGeoRisk(false);
  }, [showAuth]);

  // Peticiones del asistente IA para abrir una herramienta.
  // Aplica el mismo gating que los botones del grid: registro y tier.
  useEffect(() => {
    const onAssistantOpenTool = (e) => {
      const tool = TOOLS.find((tl) => tl.name === e.detail?.tool);
      if (!tool || showAuth) return;
      if (!user) { tool.requiredTier ? openPricing("assistant") : openLogin(); return; }
      if (tierLoading && tool.requiredTier) return;
      handleLaunch(tool, e.detail?.context === "eu-critical-materials" ? "eu-critical-materials" : null);
    };
    window.addEventListener("zrc-open-tool", onAssistantOpenTool);
    return () => window.removeEventListener("zrc-open-tool", onAssistantOpenTool);
  }, [user, tier, subStatus, tierLoading, showAuth]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Sec id="intelligence">
      <SH label={t.label} title={t.title} sub={t.sub} />

      <FadeIn delay={0.05}>
        <div style={{ marginBottom: 24, padding: "22px 24px", background: C.goldDim, border: `1px solid ${C.goldBorder}`, borderRadius: 22, overflow: "hidden", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ fontFamily: F.mono, fontSize: 9, color: C.gold, letterSpacing: "0.16em", marginBottom: 7 }}>ZRC INTELLIGENCE · TOOLKIT GUIDE</div>
            <div style={{ fontFamily: F.body, fontSize: 23, fontWeight:600, color: C.text, marginBottom: 5 }}>{lang === "es" ? "De la señal a la decisión" : "From signal to decision"}</div>
            <div style={{ fontFamily: F.body, fontSize: 13, color: C.textSec }}>{lang === "es" ? "Detectar → Enmarcar → Stress-test → Traducir → Decidir → Monitorizar." : "Detect → Frame → Stress-test → Translate → Decide → Monitor."}</div>
          </div>
          <button onClick={() => setShowToolkitGuide(true)} style={{ fontFamily: F.mono, fontSize: 10, padding: "11px 18px", background: C.gold, color: C.bg, border: "none", borderRadius: 12, cursor: "pointer", fontWeight: 600 }}>{lang === "es" ? "ABRIR GUÍA →" : "OPEN GUIDE →"}</button>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div style={{ padding: "20px 24px", background: "var(--zrc-ml-banner-bg)", border: "1px solid var(--zrc-ml-border)", borderLeft: `3px solid ${C.violet}`, borderRadius: 22, overflow: "hidden", marginBottom: 32, display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div style={{ width: 32, height: 32, border: `1px solid ${C.violet}`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.violet} strokeWidth="1.2" aria-hidden="true">
              <circle cx="3" cy="4" r="1.6" /><circle cx="3" cy="12" r="1.6" /><circle cx="13" cy="8" r="1.6" /><circle cx="8" cy="8" r="1.2" />
              <path d="M4.4 4.8 7 7.4M4.4 11.2 7 8.6M9.2 8h2.2" />
            </svg>
          </div>
          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ fontFamily: F.mono, fontSize: 9, letterSpacing: "0.15em", color: C.violet, marginBottom: 6 }}>{t.mlBadge}</div>
            <p style={{ fontFamily: F.body, fontSize: 13, color: C.textSec, lineHeight: 1.6, margin: 0, fontWeight: 300 }}>{t.mlText}</p>
          </div>
        </div>
      </FadeIn>

      {user && !tierLoading && subStatus === "trialing" && (
        <FadeIn delay={0.15}>
          {(() => {
            const daysLeft = trialEnd ? Math.max(0, Math.ceil((new Date(trialEnd) - Date.now()) / 86400000)) : null;
            const urgent = daysLeft !== null && daysLeft <= 2;
            return (
              <div style={{
                marginBottom: 24, padding: "14px 20px", borderRadius: 18,
                background: urgent ? "rgba(239,68,68,0.08)" : C.goldDim,
                border: `1px solid ${urgent ? "rgba(239,68,68,0.3)" : C.goldBorder}`,
                display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12,
              }}>
                <span style={{ fontFamily: F.mono, fontSize: 11, color: urgent ? C.red : C.gold, letterSpacing: "0.06em" }}>
                  {lang === "es"
                    ? `ACCESO DE PRUEBA DE CUENTA · ${daysLeft != null ? `quedan ${daysLeft} día${daysLeft === 1 ? "" : "s"}` : "activa"}`
                    : `ACCOUNT TRIAL ACCESS · ${daysLeft != null ? `${daysLeft} day${daysLeft === 1 ? "" : "s"} left` : "active"}`}
                </span>
                <button
                  onClick={() => openPricing("upgrade")}
                  style={{ fontFamily: F.mono, fontSize: 10, letterSpacing: "0.1em", padding: "8px 18px", background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600, whiteSpace: "nowrap" }}
                >
                  {lang === "es" ? "VER PLANES →" : "VIEW PLANS →"}
                </button>
              </div>
            );
          })()}
        </FadeIn>
      )}

      {user && !tierLoading && subStatus === "expired" && (
        <FadeIn delay={0.15}>
          <div style={{
            marginBottom: 24, padding: "14px 20px", borderRadius: 18, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)",
            display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12,
          }}>
            <span style={{ fontFamily: F.mono, fontSize: 11, color: C.red, letterSpacing: "0.06em" }}>
              {lang === "es" ? "TU ACCESO DE PRUEBA DE CUENTA HA TERMINADO" : "YOUR ACCOUNT TRIAL ACCESS HAS ENDED"}
            </span>
            <button
              onClick={() => openPricing("upgrade")}
              style={{ fontFamily: F.mono, fontSize: 10, letterSpacing: "0.1em", padding: "8px 18px", background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600, whiteSpace: "nowrap" }}
            >
              {lang === "es" ? "SEGUIR CON ACCESO →" : "CONTINUE ACCESS →"}
            </button>
          </div>
        </FadeIn>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
        {TOOLS.map((tool, i) => {
          const locked = user && !tierLoading && !canAccess(tool);
          const checking = user && tierLoading && !!tool.requiredTier;
          return (
            <FadeIn key={i} delay={i * 0.08}>
              <div style={{ padding: 28, background: C.surface, border: `1px solid ${locked ? C.goldBorder : C.border}`, height: "100%", borderRadius: 20, display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: tool.status === "LIVE" ? C.green : tool.status === "BETA" ? C.amber : "transparent" }} />
                {locked && (
                  <div style={{ position: "absolute", top: 10, right: 10 }}>
                    <span style={{ fontFamily: F.mono, fontSize: 8, color: C.gold, background: C.goldDim, border: `1px solid ${C.goldBorder}`, padding: "2px 7px", letterSpacing: "0.1em" }}>INTELLIGENCE</span>
                  </div>
                )}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                    <span style={{ fontSize: 22, color: locked ? C.textMuted : C.gold, opacity: locked ? 0.4 : 0.6 }}>{tool.icon}</span>
                    <div style={{ display: "flex", gap: 4 }}>
                      {tool.ml && <Badge label="ML" variant="ml" />}
                      <Badge label={tool.status} variant={tool.status.toLowerCase()} />
                    </div>
                  </div>
                  <h3 style={{ fontFamily: F.body, fontSize: 19, fontWeight: 600, color: locked ? C.textSec : C.text, margin: "0 0 10px" }}>{tool.name}</h3>
                  <p style={{ fontFamily: F.body, fontSize: 12.5, color: C.textSec, lineHeight: 1.6, fontWeight: 300 }}>{tool.desc[lang]}</p>
                </div>
                {user ? (
                  checking ? (
                    <div style={{ marginTop: 20, fontFamily: F.mono, fontSize: 9, color: C.textMuted, letterSpacing: "0.1em" }}>
                      · · ·
                    </div>
                  ) : locked ? (
                    <button
                      onClick={() => setUpgradeTool(tool)}
                      style={{ marginTop: 20, fontFamily: F.mono, fontSize: 9, letterSpacing: "0.1em", padding: "7px 16px", background: C.goldDim, color: C.gold, border: `1px solid ${C.goldBorder}`, cursor: "pointer", alignSelf: "flex-start" }}
                    >
                      <LockIcon size={11} style={{ marginRight: 6 }} />{lang === "es" ? "DESBLOQUEAR →" : "UNLOCK →"}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleLaunch(tool)}
                      style={{ marginTop: 20, fontFamily: F.mono, fontSize: 9, letterSpacing: "0.1em", padding: "7px 16px", background: "transparent", color: C.gold, border: `1px solid ${C.goldBorder}`, cursor: "pointer", alignSelf: "flex-start" }}
                    >
                      {tool.status === "LIVE" ? "LAUNCH →" : tool.status === "BETA" ? "LAUNCH BETA →" : "NOTIFY ME"}
                    </button>
                  )
                ) : (
                  <button
                    onClick={() => tool.requiredTier ? openPricing("toolkit") : openLogin()}
                    style={{ marginTop: 20, padding: "12px 16px", background: C.goldDim, border: `1px solid ${C.goldBorder}`, textAlign: "center", width: "100%", cursor: "pointer" }}
                  >
                    <span style={{ fontFamily: F.mono, fontSize: 9, color: C.gold, letterSpacing: "0.1em" }}><LockIcon size={12} style={{ marginRight: 8 }} />{!tool.requiredTier ? (lang === "es" ? "Gratis con una cuenta" : "Free with an account") : (lang === "es" ? `Probar Intelligence · ${FOUNDER_TRIAL_DAYS} días` : `Try Intelligence · ${FOUNDER_TRIAL_DAYS} days`)}</span>
                  </button>
                )}
              </div>
            </FadeIn>
          );
        })}
      </div>

      <FadeIn delay={(TOOLS.length + 1) * 0.08}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "48px 0 20px" }}>
          <span style={{ fontFamily: F.mono, fontSize: 10, letterSpacing: "0.15em", color: C.textMuted }}>{t.soonLabel}</span>
          <div style={{ flex: 1, height: 1, background: C.border }} />
        </div>
        <p style={{ fontFamily: F.body, fontSize: 12.5, color: C.textMuted, lineHeight: 1.6, fontWeight: 300, margin: "0 0 20px" }}>{t.soonSub}</p>
      </FadeIn>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14, opacity: 0.7 }}>
        {TOOLS_SOON.map((tool, i) => (
          <FadeIn key={tool.name} delay={(TOOLS.length + 2 + i) * 0.08}>
            <div style={{ padding: 28, background: C.surface, border: `1px dashed ${C.border}`, height: "100%", borderRadius: 20, display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                  <span style={{ fontSize: 22, color: C.textMuted, opacity: 0.4 }}>{tool.icon}</span>
                  <div style={{ display: "flex", gap: 4 }}>
                    {tool.ml && <Badge label="ML" variant="ml" />}
                    <Badge label={t.soonLabel} variant="soon" />
                  </div>
                </div>
                <h3 style={{ fontFamily: F.body, fontSize: 19, fontWeight: 600, color: C.textSec, margin: "0 0 10px" }}>{tool.name}</h3>
                <p style={{ fontFamily: F.body, fontSize: 12.5, color: C.textMuted, lineHeight: 1.6, fontWeight: 300 }}>{tool.desc[lang]}</p>
              </div>
              <div style={{ marginTop: 20, fontFamily: F.mono, fontSize: 9, letterSpacing: "0.1em", padding: "7px 16px", color: C.textMuted, border: `1px solid ${C.border}`, alignSelf: "flex-start" }}>
                {t.soonLabel}
              </div>
            </div>
          </FadeIn>
        ))}
      </div>

      {!user && <FadeIn delay={0.3}><LockedOverlay message={t.locked} lang={lang} /></FadeIn>}

      {/* Upgrade CTA for legacy free members (no subscription row — pre-trial accounts) */}
      {user && !tierLoading && tier === "free" && subStatus === "none" && (
        <FadeIn delay={0.3}>
          <div style={{ marginTop: 28, padding: "20px 24px", borderRadius: 20, overflow: "hidden", background: C.goldDim, border: `1px solid ${C.goldBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontFamily: F.mono, fontSize: 9, color: C.gold, letterSpacing: "0.12em", marginBottom: 4 }}>INTELLIGENCE · FOUNDING</div>
              <p style={{ fontFamily: F.body, fontSize: 13, color: C.textSec, margin: 0, fontWeight: 300 }}>
                {lang === "es" ? "Desbloquea GeoRisk, Financial Intelligence System y Macro Pulse (beta). Consulta los planes y la oferta Founding." : "Unlock GeoRisk, Financial Intelligence System and Macro Pulse (beta). See plans and the Founding offer."}
              </p>
            </div>
            <button
              onClick={() => openPricing("upgrade")}
              style={{ fontFamily: F.mono, fontSize: 10, letterSpacing: "0.1em", padding: "10px 24px", background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600, whiteSpace: "nowrap" }}
            >
              {lang === "es" ? "VER PLANES →" : "VIEW PLANS →"}
            </button>
          </div>
        </FadeIn>
      )}

      {upgradeTool && (
        <UpgradeModal
          tool={upgradeTool}
          lang={lang}
          onClose={() => setUpgradeTool(null)}
          onOpenPricing={openPricing}
        />
      )}

      {showToolkitGuide && (
        <div style={{ position: "fixed", inset: 0, zIndex: 305, background: C.bg, overflowY: "auto", padding: "70px clamp(18px,5vw,64px)" }}>
          <button onClick={() => setShowToolkitGuide(false)} style={{ position: "fixed", top: 16, right: 24, zIndex: 306, fontFamily: F.mono, fontSize: 10, padding: "8px 18px", background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600 }}>✕ CLOSE GUIDE</button>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <div style={{ fontFamily: F.mono, fontSize: 9, color: C.gold, letterSpacing: "0.18em", marginBottom: 10 }}>ZRC INTELLIGENCE · OPERATING GUIDE</div>
            <h2 style={{ fontFamily: F.display, fontSize: "clamp(34px,5vw,54px)", fontWeight: 500, color: C.text, margin: "0 0 12px" }}>{lang === "es" ? "De la señal a una hipótesis de decisión" : "From signal to a decision hypothesis"}</h2>
            <p style={{ fontFamily: F.body, fontSize: 15, color: C.textSec, lineHeight: 1.7 }}>{lang === "es" ? "Usa las herramientas como un flujo analítico. Separa hechos, supuestos, outputs de modelo y juicio." : "Use the tools as an analytical workflow. Separate facts, assumptions, model outputs and judgement."}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 1, margin: "34px 0" }}>
              {[
                ["01 · DETECT","Observatory",lang === "es" ? "Identifica una señal material y formula una hipótesis de riesgo." : "Identify a material signal and formulate a risk hypothesis.",null],
                ["02 · FRAME","GeoRisk Index",lang === "es" ? "Sitúa el evento en el régimen general de riesgo." : "Place the event within the broader risk regime.",null],
                ["03 · STRESS-TEST","GeoRisk Dashboard",lang === "es" ? "Construye Base / Adverse / Relief; cambia un supuesto principal cada vez." : "Build Base / Adverse / Relief; change one major assumption at a time.","GeoRisk Dashboard"],
                ["04 · CHALLENGE","GeoRisk Predictive ML",lang === "es" ? "Contrasta la hipótesis con forecast IA/NLP y correlaciones." : "Challenge the hypothesis with AI/NLP forecasts and correlations.","GeoRisk Predictive ML"],
                ["05 · TRANSLATE","Macro Pulse",lang === "es" ? "Traduce el shock a inflación, tipos, liquidez, FX y bancos centrales." : "Translate the shock into inflation, rates, liquidity, FX and central banks.","Macro Pulse"],
                ["06 · CORPORATE","Financial Intelligence System",lang === "es" ? "Lleva el escenario a ingresos, márgenes, circulante, financiación y caja." : "Carry the scenario into revenue, margins, working capital, financing and cash flow.","Financial Intelligence System"],
              ].map(([step,name,desc,toolName]) => <div key={step} style={{ padding: 22, background: C.surface, border: `1px solid ${C.border}` }}>
                <div style={{ fontFamily: F.mono, fontSize: 8, color: C.gold, letterSpacing: "0.14em", marginBottom: 8 }}>{step}</div><div style={{ fontFamily: F.body, fontSize: 20, fontWeight:600, color: C.text }}>{name}</div><p style={{ fontFamily: F.body, fontSize: 12.5, color: C.textSec, lineHeight: 1.6, minHeight: 60 }}>{desc}</p>
                {toolName && <button onClick={() => { const tool=TOOLS.find(tl=>tl.name===toolName); if(!user){setShowToolkitGuide(false);openLogin();} else if(tool){setShowToolkitGuide(false);handleLaunch(tool);} }} style={{ fontFamily:F.mono,fontSize:9,color:C.gold,background:"transparent",border:`1px solid ${C.goldBorder}`,padding:"7px 12px",cursor:"pointer" }}>{lang==="es"?"ABRIR HERRAMIENTA →":"OPEN TOOL →"}</button>}
              </div>)}
            </div>
            <div style={{ padding: 24, background: C.surface2, border: `1px solid ${C.border}`, marginBottom: 20 }}><div style={{ fontFamily:F.mono,fontSize:9,color:C.gold,letterSpacing:"0.14em",marginBottom:10 }}>10-MINUTE INTELLIGENCE ROUTINE</div><div style={{fontFamily:F.body,fontSize:13,color:C.textSec,lineHeight:1.8}}>0–2 Observatory · 2–3 GeoRisk Index · 3–6 GeoRisk Dashboard · 6–8 GeoRisk ML / Macro Pulse · 8–10 Decision note.</div></div>
            <div style={{ padding:24,border:`1px solid ${C.goldBorder}`,background:C.goldDim,fontFamily:F.body,fontSize:13,color:C.textSec,lineHeight:1.9 }}><strong>1. Signal</strong> — What changed?<br/><strong>2. Transmission</strong> — Through which economic channels?<br/><strong>3. Scenario</strong> — Base / Adverse / Relief.<br/><strong>4. Exposure</strong> — Which assets, sectors or corporate variables?<br/><strong>5. Trigger</strong> — What confirms or invalidates the view?</div>
          </div>
        </div>
      )}

      {/* Tool overlays */}
      {showGeoRisk && !showAuth && (
        <div data-theme="dark" style={{ position: "fixed", inset: 0, zIndex: 300, background: C.bg, overflow: "auto" }}>
          <button onClick={() => setShowGeoRisk(false)} style={{ position: "fixed", top: 16, right: 24, zIndex: 301, fontFamily: F.mono, fontSize: 11, letterSpacing: "0.1em", padding: "8px 20px", background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600 }}>
            {lang === "es" ? "✕ CERRAR PANEL" : "✕ CLOSE DASHBOARD"}
          </button>
          {geoRiskContext === "eu-critical-materials" && (
            <p role="status" style={{ margin: 0, padding: "58px 24px 12px", color: C.textSec }}>
              {lang === "es" ? "Contexto del Observatorio · Unión Europea. Los indicadores son regionales y el simulador no estima precios de materias primas específicas." : "Observatory context · European Union. Indicators are regional and the simulator does not estimate prices for individual raw materials."}
            </p>
          )}
          <GeoRiskDashboard countryContext={geoRiskContext ? null : countryContext} />
        </div>
      )}

      {showGeoRiskML && (
        <div data-theme="dark" style={{ position: "fixed", inset: 0, zIndex: 300, background: C.bg, overflow: "auto" }}>
          <button aria-label="Cerrar GeoRisk ML" onClick={() => setShowGeoRiskML(false)} style={{ position: "sticky", top: 8, margin: "8px 12px 0 auto", display: "block", borderRadius: 10, zIndex: 301, fontFamily: F.mono, fontSize: 11, letterSpacing: "0.1em", padding: "8px 20px", background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600 }}>
            ✕ CERRAR ML
          </button>
          <GeoRiskML />
        </div>
      )}

      {showVisor && (
        <div style={{ position: "fixed", inset: 0, zIndex: 300, background: C.bg, overflow: "auto" }}>
          <button onClick={() => setShowVisor(false)} style={{ position: "fixed", top: 16, right: 24, zIndex: 301, fontFamily: F.mono, fontSize: 11, letterSpacing: "0.1em", padding: "8px 20px", background: C.gold, color: C.bg, border: "none", cursor: "pointer", fontWeight: 600 }}>
            ✕ CLOSE VISOR
          </button>
          <RealEstateVisor
            pendingReport={pendingVisorReport}
            onReportHandled={() => setPendingVisorReport(null)}
            useAuth={useAuth}
          />
        </div>
      )}

      {showFIS && (
        <div data-theme="dark" style={{ position: "fixed", inset: 0, zIndex: 300, background: C.bg, overflow: "auto" }}>
          <FinancialIntelligenceSystem lang={lang} onClose={() => setShowFIS(false)} />
        </div>
      )}

      {showMacroPulse && (
        <div data-theme="dark" style={{ position: "fixed", inset: 0, zIndex: 300, background: C.bg, overflow: "auto" }}>
          <MacroPulse onClose={() => setShowMacroPulse(false)} />
        </div>
      )}
    </Sec>
  );
};

// Native touch scrolling, mouse dragging and keyboard navigation share one rail.
const CardRail = ({ children, label, lang, className = '' }) => {
  const rail = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);
  const [position, setPosition] = useState({ start: true, end: false });
  const update = useCallback(() => {
    const node = rail.current;
    if (node) setPosition({ start: node.scrollLeft <= 2, end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 2 });
  }, []);
  useEffect(() => {
    const node = rail.current;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [update, children]);
  const step = (direction) => {
    const node = rail.current;
    const card = node.firstElementChild;
    node.scrollBy({ left: direction * ((card?.getBoundingClientRect().width || node.clientWidth) + 16), behavior: "smooth" });
  };
  const stop = (event) => {
    drag.current = null;
    rail.current?.classList.remove("is-dragging");
    if (rail.current?.hasPointerCapture(event.pointerId)) rail.current.releasePointerCapture(event.pointerId);
  };
  return <div className="zrc-card-carousel">
    <div className="zrc-rail-toolbar"><span>{lang === "es" ? "Desliza o arrastra para explorar" : "Swipe or drag to explore"}</span>
      <div><button type="button" aria-label={lang === "es" ? "Tarjetas anteriores" : "Previous cards"} disabled={position.start} onClick={() => step(-1)}>←</button><button type="button" aria-label={lang === "es" ? "Tarjetas siguientes" : "Next cards"} disabled={position.end} onClick={() => step(1)}>→</button></div>
    </div>
    <div ref={rail} className={["zrc-card-rail", className].filter(Boolean).join(" ")} role="region" aria-label={label} tabIndex={0} onScroll={update}
      onKeyDown={event => { if (event.target === event.currentTarget && ["ArrowLeft", "ArrowRight"].includes(event.key)) { event.preventDefault(); step(event.key === "ArrowLeft" ? -1 : 1); } }}
      onPointerDown={event => { moved.current = false; if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("button,a,input")) return; drag.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft }; }}
      onPointerMove={event => { const start = drag.current; if (!start) return; const distance = event.clientX - start.x; if (!moved.current && Math.abs(distance) < 6) return; moved.current = true; event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.classList.add("is-dragging"); event.currentTarget.scrollLeft = start.scroll - distance; }}
      onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={() => { drag.current = null; rail.current?.classList.remove("is-dragging"); }}
      onPointerLeave={event => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) drag.current = null; }}
      onClickCapture={event => { if (moved.current) { event.preventDefault(); event.stopPropagation(); moved.current = false; } }}>
      {children}
    </div>
  </div>;
};

const Brokerage = ({ lang }) => {
  const t = T[lang].brok;
  const { requireAuth } = useAuth();
  const [modal, setModal] = useState(null);
  const [formContext, setFormContext] = useState("");
  const [category, setCategory] = useState("all");

  const openTeaser = (op) => {
    requireAuth(() => {
      setFormContext(`${T[lang].form.teaserTitle}: ${op.name}`);
      setModal("teaser");
    });
  };

  return (
    <Sec id="brokerage">
      <SH label={t.label} title={lang === "es" ? "Oportunidades seleccionadas" : "Selected opportunities"} sub={lang === "es" ? "Inmobiliario, M&A e inversión en un único catálogo. Información adicional bajo solicitud y confidencialidad." : "Real estate, M&A and investment in one catalogue. Further details on request and subject to confidentiality."} />
      <div className="zrc-opportunity-filters" role="group" aria-label={lang === "es" ? "Tipo de oportunidad" : "Opportunity category"}>
        {[["all", lang === "es" ? "Todas" : "All"], ["property", lang === "es" ? "Inmobiliario" : "Real estate"], ["corporate", lang === "es" ? "Corporativas" : "Corporate"]].map(([key, label]) => <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)}>{label} · {key === "all" ? OPS.length + ADVISORY_MANDATES.length : key === "property" ? OPS.length : ADVISORY_MANDATES.length}</button>)}
      </div>
      <CardRail key={category} className="zrc-opportunity-rail" label={lang === "es" ? "Catálogo de oportunidades" : "Opportunity catalogue"} lang={lang}>
        {category !== "corporate" && OPS.map((op, i) => (
          <FadeIn key={op.id} delay={i * 0.08}>
            <article className="zrc-advisory-mandate">
              <div className="zrc-advisory-mandate-top"><span>{op.type}</span><span className="zrc-advisory-tag">{lang === "es" ? "CONFIDENCIAL" : "CONFIDENTIAL"}</span></div>
              <div className="zrc-advisory-mandate-body">
                <span className="zrc-advisory-index">{String(i+1).padStart(2,"0")} / {String(OPS.length).padStart(2,"0")}</span>
                <h4>{op.name}</h4><p className="zrc-advisory-location">{op.loc}</p>
                <p className="zrc-advisory-detail">{lang === "es" ? "Disponibilidad y datos del activo por confirmar." : "Availability and asset details subject to confirmation."}</p>
              </div>
              <button type="button" className="zrc-advisory-cta" onClick={() => openTeaser(op)}>{lang === "es" ? "SOLICITAR INFORMACIÓN" : "REQUEST DETAILS"}</button>
            </article>
          </FadeIn>
        ))}
        {category !== "property" && ADVISORY_MANDATES.map((op,i)=><article key={op.id} className="zrc-advisory-mandate">
          <div className="zrc-advisory-mandate-top"><span>{op.sector[lang==="es"?0:1]}</span><span className="zrc-advisory-tag">{lang==="es"?"CONFIDENCIAL":"CONFIDENTIAL"}</span></div>
          <div className="zrc-advisory-mandate-body"><span className="zrc-advisory-index">{String(i+1).padStart(2,"0")} / {String(ADVISORY_MANDATES.length).padStart(2,"0")}</span>
          <h4>{op.title[lang==="es"?0:1]}</h4><p className="zrc-advisory-location">{op.area[lang==="es"?0:1]}</p>
          <p className="zrc-advisory-detail">{op.description[lang==="es"?0:1]}</p>
          <span className="zrc-advisory-service">{op.service[lang==="es"?0:1]}</span></div>
          <button type="button" className="zrc-advisory-cta" onClick={()=>requireAuth(()=>{setFormContext(`Advisory · ${op.title[lang==="es"?0:1]}`);setModal("teaser");})}>{lang==="es"?"SOLICITAR INFORMACIÓN":"REQUEST DETAILS"}</button>
        </article>)}
      </CardRail>
      <Modal open={modal === "teaser"} onClose={() => setModal(null)} title={T[lang].form.teaserTitle}>
        <ContactForm context={formContext} onClose={() => setModal(null)} lang={lang} />
      </Modal>
    </Sec>
  );
};

const Advisory = ({ lang, onContact }) => {
  const t = T[lang].adv;

  return (
    <Sec id="advisory">
      <div className="zrc-advisory-intro">
      <SH label={t.label} title={t.title} sub={t.sub} />
      </div>
      <div className="zrc-services-grid">
        {SERVICES.map((s, i) => (
          <FadeIn key={i} delay={i * 0.08}>
            <div style={{ padding: "28px 24px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, position: "relative" }}>
              <h3 style={{ fontFamily: F.body, fontSize: 20, fontWeight: 600, color: C.text, margin: "0 0 10px" }}>{s.title[lang]}</h3>
              <p style={{ fontFamily: F.body, fontSize: 13, color: C.textSec, lineHeight: 1.6, fontWeight: 300 }}>{s.desc[lang]}</p>
            </div>
          </FadeIn>
        ))}
      </div>
      <a href="#brokerage" className="zrc-opportunities-link">{lang === "es" ? "Ver todas las oportunidades de inversión →" : "Explore all investment opportunities →"}</a>
      <FadeIn delay={0.2}>
        <div style={{ marginTop: 32, padding: "24px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontFamily: F.mono, fontSize: 10, color: C.gold, letterSpacing: "0.1em", marginBottom: 4 }}>{lang === "es" ? "TU OPERACIÓN" : "YOUR TRANSACTION"}</div>
            <p style={{ fontFamily: F.body, fontSize: 13, color: C.textSec, margin: 0 }}>{lang === "es" ? "Cuéntanos qué estás valorando. Trataremos tu consulta de forma confidencial." : "Tell us what you are considering. We will treat your enquiry confidentially."}</p>
          </div>
          <button onClick={onContact} style={{ fontFamily: F.mono, fontSize: 10, letterSpacing: "0.1em", padding: "10px 24px", background: C.gold, color: C.bg, border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 600, whiteSpace: "nowrap" }}>
            {lang === "es" ? "CONSULTAR →" : "INQUIRE →"}
          </button>
        </div>
      </FadeIn>
    </Sec>
  );
};

const Academia = ({ lang }) => {
  const t = T[lang].acad;
  const { requireAuth } = useAuth();
  const [modal, setModal] = useState(null);
  const [formContext, setFormContext] = useState("");
  const [category, setCategory] = useState("all");

  const openEnroll = (course) => {
    requireAuth(() => {
      setFormContext(`${T[lang].form.enrollTitle}: ${course.title[lang]}`);
      setModal("enroll");
    });
  };

  return (
    <Sec id="academia">
      <SH label={t.label} title={t.title} sub={t.sub} />
      <article className="zrc-academia-sample">
        <span>{lang === "es" ? "LECCIÓN DE MUESTRA" : "SAMPLE LESSON"}</span>
        <h3>{lang === "es" ? "Del titular geopolítico al flujo de caja" : "From geopolitical headlines to cash flow"}</h3>
        <p>{lang === "es" ? "Caso ficticio: una importadora paga 8.000 € al día al embarcar. El tránsito pasa de 30 a 45 días. ¿Cuánta caja adicional queda inmovilizada?" : "Fictional case: an importer pays €8,000 a day at shipment. Transit time rises from 30 to 45 days. How much more cash is tied up?"}</p>
        <details><summary>{lang === "es" ? "Ver cálculo y cómo usarlo" : "See the calculation and how to use it"}</summary>
          <p>{lang === "es" ? "8.000 € × 15 días = 120.000 € más en tránsito, con compras y plazos de pago constantes. No es una pérdida ni un pago único. Usa la previsión de caja semanal para saber cuándo faltará liquidez y valorar si conviene renegociar plazos." : "€8,000 × 15 days = €120,000 more in transit, with constant purchases and payment terms. This is neither a loss nor a one-off payment. Use a weekly cash forecast to see when liquidity could run short and assess whether to renegotiate terms."}</p>
        </details>
      </article>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: 16 }}>
        {COURSES.map((c, i) => (
          <FadeIn key={c.id} delay={i * 0.06}>
            <div style={{ padding: "24px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Badge label={lang === "es" ? "EN PREPARACIÓN" : "IN DEVELOPMENT"} variant="monitor" />

              </div>
              <h3 style={{ fontFamily: F.body, fontSize: 18, fontWeight: 600, color: C.text, margin: 0, lineHeight: 1.3 }}>{c.title[lang]}</h3>

              {c.status === "ENROLLING" && (
                <button onClick={() => openEnroll(c)} style={{ fontFamily: F.mono, fontSize: 9, letterSpacing: "0.1em", padding: "7px 14px", background: "transparent", color: C.gold, border: `1px solid ${C.goldBorder}`, borderRadius: 10, cursor: "pointer", alignSelf: "flex-start" }}>
                  {lang === "es" ? "AVISADME CUANDO ABRA →" : "NOTIFY ME WHEN IT OPENS →"}
                </button>
              )}
            </div>
          </FadeIn>
        ))}
      </div>
      <Modal open={modal === "enroll"} onClose={() => setModal(null)} title={T[lang].form.enrollTitle}>
        <ContactForm context={formContext} onClose={() => setModal(null)} lang={lang} />
      </Modal>
    </Sec>
  );
};



const LegalModal = ({ open, onClose, content }) => {
  if (!open || !content) return null;
  return (
    <Modal open={open} onClose={onClose} title={content.title}>
      <p style={{ fontFamily: F.mono, fontSize: 9, letterSpacing: "0.1em", color: C.textMuted, marginTop: 0, marginBottom: 20 }}>{content.updated}</p>
      {content.sections.map((s, i) => (
        <div key={i} style={{ marginBottom: 18 }}>
          <h4 style={{ fontFamily: F.body, fontSize: 13, fontWeight: 600, color: C.text, margin: "0 0 6px" }}>{s.h}</h4>
          {s.p.map((para, j) => (
            <p key={j} style={{ fontFamily: F.body, fontSize: 13, lineHeight: 1.6, color: C.textSec, margin: "0 0 8px" }}>{para}</p>
          ))}
        </div>
      ))}
    </Modal>
  );
};

const Footer = ({ lang }) => {
  const t = T[lang].footer;
  const [legalModal, setLegalModal] = useState(null);
  return (
    <footer style={{ borderTop: `1px solid ${C.border}`, padding: "40px clamp(16px,4vw,48px)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 }}>
          <button onClick={() => setLegalModal("privacy")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: F.mono, fontSize: 9, letterSpacing: "0.08em", color: C.textMuted, textDecoration: "underline", textUnderlineOffset: 3 }}>
            {t.privacyLink}
          </button>
          <button onClick={() => setLegalModal("legal")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: F.mono, fontSize: 9, letterSpacing: "0.08em", color: C.textMuted, textDecoration: "underline", textUnderlineOffset: 3 }}>
            {t.legalLink}
          </button>
        </div>
        <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <span style={{ fontFamily: F.mono, fontSize: 9, color: C.textMuted, letterSpacing: "0.08em" }}>{t.legal}</span>
          <span style={{ fontFamily: F.mono, fontSize: 9, color: C.textMuted, letterSpacing: "0.15em" }}>{t.loc}</span>
        </div>
      </div>
      <LegalModal open={!!legalModal} onClose={() => setLegalModal(null)} content={legalModal ? LEGAL_TEXT[lang][legalModal] : null} />
    </footer>
  );
};

const GeoRiskAccessHub = ({lang,onOpenMap,onNav,countryContext}) => {
  const {user,openPricing,openLogin}=useAuth();
  const {tier,status,loading}=useSubscription(user?.email);
  const eligible=!loading && user && status!=="expired" && (tier==="intelligence" || tier==="institutional");
  const tr=(es,en)=>lang==="es"?es:en;
  // Match the site's SH typography and palette instead of inheriting browser serif/button defaults.
  const card={padding:"clamp(20px,2.5vw,28px)",borderRadius:18,border:`1px solid ${C.border}`,background:C.surface,display:"flex",flexDirection:"column",gap:12,minWidth:0};
  const action={display:"inline-flex",alignItems:"center",justifyContent:"center",minHeight:42,border:`1px solid ${C.goldBorder}`,background:C.goldDim,color:C.gold,padding:"10px 15px",borderRadius:10,fontFamily:F.mono,fontWeight:600,letterSpacing:"0.025em",cursor:"pointer",textDecoration:"none",fontSize:10,lineHeight:1.35,textAlign:"center"};
  const eyebrow={fontFamily:F.mono,fontSize:10,letterSpacing:"0.16em",fontWeight:600,color:C.gold};
  return <section id="georisk-suite" aria-label={tr("Niveles de acceso a GeoRisk Intelligence","GeoRisk Intelligence access levels")} style={{maxWidth:1100,margin:"0 auto",padding:"clamp(48px,6vw,78px) clamp(16px,4vw,48px)"}}>
    <div style={{marginBottom:28}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14,flexWrap:"wrap"}}>
        <span className="zrc-section-label" style={{fontFamily:F.mono,fontSize:11,color:"var(--zrc-label)",letterSpacing:"0.18em",fontWeight:500}}>ZRC · GEORISK INTELLIGENCE</span>
        <span aria-live="polite" style={{fontFamily:F.mono,fontSize:9,color:C.textMuted,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 10px",letterSpacing:"0.04em"}}>{loading?tr("Comprobando acceso…","Checking access…"):eligible?tr("Intelligence · acceso activo","Intelligence · active access"):tr("Exploración pública","Public exploration")}</span>
      </div>
      <h2 style={{fontFamily:F.display,fontSize:"clamp(28px,4vw,42px)",fontWeight:500,lineHeight:1.2,letterSpacing:"-0.015em",margin:0,color:C.text}}>{tr("Una plataforma. Dos niveles de análisis.","One platform. Two levels of analysis.")}</h2>
      <p style={{fontFamily:F.body,fontSize:15,fontWeight:300,color:C.textSec,lineHeight:1.65,maxWidth:720,margin:"12px 0 0"}}>{tr("Explora el contexto geopolítico y las fichas de país gratuitamente. Intelligence añade herramientas de escenarios y análisis cuantitativo para miembros con acceso vigente.","Explore geopolitical context and country profiles for free. Intelligence adds scenario and quantitative analysis tools for eligible members.")}</p>
    </div>
    {countryContext && <div role="status" style={{fontFamily:F.body,fontSize:13,padding:"14px 18px",borderRadius:12,border:`1px solid ${C.goldBorder}`,background:C.goldDim,marginBottom:16,color:C.textSec,lineHeight:1.65}}><strong style={{color:C.gold}}>{tr("País seleccionado: ","Selected country: ")}{countryContext.name}</strong><span style={{display:"block",fontSize:12}}>{tr("Contexto conservado desde el mapa. Los escenarios requieren configurar manualmente la región y exposición; no se ha aplicado calibración automática por país.","Context preserved from the map. Scenarios require manually setting region and exposure; no automatic country calibration has been applied.")}</span></div>}
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,300px),1fr))",gap:16,alignItems:"stretch"}}>
      <article style={card}>
        <div style={{...eyebrow,color:C.green}}>{tr("01 · ACCESO PÚBLICO","01 · PUBLIC ACCESS")}</div>
        <h3 style={{fontFamily:F.body,fontSize:23,fontWeight:600,lineHeight:1.2,margin:0,color:C.text}}>{tr("Explorar y comprender","Explore and understand")}</h3>
        <p style={{fontFamily:F.body,fontSize:14,fontWeight:300,color:C.textSec,lineHeight:1.7,margin:"0 0 10px"}}>{tr("Mapa interactivo, fichas de país, índice semanal ZRC-GRI y evidencia histórica GPR. Cada medida mantiene su metodología y procedencia.","Interactive map, country profiles, weekly ZRC-GRI index and historical GPR evidence. Each measure retains its own methodology and provenance.")}</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:9,marginTop:"auto"}}>
          <button type="button" style={action} onClick={onOpenMap}>{tr("Abrir mapa →","Open map →")}</button>
          <a style={action} href="/inteligencia/paises/">{tr("Fichas país →","Country profiles →")}</a>
          <button type="button" style={action} onClick={()=>onNav("georisk-index")}>{tr("Índice →","Index →")}</button>
        </div>
      </article>
      <article style={{...card,border:`1px solid ${C.goldBorder}`}}>
        <div style={eyebrow}>02 · INTELLIGENCE · {tr("SUSCRIPCIÓN","SUBSCRIPTION")}</div>
        <h3 style={{fontFamily:F.body,fontSize:23,fontWeight:600,lineHeight:1.2,margin:0,color:C.text}}>{tr("Analizar y decidir","Analyze and decide")}</h3>
        <p style={{fontFamily:F.body,fontSize:14,fontWeight:300,color:C.textSec,lineHeight:1.7,margin:"0 0 10px"}}>{tr("Simulador de escenarios, sensibilidad regional y sectorial y GeoRisk ML experimental. Las previsiones solo se habilitan cuando superan las validaciones de datos.","Scenario simulator, regional and sector sensitivity, and experimental GeoRisk ML. Forecasts are only enabled after data validation.")}</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:9,marginTop:"auto"}}>
          <button type="button" disabled={!!user&&loading} style={{...action,...(!eligible?{background:C.gold,color:C.bg}:{}),...(user&&loading?{opacity:.6}: {})}} onClick={()=>eligible?onNav("intelligence"):openPricing("georisk")}>{loading&&user?tr("Comprobando acceso…","Checking access…"):eligible?tr("Abrir herramientas →","Open tools →"):tr(`Probar Intelligence · ${FOUNDER_TRIAL_DAYS} días`,`Try Intelligence · ${FOUNDER_TRIAL_DAYS} days`)}</button>
          {!eligible&&!loading&&!user&&<button type="button" style={action} onClick={openLogin}>{tr("Ya tengo cuenta","I already have an account")}</button>}
        </div>
      </article>
    </div>
    <p style={{fontFamily:F.body,fontSize:11,color:C.textMuted,lineHeight:1.65,margin:"16px 0 0"}}>{tr("El mapa, el índice, el GPR y las fichas de país no comparten una escala de riesgo calibrada. Los escenarios no son predicciones verificadas.","The map, index, GPR and country profiles do not share a calibrated risk scale. Scenarios are not verified predictions.")}</p>
  </section>;
};

const ZRCPlatform = () => {
  const [lang, setLang] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "es");
  const readPublication = () => OBSERVATORY_PUBLICATIONS.find(item => `#${item.id}` === window.location.hash)?.id ?? null;
  const [publication, setPublication] = useState(() => typeof window === "undefined" ? null : readPublication());
  useEffect(() => {
    const sync = () => setPublication(readPublication());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    if (publication) window.scrollTo({top:0,behavior:"instant"});
    else if (window.location.hash === "#observatory" || window.location.hash === "#intelligence") document.getElementById(window.location.hash.slice(1))?.scrollIntoView({block:"start"});
  }, [publication]);
  const [icPage, setIcPage] = useState(null);
  const [advisoryContact, setAdvisoryContact] = useState(false);
  // Público, sin login — el mapa es el imán de tráfico/SEO de la familia
  // GeoRisk, así que su apertura no pasa por ningún gate de auth/tier
  // (a diferencia de showGeoRisk/showGeoRiskML, que solo se activan desde
  // botones ya protegidos dentro de Intelligence).
  const [showWorldMap, setShowWorldMap] = useState(false);
  const [georiskCountryContext,setGeoriskCountryContext] = useState(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const onNav = (id) => {
    if (id === "inner-circle") { openInnerCircle("inner-circle-private"); return; }
    if (id === "mapa-geopolitico") { openWorldMap(); return; }
    if (id === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Full-screen overlays (Inner Circle, world map) get their own history
  // entry, so the browser back button / iOS back swipe closes the overlay
  // and returns to the page instead of leaving the site. Closing from a
  // button goes through history.back() when we pushed that entry, keeping
  // the history stack clean.
  const baseUrl = () => window.location.pathname + window.location.search;
  const openOverlay = (overlay, hash) => {
    if (window.history.state?.zrcOverlay) window.history.replaceState({ zrcOverlay: overlay }, "", hash);
    else window.history.pushState({ zrcOverlay: overlay }, "", hash);
  };
  const closeOverlay = (applyClose) => {
    if (window.history.state?.zrcOverlay) {
      window.history.back(); // popstate handler below applies the close
    } else {
      applyClose();
      window.history.replaceState(null, "", baseUrl());
    }
  };
  useEffect(() => {
    const onPop = (e) => {
      const overlay = e.state?.zrcOverlay || null;
      setShowWorldMap(overlay === "world-map");
      setIcPage(overlay === "inner-circle" || overlay === "inner-circle-private" ? overlay : null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const openInnerCircle = (page) => {
    setIcPage(page);
    openOverlay(page, "#inner-circle");
  };
  const closeInnerCircle = () => closeOverlay(() => setIcPage(null));
  useEffect(() => {
    if (icPage) document.querySelector("[data-ic-overlay]")?.focus();
  }, [icPage]);

  const openWorldMap = () => {
    // An eager import rejection would otherwise surface as an unhandled error
    // alongside React.lazy's own error boundary (notably after a deployment).
    loadGeoRiskWorldMap().catch(() => {});
    setShowWorldMap(true);
    openOverlay("world-map", "#mapa-geopolitico");
  };
  const closeWorldMap = () => closeOverlay(() => setShowWorldMap(false));

  // Deep links (e.g. shared on LinkedIn as /#georisk-index) load the page
  // fresh — the browser tries to jump to the hash before React has
  // rendered that section, so the native jump silently fails and nothing
  // retries it afterward. Do it ourselves once the page has painted.
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const t = setTimeout(() => onNav(hash), 150);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthProvider lang={lang}>
    <IcLocaleProvider lang={lang} onChange={setLang}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: ${C.bg}; color: ${C.text}; }
        @keyframes tickerScroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        html { scroll-behavior: smooth; scroll-padding-top: 132px; }
        button { font: inherit; }
        button:focus-visible { outline: 2px solid ${C.gold}; outline-offset: 3px; }
        nav button { transition: color 0.18s ease, background-color 0.18s ease, border-color 0.18s ease, transform 0.18s ease; }
        nav button:hover { color: ${C.text}; }
        section[id] { scroll-margin-top: 132px; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: ${C.borderHover}; border-radius: 999px; }
        html { overflow-x: hidden; }
        body { overflow-x: hidden; }

        .zrc-card-rail { display:flex; gap:16px; overflow-x:auto; overscroll-behavior-x:contain; scroll-snap-type:x mandatory; scrollbar-width:thin; scrollbar-color:${C.gold} ${C.surface2}; padding:4px 2px 16px; cursor:grab; }
        .zrc-card-rail > * { flex:0 0 calc((100% - 32px)/3); min-width:0; scroll-snap-align:start; }
        .zrc-card-rail > *:not(.zrc-advisory-mandate) > div { height:100%; box-sizing:border-box; }
        .zrc-card-rail.is-dragging { cursor:grabbing; scroll-snap-type:none; user-select:none; }
        .zrc-card-rail:focus-visible, .zrc-rail-toolbar button:focus-visible, .zrc-opportunity-filters button:focus-visible { outline:2px solid ${C.gold}; outline-offset:3px; }
        .zrc-rail-toolbar { display:flex; justify-content:space-between; align-items:center; gap:12px; margin:0 0 12px; color:${C.textSec}; font:11px ${F.body}; }
        .zrc-rail-toolbar > div { display:flex; gap:8px; }
        .zrc-rail-toolbar button { min-width:44px; min-height:44px; border:1px solid ${C.border}; border-radius:50%; background:${C.surface}; color:${C.text}; cursor:pointer; font-size:18px; }
        .zrc-rail-toolbar button:disabled { opacity:.35; cursor:default; }
        .zrc-opportunity-filters { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:20px; }
        .zrc-opportunity-filters button { min-height:44px; padding:9px 16px; border:1px solid ${C.border}; border-radius:999px; color:${C.textSec}; background:${C.surface}; cursor:pointer; font:11px ${F.body}; }
        .zrc-opportunity-filters button[aria-pressed="true"] { color:${C.gold}; border-color:${C.gold}; background:${C.surface2}; }
        .zrc-opportunities-link { display:inline-block; margin-top:16px; color:${C.gold}; font:13px ${F.body}; }
        @media(max-width:1000px) { .zrc-card-rail > * { flex-basis:calc((100% - 16px)/2.2); } }
        @media(max-width:640px) { .zrc-card-rail > * { flex-basis:88%; } }
        @media(prefers-reduced-motion:reduce) { .zrc-card-rail { scroll-behavior:auto; } }
        .zrc-advisory-intro { padding:20px 24px 4px; margin:0 0 24px; background:linear-gradient(110deg,rgba(29,68,112,.08),rgba(176,139,77,.09)); border:1px solid ${C.border}; border-radius:20px; }
        .zrc-advisory-mandates-heading { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px; margin:36px 0 18px; }
        .zrc-advisory-count { background:${C.surface2}; border:1px solid ${C.goldBorder}; color:${C.gold}; border-radius:999px; padding:9px 13px; font:600 10px ${F.mono}; letter-spacing:.08em; }
        .zrc-advisory-mandates-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr)); gap:18px; }
        .zrc-advisory-mandate { display:flex; flex-direction:column; overflow:hidden; min-width:0; background:${C.surface}; border:1px solid ${C.goldBorder}; border-radius:20px; box-shadow:0 9px 28px rgba(18,42,74,.08); transition:transform .2s ease,box-shadow .2s ease; }
        .zrc-opportunity-rail .zrc-advisory-mandate-top { height: 64px; min-height: 64px; box-sizing: border-box; }
        .zrc-opportunity-rail > .zrc-advisory-mandate > .zrc-advisory-mandate-body { height: auto; }
        .zrc-opportunity-rail { align-items: stretch; }
        .zrc-opportunity-rail > * { align-self: stretch; }
        .zrc-opportunity-rail > * > .zrc-advisory-mandate { height: 100%; box-sizing: border-box; }
        .zrc-advisory-mandate:hover { transform:translateY(-3px); box-shadow:0 14px 32px rgba(18,42,74,.12); }
        .zrc-advisory-mandate-top { padding:14px 18px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; background:linear-gradient(110deg,rgba(29,68,112,.13),rgba(176,139,77,.09)); border-bottom:1px solid ${C.border}; font:600 10px ${F.mono}; letter-spacing:.08em; color:${C.gold}; }
        .zrc-advisory-tag { background:${C.surface}; border:1px solid ${C.goldBorder}; border-radius:999px; padding:5px 8px; font-size:8px; }
        .zrc-advisory-mandate-body { padding:21px 20px; flex:1; display:flex; flex-direction:column; }
        .zrc-advisory-index { color:${C.gold}; font:600 10px ${F.mono}; letter-spacing:.1em; }
        .zrc-advisory-mandate h4 { color:${C.text}; font:400 23px/1.25 ${F.display}; margin:12px 0 7px; }
        .zrc-advisory-location { color:${C.textMuted}; font:10px ${F.mono}; margin:0 0 17px; }
        .zrc-advisory-detail { color:${C.textSec}; font:13px/1.65 ${F.body}; margin:0 0 18px; }
        .zrc-advisory-service { display:inline-block; align-self:flex-start; margin-top:auto; padding:7px 10px; border-radius:9px; background:${C.surface2}; color:${C.gold}; font:600 10px ${F.mono}; }
        .zrc-advisory-cta { display:block; width:calc(100% - 36px); margin:0 18px 18px; padding:13px 10px; background:${C.surface2}; border:1px solid ${C.goldBorder}; border-radius:10px; color:${C.gold}; font:600 10px ${F.mono}; cursor:pointer; }
        @media (max-width: 640px) {
          .zrc-opportunity-rail > * { flex-basis: 100%; }
          .zrc-opportunity-rail .zrc-advisory-mandate-top { padding: 16px 20px; font-size: .8125rem; }
          .zrc-opportunity-rail .zrc-advisory-tag { font-size: .6875rem; }
          .zrc-opportunity-rail .zrc-advisory-mandate-body { padding: 20px; }
          .zrc-opportunity-rail .zrc-advisory-mandate h4 { font-size: 1.875rem; line-height: 1.15; }
          .zrc-opportunity-rail .zrc-advisory-location { font-size: .875rem; line-height: 1.45; }
          .zrc-opportunity-rail .zrc-advisory-detail { font-size: 1rem; line-height: 1.5; }
          .zrc-opportunity-rail .zrc-advisory-service { font-size: .875rem; line-height: 1.4; }
          .zrc-opportunity-rail .zrc-advisory-cta { min-height: 48px; font-size: .8125rem; }
        }
        .zrc-advisory-cta:hover { background:${C.gold}; color:${C.bg}; }
        @media(max-width:640px){.zrc-advisory-intro{padding:18px}.zrc-advisory-mandates-heading{margin-top:26px}.zrc-advisory-mandates-grid{gap:14px}}
        .zrc-ticker-lane { -webkit-mask-image:linear-gradient(90deg, transparent 0, #000 24px, #000 calc(100% - 24px), transparent 100%); mask-image:linear-gradient(90deg, transparent 0, #000 24px, #000 calc(100% - 24px), transparent 100%); }
        .zrc-ticker-lane { scrollbar-width:none; -webkit-overflow-scrolling:touch; overscroll-behavior-x:contain; }
        .zrc-ticker-lane::-webkit-scrollbar { display:none; }
        .zrc-ticker-item { display:inline-flex; align-items:center; gap:10px; height:44px; padding:0 24px; border-right:1px solid ${C.border}; font-family:${F.mono}; font-variant-numeric:tabular-nums; }
        .zrc-ticker-item > span { line-height:1; }
        .zrc-ticker-sym { font-size:10px; color:${C.textMuted}; letter-spacing:.05em; }
        .zrc-ticker-val { font-size:11px; color:${C.text}; font-weight:500; }
        .zrc-ticker-chg { font-size:10px; font-weight:500; }
        @media (max-width: 640px) {
          .zrc-ticker-item { gap:6px; padding:0 14px; }
          .zrc-ticker-sym { font-size:9.5px; letter-spacing:.02em; }
          .zrc-ticker-val { font-size:11px; }
          .zrc-ticker-chg { font-size:10px; }
          .zrc-ticker-live { padding:0 12px !important; }
          .zrc-ticker-live-label { display:none; }
          .zrc-ticker-lane { -webkit-mask-image:linear-gradient(90deg, transparent 0, #000 14px, #000 calc(100% - 14px), transparent 100%); mask-image:linear-gradient(90deg, transparent 0, #000 14px, #000 calc(100% - 14px), transparent 100%); }
        }
        .zrc-brand { display:flex; align-items:center; gap:10px; flex-shrink:0; border:0; padding:8px 4px; background:transparent; cursor:pointer; }
        .zrc-brand:hover { opacity:1; }
        .nav-links { display:flex; align-items:center; gap:clamp(12px,1.6vw,24px); }
        .nav-primary-links,.nav-actions { display:flex; align-items:center; gap:clamp(10px,1.4vw,20px); }
        .zrc-nav-link { border:0; padding:9px 0; background:transparent; color:${C.textSec}; cursor:pointer; font-family:${F.body}; font-size:12px; font-weight:450; white-space:nowrap; }
        .zrc-nav-link:hover { color:${C.gold}; }
        .nav-more-wrap { position:relative; }
        .nav-more-trigger { display:flex; align-items:center; gap:6px; }
        .nav-chevron { color:${C.gold}; font-size:15px; transition:transform .18s ease; }
        .nav-chevron.is-open { transform:rotate(180deg); }
        .nav-more-popover { position:absolute; top:calc(100% + 14px); right:-20px; display:grid; min-width:205px; padding:8px; background:var(--zrc-popover-bg); border:1px solid ${C.border}; box-shadow:var(--zrc-shadow); }
        .nav-popover-link { width:100%; padding:11px 12px; text-align:left; }
        .nav-popover-link:hover { background:${C.surface2}; }
        .nav-mobile-extra { display:none; }
        .nav-action { border:1px solid ${C.goldBorder}; border-radius:4px; padding:9px 14px; cursor:pointer; font-family:${F.body}; font-size:12px; font-weight:550; white-space:nowrap; }
        .nav-pricing { background:transparent; color:${C.gold}; }
        .nav-pricing:hover,.nav-language:hover { background:${C.goldDim}; }
        .nav-language { min-width:42px; background:${C.goldDim}; color:${C.gold}; }
        .nav-login { border-color:${C.gold}; background:${C.gold}; color:${C.bg}; }
        .nav-login:hover { background:${C.goldHover}; color:${C.bg}; }
        .zrc-advisory-hero { --hero-gutter:clamp(18px,5vw,70px); padding:116px 0 52px; background:var(--zrc-hero-bg); }
        .zrc-hero-layout { position:relative; isolation:isolate; display:grid; align-items:center; min-height:clamp(475px,42vw,620px); padding:clamp(40px,6vw,88px) max(var(--hero-gutter),calc((100% - 1220px)/2)); background:#0a1019; }
        .zrc-hero-layout .zrc-hero-content { position:relative; z-index:2; width:min(100%,630px); }
        .zrc-hero-layout .zrc-hero-eyebrow { color:var(--zrc-label); font:600 11px/1.5 ${F.mono}; letter-spacing:.12em; margin:0 0 16px; }
        .zrc-hero-layout h1 { font:400 clamp(35px,4.2vw,63px)/1.08 ${F.display}; letter-spacing:-.036em; margin:0; color:${C.text}; }
        .zrc-hero-layout .zrc-hero-content > p { margin:20px 0 0; }
        .zrc-hero-layout .zrc-hero-actions { justify-content:flex-start; }
        .zrc-hero-photo { margin:0; overflow:hidden; min-width:0; background:#0a1019; }
        .zrc-hero-photo img { width:100%; display:block; object-fit:cover; filter:brightness(1.62) contrast(.96); }
        @media(min-width:861px) {
          .zrc-hero-layout::after { content:""; position:absolute; inset:0; z-index:1; pointer-events:none; background:linear-gradient(90deg,rgba(8,13,22,.93) 0%,rgba(8,13,22,.86) 27%,rgba(8,13,22,.60) 47%,rgba(8,13,22,.06) 72%,transparent 100%); }
          .zrc-hero-photo { position:absolute; inset:0; }
          .zrc-hero-photo img { height:100%; object-position:center 55%; }
          .zrc-hero-layout .zrc-hero-content { max-width:min(630px,57vw); }
          .zrc-hero-layout h1 { color:#fff; text-shadow:0 1px 5px #090e17; }
          .zrc-hero-layout .zrc-hero-eyebrow { color:#ecd7ae; }
          .zrc-hero-layout .zrc-hero-content > p { color:#e7edf5 !important; }
          .zrc-hero-layout .zrc-hero-primary { background:#ecd7ae; border-color:#ecd7ae; color:#111b2b; }
          .zrc-hero-layout .zrc-hero-primary:hover { background:#f7e6c6; }
          .zrc-hero-layout .zrc-hero-secondary { background:#141e2e; border-color:#aab8cb; color:#fff; }
          .zrc-hero-layout .zrc-hero-secondary:hover { background:#26364b; border-color:#fff; }
          .zrc-hero-layout .zrc-hero-button:focus-visible { outline-color:#fff; }
        }
        @media(max-width:860px) {
          .zrc-advisory-hero { padding-top:116px; }
          .zrc-hero-layout { display:block; min-height:0; padding:0; background:transparent; }
          .zrc-hero-layout .zrc-hero-content { width:auto; padding:34px var(--hero-gutter) 27px; }
          .zrc-hero-photo img { height:auto; aspect-ratio:16/9; object-position:66% 53%; }
        }
        .zrc-advisory-hero .zrc-hero-paths { max-width:1220px; grid-template-columns:repeat(3,minmax(0,1fr)); margin-inline:auto; }
        .zrc-home-intelligence { width:min(1220px,calc(100% - 2 * var(--hero-gutter))); margin:34px auto 0; padding-top:20px; border-top:1px solid ${C.border}; }
        .zrc-home-intelligence h2,.zrc-home-intelligence h3 { font:400 clamp(23px,2.4vw,32px)/1.15 ${F.display}; margin:0; }
        .zrc-advisory-hero .zrc-home-intelligence .zrc-hero-paths { grid-template-columns:repeat(2,minmax(0,1fr)); margin:12px 0 0; }
        .zrc-home-intelligence .zrc-home-card { border-left:1px solid var(--zrc-hero-card-border); border-top:3px solid var(--zrc-hero-card-accent); cursor:default; transform:none; }
        .zrc-home-intelligence .zrc-home-card p { margin:8px 0 0; }
        .zrc-home-signal { color:${C.text}; font:600 12px/1.5 ${F.body}; }
        .zrc-home-link { display:inline-flex; align-items:center; gap:7px; min-height:44px; margin-top:auto; padding:5px 0; border:0; background:none; color:inherit; font:600 13px ${F.body}; text-decoration:none; text-align:left; cursor:pointer; }
        .zrc-home-link:hover { text-decoration:underline; }
        .zrc-home-kicker { font:600 10px ${F.mono}; letter-spacing:.12em; }
        .zrc-home-toolkit { display:grid; grid-template-columns:1fr 1fr; gap:22px; align-items:center; margin-top:16px; padding:20px; border-radius:8px; color:#fff; background:#172e4d; }
        .zrc-home-toolkit h3,.zrc-home-advisory h3 { margin-top:5px; }
        .zrc-home-toolkit p,.zrc-home-advisory p { margin:6px 0 0; font:400 13px/1.55 ${F.body}; }
        .zrc-home-toolkit .zrc-home-kicker { color:#e7d0a6; }
        .zrc-home-scenario { border:1px solid #6a7c93; background:#223b5b; border-radius:6px; padding:12px; font-family:${F.body}; }
        .zrc-home-advisory { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 20px; margin-top:16px; padding:12px 0; border-bottom:1px solid ${C.border}; }
        .zrc-home-advisory .zrc-home-link { margin:0; }
        .zrc-nav-link[href] { text-decoration:none; }
        @media(max-width:700px) { .zrc-advisory-hero .zrc-home-intelligence .zrc-hero-paths,.zrc-home-toolkit { grid-template-columns:1fr; } .zrc-home-toolkit { gap:12px; padding:16px; } }
        .zrc-services-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px; }
        .zrc-academia-sample { padding:24px; margin-bottom:22px; background:${C.surface}; border:1px solid ${C.goldBorder}; border-radius:18px; color:${C.text}; }
        .zrc-academia-sample summary { cursor:pointer; color:${C.gold}; }
        @media(max-width:820px) {
          .zrc-advisory-hero .zrc-hero-paths,.zrc-services-grid { grid-template-columns:1fr; }
        }
        .zrc-hero-actions { display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-top:34px; }
        .zrc-hero-button { display:inline-flex; align-items:center; justify-content:center; gap:12px; min-height:48px; padding:0 22px; border-radius:4px; cursor:pointer; font-family:${F.body}; font-size:13px; font-weight:600; letter-spacing:.025em; transition:transform .2s ease, background .2s ease, border-color .2s ease; }
        .zrc-hero-button:hover { transform:translateY(-2px); }
        .zrc-hero-primary { border:1px solid ${C.gold}; background:${C.gold}; color:${C.bg}; }
        .zrc-hero-primary:hover { background:${C.goldHover}; }
        .zrc-hero-secondary { border:1px solid var(--zrc-hero-secondary-border); background:var(--zrc-hero-card-soft); color:${C.text}; }
        .zrc-hero-secondary:hover { border-color:${C.gold}; background:${C.goldDim}; }
        .zrc-hero-content { width:min(100%,1040px); }
        .zrc-hero-content h1, .zrc-hero-content > div:first-child { text-shadow:var(--zrc-hero-glow); }
        .zrc-ic-home { position:fixed; top:max(16px, env(safe-area-inset-top)); left:16px; z-index:9001; padding:10px 16px; min-height:44px; background:rgba(9,9,11,.85); color:#D4B050; border:1px solid rgba(212,176,80,.45); border-radius:4px; font-family:${F.mono}; font-size:12px; letter-spacing:.14em; cursor:pointer; backdrop-filter:blur(8px); }
        .zrc-ic-home:hover { border-color:#D4B050; background:rgba(212,176,80,.12); }
        .zrc-hero-content > p { color:var(--zrc-hero-sub) !important; text-shadow:var(--zrc-hero-glow); max-width:700px !important; font-size:clamp(14px,1.45vw,17px) !important; line-height:1.8 !important; }
        .zrc-hero-actions { margin-top:30px; }
        .zrc-hero-paths { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; max-width:860px; margin:38px auto 0; text-align:left; }
        .zrc-hero-path { display:flex; min-height:142px; flex-direction:column; align-items:flex-start; padding:20px 22px; border:1px solid var(--zrc-hero-card-border); border-left:3px solid var(--zrc-hero-card-accent); border-radius:7px; background:var(--zrc-hero-card); box-shadow:var(--zrc-hero-card-shadow); color:${C.text}; text-align:left; cursor:pointer; backdrop-filter:blur(12px); transition:transform .2s ease, border-color .2s ease, background .2s ease; }
        .zrc-hero-path:hover { transform:translateY(-2px); border-color:var(--zrc-hero-card-border-hover); border-left-color:var(--zrc-hero-card-accent); background:var(--zrc-hero-card-hover); }
        .zrc-hero-path-eyebrow { margin-bottom:11px; color:${C.gold}; font-family:${F.body}; font-weight:600; font-size:9px; letter-spacing:.13em; }
        .zrc-hero-path-title { font-family:${F.body}; font-weight:500; font-size:clamp(20px,2vw,24px); line-height:1.2; }
        .zrc-hero-path-text { margin-top:8px; max-width:360px; color:${C.textSec}; font-family:${F.body}; font-size:12px; line-height:1.55; }

        @media (max-width: 860px) {
          .nav-hamburger { display: flex !important; }
          .nav-links {
            display: none !important;
          }
          .nav-links.nav-links-open {
            display: flex !important;
            flex-direction: column;
            align-items: stretch;
            gap: 2px;
            position: fixed;
            top: 116px;
            left: 0;
            right: 0;
            max-height: calc(100svh - 116px);
            overflow-y: auto;
            background: var(--zrc-popover-bg);
            backdrop-filter: blur(20px);
            border-bottom: 1px solid ${C.border};
            padding: 12px 20px max(20px, env(safe-area-inset-bottom));
            flex-direction:column;
            align-items:stretch;
            gap:12px;
          }
          .nav-primary-links,.nav-mobile-extra { display:flex; flex-direction:column; align-items:stretch; gap:0; }
          .nav-mobile-extra { border-top:1px solid ${C.border}; padding-top:6px; }
          .nav-links.nav-links-open .zrc-nav-link { width:100%; min-height:44px; padding:11px 4px; text-align:left; border-bottom:1px solid ${C.border}; font-size:14px; }
          .nav-more-wrap,.nav-more-trigger,.nav-more-popover { display:none; }
          .nav-actions { display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; padding-top:8px; border-top:1px solid ${C.border}; }
          .nav-actions > div { grid-column:1 / -1; }
          .nav-action { min-height:44px; }
          .nav-login { grid-column:1 / -1; }
          .zrc-hero-content { width:min(100%, 660px); }
          .zrc-hero-paths { margin-top:36px; }
        }
        @media (max-width: 560px) {
          .zrc-hero-paths { grid-template-columns:1fr; gap:10px; margin-top:26px; }
          .zrc-hero-path { min-height:0; padding:16px 18px; }
          .zrc-hero-path-text { font-size:12px; }
          .zrc-hero-actions { display:grid; grid-template-columns:1fr; margin-top:28px; }
          .zrc-hero-button { width:100%; }
          .zrc-hero-content h1 { font-size:clamp(36px,10vw,52px) !important; }
          .zrc-advisory-hero { padding-top:108px; }
          nav > div { min-height:64px !important; }
          .nav-links.nav-links-open { top:108px; max-height:calc(100svh - 108px); }
        }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior:auto; }
          *,*::before,*::after { scroll-behavior:auto !important; animation-duration:.01ms !important; animation-iteration-count:1 !important; transition-duration:.01ms !important; }
          .zrc-hero-content { opacity:1 !important; transform:none !important; }
        }
      `}</style>

      {icPage === "inner-circle" && (
        <div data-ic-overlay role="dialog" aria-modal="true" aria-label="Inner Circle" tabIndex={-1} onKeyDown={e=>{if(e.key==="Escape") closeInnerCircle();}} style={{ position:"fixed", inset:0, zIndex:9000, overflow:"auto", background:"#09090B" }}>
          <InnerCircleAccess
            onBack={closeInnerCircle}
            onApproved={() => {
              localStorage.setItem("zrc-inner-circle-access", "true");
              openInnerCircle("inner-circle-private");
            }}
          />
        </div>
      )}
      {icPage === "inner-circle-private" && (
        <div data-ic-overlay role="dialog" aria-modal="true" aria-label="Inner Circle" tabIndex={-1} onKeyDown={e=>{if(e.key==="Escape") closeInnerCircle();}} style={{ position:"fixed", inset:0, zIndex:9000, overflow:"auto", background:"#09090B" }}>
          <ProtectedInnerCircle
            onBack={closeInnerCircle}
            onUnauthorized={() => openInnerCircle("inner-circle")}
            useAuth={useAuth}
          />
        </div>
      )}
      {publication ? <ObservatoryReader key={publication} id={publication} lang={lang} setLang={setLang} useAuth={useAuth} /> : <div inert={icPage ? "" : undefined} aria-hidden={icPage ? true : undefined}>
      <Nav lang={lang} setLang={setLang} onNav={onNav} />
      <MarketTicker lang={lang} />
      <Hero lang={lang} onNav={onNav} />
      <Modal open={advisoryContact} onClose={() => setAdvisoryContact(false)} title={lang === "es" ? "Hablar de una operación" : "Discuss a transaction"}>
        <ContactForm context="Advisory Mandate" onClose={() => setAdvisoryContact(false)} lang={lang} />
      </Modal>
      <GoldDivider />
      <Observatory lang={lang} useAuth={useAuth} useSubscription={useSubscription} useHeadlines={useHeadlines} FadeIn={FadeIn} Sec={Sec} SH={SH} GoldDivider={GoldDivider} T={T} />
      <GoldDivider />
      <Intelligence lang={lang} countryContext={georiskCountryContext} />
      <GoldDivider />
      <GeoRiskAccessHub lang={lang} onOpenMap={openWorldMap} onNav={onNav} countryContext={georiskCountryContext} />
      <GeoRiskIndex lang={lang} useAuth={useAuth} FadeIn={FadeIn} Sec={Sec} SH={SH} GoldDivider={GoldDivider} />
      <GoldDivider />

      <Sec id="mapa-geopolitico">
        <SH
          label={lang === "es" ? "04 — GEORISK WORLD MAP" : "04 — GEORISK WORLD MAP"}
          title={lang === "es" ? "El Mapa Geopolítico Interactivo de ZRC" : "The ZRC Interactive Geopolitical Map"}
          sub={lang === "es"
            ? "42 economías clave agrupadas por alineamiento geopolítico real: comercio, aranceles, inversión, voto en Naciones Unidas, salud diplomática, dependencias energéticas y tecnológicas, turismo y estrategia de país. Acceso público, sin registro."
            : "42 key economies clustered by real geopolitical alignment: trade, tariffs, investment, UN voting, diplomatic health, energy and tech dependencies, tourism and country strategy. Public access, no sign-up required."}
        />
        <FadeIn delay={0.1}>
          <div style={{
            padding: "28px 32px", background: C.surface, border: `1px solid ${C.border}`,
            display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24, flexWrap: "wrap",
          }}>
            <div style={{ maxWidth: 560 }}>
              <p style={{ fontFamily: F.body, fontSize: 13, color: C.textSec, lineHeight: 1.7, margin: 0 }}>
                {lang === "es"
                  ? "Colorea el mapa por bloque geopolítico, alineamiento con EE.UU./China, o riesgo ZRC — y abre cualquier país para ver su ficha completa. Es la capa cualitativa del mismo motor de research que alimenta GeoRisk Dashboard y GeoRisk Predictive ML."
                  : "Color the map by geopolitical bloc, US/China alignment, or ZRC risk — and open any country for its full profile. It's the qualitative layer of the same research engine behind GeoRisk Dashboard and GeoRisk Predictive ML."}
              </p>
            </div>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
              <a
                href="/inteligencia/paises/"
                style={{
                  padding: "14px 22px", color: C.gold, border: `1px solid ${C.gold}`,
                  fontFamily: F.mono, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em",
                  textTransform: "uppercase", textDecoration:"none", whiteSpace: "nowrap",
                }}
              >
                {lang === "es" ? "Fichas país →" : "Country risk profiles →"}
              </a>
              <a
                href="/inteligencia/deuda-paises/"
                style={{
                  padding: "14px 22px", color: C.gold, border: `1px solid ${C.gold}`,
                  fontFamily: F.mono, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em",
                  textTransform: "uppercase", textDecoration: "none", whiteSpace: "nowrap",
                }}
              >
                {lang === "es" ? "Deuda por país →" : "Debt by country →"}
              </a>
              <button
                onClick={openWorldMap}
                style={{
                  padding: "14px 30px", background: C.gold, color: C.bg, border: "none",
                  fontFamily: F.mono, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em",
                  textTransform: "uppercase", cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
                }}
              >
                {lang === "es" ? "Explorar el mapa →" : "Explore the map →"}
              </button>
            </div>
          </div>
        </FadeIn>
      </Sec>
      <GoldDivider />
      <Brokerage lang={lang} />
      <GoldDivider />
      <Advisory lang={lang} onContact={() => setAdvisoryContact(true)} />
      <GoldDivider />
      <Academia lang={lang} />
      <GoldDivider />


      <Community lang={lang} onExplore={() => openInnerCircle("inner-circle")} />
      <Footer lang={lang} />
      <ZenithAssistant lang={lang} onNav={onNav} hidden={!!icPage} />
      </div> }

      {showWorldMap && (
        <div data-theme="dark" style={{ position: "fixed", inset: 0, zIndex: 300, background: C.bg, overflow: "auto" }}>
          <GeoRiskMapErrorBoundary lang={lang} onClose={closeWorldMap}>
          <Suspense fallback={<div role="status" style={{ padding: "12vh 24px", textAlign: "center", color: "#15233B", background: "#F7F9FC", minHeight: "100vh", fontFamily: F.body }}>{lang === "es" ? "Preparando mapa geopolítico…" : "Preparing geopolitical map…"}</div>}>
            <GeoRiskWorldMap lang={lang} onClose={closeWorldMap} onOpenIntelligence={(country) => { if(country) setGeoriskCountryContext(country); closeWorldMap(); setTimeout(() => onNav("georisk-suite"), 50); }} />
          </Suspense>
          </GeoRiskMapErrorBoundary>
        </div>
      )}
    </IcLocaleProvider>
    </AuthProvider>
  );
};

export { ZRCPlatform };
export default ZRCPlatform;
