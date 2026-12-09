import { lazy, Suspense, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./AvisosPage.css";

const MapaColeta = lazy(() => import("./MapaColeta"));

function AvisosPage({ onNavigate, somenteMapaEAvisos = false }) {
  const [avisos, setAvisos] = useState([]);
  const [avisoAberto, setAvisoAberto] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarAvisos() {
      const { data, error } = await supabase
        .from("avisos")
        .select("*")
        .order("criado_em", { ascending: false });

      if (error) {
        setErro("Não foi possível carregar os avisos.");
        console.error(error);
      } else {
        setAvisos(data || []);
      }

      setCarregando(false);
    }

    carregarAvisos();
  }, []);

  function formatarData(data) {
    return new Date(data)
      .toLocaleString("pt-BR", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      })
      .toUpperCase();
  }

  return (
    <div className="avisos-page">
      <main>
        {!somenteMapaEAvisos && (
          <section className="banner">
            <div className="banner-texto">
              <span className="banner-etiqueta">INFORMAÇÃO PARA A CIDADE</span>
              <h1>Avisos da coleta</h1>

              <p>
                Acompanhe atualizações, mudanças
                e comunicados oficiais.
              </p>

              <button
                className="banner-link"
                type="button"
                onClick={() =>
                  document
                    .getElementById("lista-comunicados")
                    ?.scrollIntoView({
                      behavior: "smooth"
                    })
                }
              >
                Ver avisos
              </button>
            </div>
          </section>
        )}

        <Suspense
          fallback={<p className="avisos-carregando-mapa">Carregando mapa de coletas...</p>}
        >
          <MapaColeta onNavigate={onNavigate} />
        </Suspense>

        <section
          className="lista-avisos"
          id="lista-comunicados"
        >
          <header className="lista-avisos-cabecalho">
            <div>
              <p>INFORMAÇÕES E ATUALIZAÇÕES</p>
              <h2>Comunicados da coleta</h2>
            </div>

            {!somenteMapaEAvisos && (
              <button
                className="banner-link registrar-ocorrencia"
                type="button"
                onClick={() => onNavigate("ocorrencias")}
              >
                Registrar ocorrência
              </button>
            )}
          </header>

          {carregando && (
            <p className="avisos-estado" role="status">Carregando avisos...</p>
          )}

          {erro && <p className="avisos-estado erro" role="alert">{erro}</p>}

          {!carregando && !erro && avisos.length === 0 && (
            <div className="avisos-vazio" role="status">
              <span aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M5 4h14v16H5z" />
                  <path d="M8 8h8M8 12h8M8 16h5" />
                </svg>
              </span>
              <h3>Nenhum aviso publicado no momento.</h3>
              <p>Novos comunicados aparecerão aqui quando forem publicados.</p>
            </div>
          )}

          {avisos.map((aviso) => (
            <article
              key={aviso.id}
              className={`aviso aviso-${aviso.cor}`}
            >
              <div className="barra-lateral"></div>

              <div className="aviso-conteudo">
                <div className="aviso-metadados">
                  <span className={`aviso-categoria aviso-categoria-${aviso.cor}`}>
                    {aviso.cor === "laranja" ? "Atenção" : "Normal"}
                  </span>
                  <span className="aviso-data">
                    {formatarData(aviso.criado_em)}
                  </span>
                </div>

                <h2>{aviso.titulo}</h2>
                <p>{aviso.descricao}</p>
              </div>

              <button
                className="ler-comunicado"
                onClick={() => setAvisoAberto(aviso)}
              >
                Ler comunicado →
              </button>
            </article>
          ))}
        </section>
      </main>

      {avisoAberto && (
        <div
          className="modal-fundo"
          onClick={() => setAvisoAberto(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-titulo"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="fechar"
              aria-label="Fechar comunicado"
              onClick={() => setAvisoAberto(null)}
            >
              ×
            </button>

            <h2 id="modal-titulo">
              {avisoAberto.titulo}
            </h2>

            <p>{avisoAberto.comunicado}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default AvisosPage;