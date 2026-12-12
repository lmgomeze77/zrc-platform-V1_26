export default function Community({lang = "es", onExplore}) {
  const es = lang === "es";
  return (
    <section className="ic-desk ic-community-intro" aria-label={es ? "Descubre Inner Circle" : "Discover Inner Circle"}>
      <div className="ic-community-content">
        <div className="ic-community-masthead"><span>ZENITH RISE CAPITAL</span><span>THE INNER CIRCLE</span></div>
        <div className="ic-community-headline">
          <span className="ic-kicker">{es ? "ACCESO POR SOLICITUD" : "ACCESS BY APPLICATION"}</span>
          <h2>{es ? "Conoce antes las oportunidades que encajan contigo" : "Hear first about opportunities that fit your mandate"}</h2>
          <p>{es ? "Dinos qué tipo de operación buscas, en qué mercados y con qué presupuesto. Si tu perfil se aprueba, podremos avisarte antes de la difusión general de ciertas operaciones, cuando haya encaje y autorización para compartirlas." : "Tell us what types of transactions, markets and transaction sizes you are looking for. If approved, you may hear about selected opportunities before wider circulation when they fit your mandate and we have permission to share them."}</p>
        </div>
        <div className="ic-community-access">
          <div>
            <span className="ic-kicker">{es ? "REVISIÓN INDIVIDUAL" : "INDIVIDUAL REVIEW"}</span>
            <p>{es ? "Empieza con un perfil sin identificar a la empresa ni al propietario. Para ampliar información puede pedirse un acuerdo de confidencialidad." : "Start with a profile that does not identify the company or owner. Further details may require a confidentiality agreement."}</p>
            <small>{es ? "El acceso no reserva una operación ni implica una recomendación de inversión." : "Access does not reserve a transaction or constitute an investment recommendation."}</small>
          </div>
          <button type="button" className="ic-button" onClick={onExplore}>{es ? "Solicitar acceso" : "Request access"}</button>
        </div>
      </div>
    </section>
  );
}
