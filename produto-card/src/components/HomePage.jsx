import "./HomePage.css";

function HomePage({ onNavigate }) {
  function navegarPara(event, destino) {
    event.preventDefault();
    onNavigate(destino);
  }

  return (
    <div className="coleta-container">
      <main className="coleta-main">
        <section className="hero-section">
          <div className="hero-banner">
            <div className="hero-card">
              <h2>
                Cidade limpa, começa com <span>informação.</span>
              </h2>
              <p>Consulte os dias da coleta comum do seu bairro.</p>
              <button
                className="btn-primary"
                onClick={() => onNavigate("horarios")}
              >
                Consultar dias de coleta
                <svg
                  aria-hidden="true"
                  className="home-arrow-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </section>

        <section className="services-section" id="horarios">
          <span className="services-eyebrow">SERVIÇOS AO CIDADÃO</span>
          <h3>O que você precisa?</h3>
          <p className="services-intro">
            Acesse os principais serviços do Coleta+.
          </p>
          <div className="services-grid">
            <article className="service-card">
              <div className="service-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect
                    x="3.5"
                    y="5"
                    width="17"
                    height="15.5"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M7.5 3.5v3M16.5 3.5v3M4 9.5h16M8 13h2m4 0h2m-8 3.5h2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="service-card-copy">
                <h4>Dias de coleta</h4>
                <p>Confira os dias da coleta comum no seu bairro.</p>
              </div>
              <a
                className="card-link"
                href="#horarios"
                onClick={(event) => navegarPara(event, "horarios")}
              >
                Acessar
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </article>

            <article className="service-card">
              <div className="service-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="service-card-copy">
                <h4>Avisos</h4>
                <p>Veja comunicados e mudanças.</p>
              </div>
              <a
                className="card-link"
                href="#avisos"
                onClick={(event) => navegarPara(event, "avisos")}
              >
                Acessar
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </article>

            <article className="service-card">
              <div className="service-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect
                    x="5"
                    y="4"
                    width="14"
                    height="17"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M9 4.5h6v3H9zM8.5 12h7M8.5 16h7"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="service-card-copy">
                <h4>Registrar ocorrência</h4>
                <p>Informe uma coleta não realizada.</p>
              </div>
              <a
                className="card-link"
                href="#ocorrencias"
                onClick={(event) => navegarPara(event, "ocorrencias")}
              >
                Acessar
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </article>
          </div>
        </section>

        <section className="info-banner">
          <div className="info-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M20 4c-7.5 0-13 3.3-13 9a6 6 0 0 0 6 6c5.7 0 7-7.5 7-15Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M4 21c2-5 5.2-8.2 10-11"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <h4>Coleta consciente, cidade melhor.</h4>
            <p>
              Em caso de falha, registre uma ocorrência para a equipe
              responsável.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default HomePage;
