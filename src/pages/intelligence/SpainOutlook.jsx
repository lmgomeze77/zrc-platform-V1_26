import { C } from "../../theme/palette";
import d from "./spain-outlook-2027.json";

export default function SpainOutlook({lang="es"}){
 const en=lang==="en", i=en?1:0, t=(es,english)=>en?english:es;
 return <section aria-labelledby="espana-2027-title">
   <p style={{color:C.gold,fontSize:12,fontWeight:700}}>{t("INFORME ZRC · DICIEMBRE 2026","ZRC OUTLOOK · DECEMBER 2026")}</p>
   <h1 id="espana-2027-title" style={{color:C.text}}>{d.title[i]}</h1>
   <p>{d.sub[i]}</p>
   <p>{t("Para inversión corporativa y M&A, la oportunidad puede estar en el proveedor de potencia, software regulatorio o servicios especializados que necesitan varios proyectos. Filtramos por recurrencia o contratos, barreras de entrada, poder de fijación de precios y opciones de consolidación.","For corporate investors and M&A, the opportunity may lie in the suppliers of power, regulatory software or specialist services used across multiple projects. Screen for recurring or contracted revenue, barriers to entry, pricing power and consolidation potential.")}</p>
   <h2>{t("Escenario macro para 2027","The 2027 macro backdrop")}</h2>
   <dl style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10}}>
    {d.macro.map(row=><div key={row[0]} style={{border:`1px solid ${C.border}`,padding:12,borderRadius:8}}><dt>{row[i]}</dt><dd style={{margin:0,fontWeight:700,color:C.text,fontSize:23}}>{row[i+2]}</dd></div>)}
   </dl>
   <p>{t("Previsiones de la Comisión Europea, 17 de noviembre de 2026. La Comisión prevé que el crecimiento baje del 2,6 % en 2026 al 2,1 % en 2027, al tiempo que se agota el impulso del Mecanismo de Recuperación.","European Commission forecasts, 17 November 2026. The Commission projects growth easing from 2.6% in 2026 to 2.1% in 2027 as Recovery and Resilience Facility support winds down.")} <a href={d.src.commission} style={{color:C.gold}}>{t("Ver fuente","See source")}</a></p>
   <h2>{t("Cinco tesis de inversión","Five investment theses")}</h2>
   <ol>{d.theses.map(row=><li key={row[0]}><strong>{row[i]}.</strong> {row[i+2]}</li>)}</ol>
   <h2>{t("Prioridades sectoriales de ZRC","ZRC’s sector priorities")}</h2>
   <p>{t("Escala editorial orientativa: demanda estructural, resiliencia, escalabilidad, barreras de entrada y potencial de M&A. Las notas no están calibradas frente a precios de transacción ni son previsiones de rentabilidad. Una diferencia de uno o dos puntos no debe interpretarse como precisión estadística.","Indicative editorial assessment of structural demand, resilience, scalability, barriers to entry and M&A potential. Scores are not calibrated against transaction prices or expected returns. A difference of one or two points does not imply statistical precision.")}</p>
   <ol>{d.score.map(row=><li key={row[0]}>{row[i]} · <strong>{row[2]}/100</strong></li>)}</ol>
   <p>{t("En diligencia, distinguir anuncios de capital desembolsado, confirmar permisos y contratos y probar la caja sin subvenciones no concedidas. La valoración y el apalancamiento pesan más que la posición exacta en la lista.","In diligence, distinguish announced from deployed capital, confirm permits and contracts, and test cash flow without grants not yet awarded. Valuation and leverage matter more than the exact place in the ranking.")}</p>
   <p><a href={d.src.iea} style={{color:C.gold}}>AIE / IEA</a>{" · "}<a href={d.src.aragon} style={{color:C.gold}}>Boletín Oficial de Aragón</a>{" · "}<a href={d.src.housing} style={{color:C.gold}}>Banco de España</a>{" · "}<a href={d.src.water} style={{color:C.gold}}>{t("Resiliencia hídrica UE","EU Water Resilience")}</a>{" · "}<a href={d.src.materials} style={{color:C.gold}}>{t("Materias primas críticas UE","EU Critical Raw Materials")}</a></p>
 </section>;
}
