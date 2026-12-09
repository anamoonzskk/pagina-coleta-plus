import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./HorariosPage.css";

const diasSemana = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo"
];

function normalizarBusca(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

const aliasesDias = {
  "segunda-feira": "Segunda-feira",
  segunda: "Segunda-feira",
  seg: "Segunda-feira",
  terca: "Terça-feira",
  "terca-feira": "Terça-feira",
  ter: "Terça-feira",
  quarta: "Quarta-feira",
  "quarta-feira": "Quarta-feira",
  qua: "Quarta-feira",
  quinta: "Quinta-feira",
  "quinta-feira": "Quinta-feira",
  qui: "Quinta-feira",
  sexta: "Sexta-feira",
  "sexta-feira": "Sexta-feira",
  sex: "Sexta-feira",
  sabado: "Sábado",
  sab: "Sábado",
  domingo: "Domingo",
  dom: "Domingo"
};

function normalizarDia(dia) {
  if (typeof dia !== "string") return null;

  const chave = normalizarBusca(dia)
    .replace(/[._\s-]+/g, "-")
    .replace(/-+$/g, "");

  return aliasesDias[chave] || null;
}

function HorariosPage() {
  const [termoBusca, setTermoBusca] = useState("");
  const [bairros, setBairros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarDiasColeta() {
      const { data, error } = await supabase
        .from("horarios")
        .select("bairro, dia");

      if (error) {
        setErro("Erro ao carregar os dias de coleta: " + error.message);
        setCarregando(false);
        return;
      }

      const bairrosOrganizados = new Map();
      (data || []).forEach(({ bairro, dia }) => {
        const nome = typeof bairro === "string" ? bairro.trim() : "";
        const diaCanonico = normalizarDia(dia);
        if (!nome || !diaCanonico) return;

        const chaveBairro = normalizarBusca(nome);
        if (!bairrosOrganizados.has(chaveBairro)) {
          bairrosOrganizados.set(chaveBairro, {
            nome,
            dias: new Set()
          });
        }
        bairrosOrganizados.get(chaveBairro).dias.add(diaCanonico);
      });

      setBairros(
        [...bairrosOrganizados.values()]
          .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
      );
      setCarregando(false);
    }

    carregarDiasColeta();
  }, []);

  const busca = normalizarBusca(termoBusca);
  const bairrosFiltrados = busca
    ? bairros.filter((bairro) =>
        normalizarBusca(bairro.nome).includes(busca)
      )
    : [];

  return (
    <main className="horarios-page">
      <header className="horarios-hero">
        <div className="horarios-hero-conteudo">
          <p className="horarios-kicker">COLETA+ · SERVIÇO URBANO</p>
          <h1>Seu bairro, sua coleta.</h1>
          <p>
            Descubra os dias de coleta de resíduos na sua região e organize sua
            rotina.
          </p>
        </div>
        <div className="horarios-hero-calendario" aria-hidden="true">
          <svg
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="7" y="10" width="34" height="31" rx="6" />
            <path d="M15 6v9M33 6v9M7 19h34M16 26h.02M24 26h.02M32 26h.02M16 33h.02M24 33h.02M32 33h.02" />
          </svg>
        </div>
      </header>

      <section className="horarios-busca" aria-label="Busca de bairro">
        <div className="horarios-busca-titulo">
          <p>CONSULTA DO CRONOGRAMA</p>
          <h2>Onde você mora?</h2>
        </div>

        <div className="horarios-input">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.2 4.2" />
          </svg>
          <input
            id="busca-bairro"
            type="search"
            aria-label="Digite o nome do bairro"
            placeholder="Digite o nome do bairro"
            value={termoBusca}
            onChange={(event) => setTermoBusca(event.target.value)}
          />
        </div>

        {carregando && busca && (
          <p className="horarios-sem-resultados" role="status">
            Carregando dias de coleta...
          </p>
        )}

        {erro && (
          <p className="horarios-sem-resultados" role="alert">
            {erro}
          </p>
        )}

        {!carregando && !erro && busca && bairrosFiltrados.length === 0 && (
          <p className="horarios-sem-resultados" role="status">
            Não encontramos bairros para “{termoBusca}”. Confira a escrita e tente novamente.
          </p>
        )}
      </section>

      {!busca && !erro && (
        <section className="horarios-estado-inicial" aria-live="polite">
          <span className="horarios-estado-icone" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
          </span>
          <h2>Encontre seu bairro</h2>
          <p>
            Digite o nome do seu bairro para consultar os dias de coleta na sua
            região.
          </p>
        </section>
      )}

      {!carregando && !erro && busca && bairrosFiltrados.length > 0 && (
        <section className="horarios-coleta">
          <header className="horarios-titulo">
            <p>Coleta comum</p>
            <h2>
              {busca
                ? `Cronograma de ${bairrosFiltrados.length === 1 ? "bairro" : "bairros"}`
                : "Cronograma por bairro"}
            </h2>
          </header>

          <div className="horarios-bairros">
            {bairrosFiltrados.map((bairro) => (
              <article className="bairro-card" key={bairro.nome}>
                <header className="bairro-card-cabecalho">
                  <div>
                    <p>Dias de coleta</p>
                    <h3>{bairro.nome}</h3>
                  </div>
                  <span className="bairro-frequencia">
                    {bairro.dias.size} {bairro.dias.size === 1 ? "dia" : "dias"}{" "}
                    por semana
                  </span>
                </header>

                <ul className="dias-semana" aria-label={`Dias da semana de ${bairro.nome}`}>
                  {diasSemana.map((dia) => {
                    const diaAtivo = bairro.dias.has(dia);
                    return (
                      <li
                        key={dia}
                        className={diaAtivo ? "dia-coleta ativo" : "dia-coleta"}
                        aria-label={`${dia}: ${diaAtivo ? "há coleta" : "sem coleta"}`}
                      >
                        <span className="dia-nome">
                          {dia.replace("-feira", "")}
                        </span>
                        <span className="dia-status">
                          {diaAtivo ? "Coleta" : "—"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ))}
          </div>
          <p className="horarios-nota">
            O cronograma informa os dias de coleta, sem horários exatos de
            passagem.
          </p>
        </section>
      )}
    </main>
  );
}

export default HorariosPage;
