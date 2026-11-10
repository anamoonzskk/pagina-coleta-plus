import { useState } from "react";
import "./HorariosPage.css";

const coletaEsteio = [
  {
    dia: "Segunda-feira",
    bairros: [
      { nome: "São Sebastião", horario: "07:00" },
      { nome: "Liberdade", horario: "07:20" },
      { nome: "Jardim Planalto", horario: "07:45" },
      { nome: "Primavera", horario: "08:05" },
      { nome: "Três Marias", horario: "08:30" },
      { nome: "Centro", horario: "09:00" }
    ]
  },
  {
    dia: "Terça-feira",
    bairros: [
      { nome: "Tamandaré", horario: "07:10" },
      { nome: "São José", horario: "07:45" },
      { nome: "Centro", horario: "08:30" }
    ]
  },
  {
    dia: "Quarta-feira",
    bairros: [
      { nome: "Parque Amador", horario: "07:15" },
      { nome: "Santo Inácio", horario: "07:50" },
      { nome: "Centro", horario: "08:40" }
    ]
  },
  {
    dia: "Quinta-feira",
    bairros: [
      { nome: "Três Portos", horario: "07:00" },
      { nome: "Industrial", horario: "07:35" },
      { nome: "Novo Esteio", horario: "08:10" },
      { nome: "Centro", horario: "08:50" }
    ]
  },
  {
    dia: "Sexta-feira",
    bairros: [
      { nome: "Olímpica", horario: "07:30" },
      { nome: "Centro", horario: "08:10" }
    ]
  }
];

const ecopontoInfo = {
  nome: "Vila Olímpica",
  descricao:
    "O Ecoponto Vila Olímpica é um ponto de entrega voluntária para materiais recicláveis, pensado para incentivar a separação correta dos resíduos.",
  local:
    "Local destinado à entrega de materiais recicláveis e itens de descarte seletivo.",
  uso:
    "Ajuda a organizar a separação de resíduos e facilita a coleta de materiais recicláveis.",
  importancia:
    "Contribui para a limpeza urbana e para a consciência ambiental da cidade."
};

const orientacoes = [
  "Separe papéis, plásticos, metais e vidros em recipientes diferentes.",
  "Lave garrafas e potes antes de colocar no reciclável.",
  "Evite misturar resíduos orgânicos com materiais recicláveis.",
  "Use bolsas ou sacos apropriados para facilitar a coleta e evitar sujeira.",
  "Confira o dia da coleta do seu bairro antes de levar os materiais para a rua."
];

function HorariosPage() {
  const [termoBusca, setTermoBusca] = useState("");
  const busca = termoBusca.trim().toLocaleLowerCase("pt-BR");
  const diasFiltrados = busca
    ? coletaEsteio
        .map((dia) => ({
          ...dia,
          bairros: dia.bairros.filter((bairro) =>
            bairro.nome.toLocaleLowerCase("pt-BR").includes(busca)
          )
        }))
        .filter((dia) => dia.bairros.length > 0)
    : coletaEsteio;

  return (
    <main className="horarios-page">
      <header className="horarios-hero">
        <p className="horarios-kicker">
          Coleta+ — Informação que transforma a cidade.
        </p>
        <h1>Agenda de coleta seletiva de Esteio</h1>
        <p>
          Consulte os dias e bairros atendidos pela coleta seletiva da cidade
          com rapidez, clareza e organização.
        </p>
      </header>

      <section className="horarios-busca" aria-label="Busca de bairro">
        <label htmlFor="busca-bairro">Buscar bairro</label>
        <div className="horarios-input">
          <span aria-hidden="true">🔎</span>
          <input
            id="busca-bairro"
            type="search"
            placeholder="Digite o nome do bairro"
            value={termoBusca}
            onChange={(event) => setTermoBusca(event.target.value)}
          />
        </div>
        {busca && diasFiltrados.length === 0 && (
          <p className="horarios-sem-resultados" role="status">
            Nenhum bairro encontrado para “{termoBusca}”.
          </p>
        )}
      </section>

      {diasFiltrados.length > 0 && (
        <section className="horarios-coleta">
          <header className="horarios-titulo">
            <p>Coleta seletiva</p>
            <h2>{busca ? "Resultados da busca" : "Confira os bairros por dia"}</h2>
          </header>
          <div className="horarios-grid">
            {diasFiltrados.map((dia) => (
              <article className="horario-card" key={dia.dia}>
                <div className="horario-card-titulo">
                  <span aria-hidden="true">♻️</span>
                  <h3>{dia.dia}</h3>
                </div>
                <ul>
                  {dia.bairros.map((bairro) => (
                    <li key={bairro.nome}>
                      <span>{bairro.nome}</span>
                      <time>{bairro.horario}</time>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="horarios-nota">
            Os horários são estimativas e podem sofrer alterações.
          </p>
        </section>
      )}

      <section className="horarios-info">
        <article className="horarios-info-card">
          <div className="horarios-info-titulo">
            <span aria-hidden="true">♻️</span>
            <h2>Ecoponto {ecopontoInfo.nome}</h2>
          </div>
          <p>{ecopontoInfo.descricao}</p>
          <ul>
            <li>{ecopontoInfo.local}</li>
            <li>{ecopontoInfo.uso}</li>
            <li>{ecopontoInfo.importancia}</li>
          </ul>
        </article>

        <article className="horarios-info-card">
          <div className="horarios-info-titulo">
            <span aria-hidden="true">🌱</span>
            <h2>Orientações para reciclar</h2>
          </div>
          <ul>
            {orientacoes.map((orientacao) => (
              <li key={orientacao}>{orientacao}</li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
}

export default HorariosPage;
