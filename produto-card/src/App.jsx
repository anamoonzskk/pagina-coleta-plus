
import { useEffect, useState } from "react";
import Header from "./components/Header";
import OcorrenciaForm from "./components/Ocorrência";
import ComoFunciona from "./components/ComoFunciona";
import HomePage from "./components/HomePage";
import HorariosPage from "./components/HorariosPage";
import AvisosPage from "./components/AvisosPage";
import AdminPage from "./components/AdminPage";
import Chatbot from "./components/Chatbot";
import "./App.css";

const rotas = [
  "inicio",
  "horarios",
  "avisos",
  "ocorrencias",
  "admin"
];

function obterPagina() {
  const rota = window.location.hash.slice(1);
  return rotas.includes(rota) ? rota : "inicio";
}

function App() {
  const [pagina, setPagina] = useState(obterPagina);

  function navegar(destino) {
    const proximaPagina = rotas.includes(destino)
      ? destino
      : "inicio";

    window.location.hash = proximaPagina;
    setPagina(proximaPagina);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    function restaurarPagina() {
      setPagina(obterPagina());
      window.scrollTo(0, 0);
    }

    window.addEventListener("hashchange", restaurarPagina);

    return () => {
      window.removeEventListener(
        "hashchange",
        restaurarPagina
      );
    };
  }, []);

  return (
    <div className="app">
      <Header onNavigate={navegar} pagina={pagina} />

      <div
        key={pagina}
        className={pagina !== "admin" ? "pagina-publica-entrada" : undefined}
      >
        {pagina === "inicio" && (
          <HomePage onNavigate={navegar} />
        )}

        {pagina === "horarios" && (
          <HorariosPage />
        )}

        {pagina === "avisos" && (
          <AvisosPage
            key={pagina}
            onNavigate={navegar}
          />
        )}

        {pagina === "ocorrencias" && (
          <main className="conteudo ocorrencia-page" id="ocorrencias">
            <header className="ocorrencia-banner">
              <div className="ocorrencia-banner-conteudo">
                <p>REGISTRO DE OCORRÊNCIA</p>
                <h1>Sua cidade, seu cuidado.</h1>
                <span>
                  Registre problemas na coleta e ajude a equipe responsável a
                  compreender o que acontece na sua região.
                </span>
              </div>
              <div className="ocorrencia-banner-icone" aria-hidden="true">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect x="10" y="8" width="28" height="34" rx="5" />
                  <path d="M18 8.5V6h12v2.5M17 19h14M17 25h14M17 31h9" />
                  <path d="m14 19 .8.8 1.5-1.6M14 25l.8.8 1.5-1.6M14 31l.8.8 1.5-1.6" />
                </svg>
              </div>
            </header>

            <div className="layout-ocorrencia">
              <OcorrenciaForm />
              <ComoFunciona />
            </div>
          </main>
        )}

        {pagina === "admin" && (
          <AdminPage />
        )}
      </div>

      <Chatbot />
    </div>
  );
}

export default App;
