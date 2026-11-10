import { useEffect, useState } from "react";
import Header from "./components/Header";
import OcorrenciaForm from "./components/Ocorrência";
import ComoFunciona from "./components/ComoFunciona";
import HomePage from "./components/HomePage";
import HorariosPage from "./components/HorariosPage";
import AvisosPage from "./components/AvisosPage";
import "./App.css";

function App() {
  const [ocorrencias, setOcorrencias] = useState([]);
  const [pagina, setPagina] = useState(() => {
    const rota = window.location.hash.slice(1);
    return ["horarios", "avisos", "ocorrencias"].includes(rota) ? rota : "inicio";
  });

  function navegar(destino) {
    const rotaValida = ["inicio", "horarios", "avisos", "ocorrencias"].includes(destino);
    const proximaPagina = rotaValida ? destino : "inicio";
    setPagina(proximaPagina);
    window.history.pushState(null, "", `#${proximaPagina}`);
    window.scrollTo(0, 0);
  }

  function registrarOcorrencia(dados) {
    const dataRegistro = new Date();
    const dataFormatada = dataRegistro.toLocaleString("pt-BR", {
      dateStyle: "short",
      timeStyle: "short"
    });

    setOcorrencias((atuais) => [
      {
        id: `ocorrencia-${dataRegistro.getTime()}-${atuais.length}`,
        data: `NOVA • ${dataFormatada}`,
        titulo: dados.tipo,
        descricao: `Bairro ${dados.bairro} • Data da coleta: ${dados.data}`,
        cor: "verde",
        comunicado: `Ocorrência registrada: ${dados.tipo}, no bairro ${dados.bairro}, referente à coleta de ${dados.data}.`
      },
      ...atuais
    ]);
    navegar("avisos");
  }

  useEffect(() => {
    function restaurarPagina() {
      const rota = window.location.hash.slice(1);
      setPagina(
        ["horarios", "avisos", "ocorrencias"].includes(rota) ? rota : "inicio"
      );
      window.scrollTo(0, 0);
    }

    window.addEventListener("popstate", restaurarPagina);
    return () => window.removeEventListener("popstate", restaurarPagina);
  }, []);

  return (
    <div className="app">
      <Header onNavigate={navegar} />

      {pagina === "inicio" && <HomePage onNavigate={navegar} />}
      {pagina === "horarios" && <HorariosPage />}
      {pagina === "avisos" && <AvisosPage ocorrencias={ocorrencias} />}
      {pagina === "ocorrencias" && (
        <main className="conteudo" id="ocorrencias">
          <div className="titulo-pagina">
            <h1>Registrar ocorrência</h1>
            <p>
              Nos ajude a identificar e resolver
              problemas na coleta.
            </p>
          </div>

          <div className="layout-ocorrencia">
            <OcorrenciaForm onEnviarOcorrencia={registrarOcorrencia} />
            <ComoFunciona />
          </div>
        </main>
      )}
    </div>
  );
}

export default App;