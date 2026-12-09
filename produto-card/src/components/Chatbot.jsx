import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./Chatbot.css";

const MENSAGEM_INICIAL = {
  tipo: "bot",
  texto: "Olá! Como posso ajudar? Sou o ColetaBot, seu assistente virtual. Posso ajudar com dúvidas sobre coleta de resíduos, reciclagem e os serviços do Coleta+."
};

const sugestoes = [
  { texto: "Quais são os dias de coleta?", icone: "calendario" },
  { texto: "Como separar meus resíduos?", icone: "folha" },
  { texto: "Como registrar uma ocorrência?", icone: "formulario" },
  { texto: "Onde consultar os avisos?", icone: "aviso" }
];

const iconesSugestao = {
  calendario: ["M4 6h16v15H4z", "M8 3v6M16 3v6M4 11h16"],
  folha: ["M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 8-8 8-16Z", "M4 21c3-6 7-9 12-12"],
  formulario: ["M8 4h8M9 3h6a2 2 0 0 1 2 2v1h2v15H5V6h2V5a2 2 0 0 1 2-2Z", "M9 12h6M9 16h6"],
  aviso: ["M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z", "M10 21h4"]
};

function IconeRobo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 3v3M9 3h6" />
      <rect x="4" y="7" width="16" height="13" rx="4" />
      <path d="M8 12h.01M16 12h.01M9 16h6M2 12v3M22 12v3" />
    </svg>
  );
}

function IconeSugestao({ tipo }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {iconesSugestao[tipo].map((caminho) => (
        <path key={caminho} d={caminho} />
      ))}
    </svg>
  );
}

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const aliasesDias = {
  "segunda-feira": "segunda-feira",
  segunda: "segunda-feira",
  seg: "segunda-feira",
  terca: "terca-feira",
  "terca-feira": "terca-feira",
  ter: "terca-feira",
  quarta: "quarta-feira",
  "quarta-feira": "quarta-feira",
  qua: "quarta-feira",
  quinta: "quinta-feira",
  "quinta-feira": "quinta-feira",
  qui: "quinta-feira",
  sexta: "sexta-feira",
  "sexta-feira": "sexta-feira",
  sex: "sexta-feira",
  sabado: "sabado",
  sab: "sabado",
  domingo: "domingo",
  dom: "domingo"
};

function normalizarDia(dia) {
  if (typeof dia !== "string") return null;

  const chave = normalizar(dia)
    .trim()
    .replace(/[._\s-]+/g, "-")
    .replace(/-+$/g, "");

  return aliasesDias[chave] || null;
}

function Chatbot() {
  const [aberto, setAberto] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mensagens, setMensagens] = useState([MENSAGEM_INICIAL]);
  const mensagensRef = useRef(null);

  useEffect(() => {
    if (mensagensRef.current) {
      mensagensRef.current.scrollTop = mensagensRef.current.scrollHeight;
    }
  }, [mensagens, carregando, aberto]);

  async function gerarResposta(pergunta) {
    const texto = normalizar(pergunta);
    const diasSemana = [
      "segunda-feira",
      "terca-feira",
      "quarta-feira",
      "quinta-feira",
      "sexta-feira",
      "sabado",
      "domingo"
    ];
    const nomesDias = [
      "Segunda-feira",
      "Terça-feira",
      "Quarta-feira",
      "Quinta-feira",
      "Sexta-feira",
      "Sábado",
      "Domingo"
    ];

    const diaAtual = normalizar(
      new Date().toLocaleDateString("pt-BR", {
        weekday: "long",
        timeZone: "America/Sao_Paulo"
      })
    );
    const indiceHoje = diasSemana.indexOf(diaAtual);
    const indiceAmanha = (indiceHoje + 1) % 7;
    const perguntaProxima =
      texto.includes("proxima") &&
      (texto.includes("coleta") || texto.includes("dia"));

    if (
      texto.includes("atraso") ||
      texto.includes("nao passou") ||
      texto.includes("nao coletou")
    ) {
      return "Se a coleta comum não foi realizada no dia previsto, registre uma ocorrência no Coleta+.";
    }

    if (/^(oi|ola|bom dia|boa tarde|boa noite)[!?. ]*$/.test(texto)) {
      return "Olá! 😊 Posso informar os dias da coleta comum. Qual bairro você deseja consultar?";
    }

    if (
      texto.includes("que dia e hoje") ||
      texto.includes("qual a data") ||
      texto.includes("data de hoje")
    ) {
      const dataAtual = new Date().toLocaleDateString("pt-BR", {
        timeZone: "America/Sao_Paulo"
      });
      return `Hoje é ${nomesDias[indiceHoje]}, ${dataAtual}.`;
    }

    if (texto.includes("obrigad")) return "Por nada! ♻️";
    if (texto.includes("tchau")) return "Até mais! 💚";

    if (
      texto.includes("prefeitura") &&
      /(contato|telefone|whatsapp|falar|ligar|atendimento)/.test(texto)
    ) {
      return "Para falar com a **Prefeitura Municipal de Esteio**, ligue para o telefone geral **(51) 2700-4350** (apenas chamadas de rede fixa) ou envie mensagem pelo WhatsApp oficial **(51) 2700-4395**, com atendimento de segunda a sexta-feira, das 12h30 às 18h.";
    }

    if (
      texto.includes("coleta seletiva") ||
      texto.includes("reciclagem") ||
      texto.includes("reciclar") ||
      texto.includes("reciclavel")
    ) {
      return "O Coleta+ informa neste canal somente os dias da coleta comum. O cronograma de coleta seletiva não está disponível aqui.";
    }

    const { data, error } = await supabase
      .from("horarios")
      .select("bairro, dia");

    if (error) {
      console.error("Erro no Supabase:", error);
      return "Não consegui consultar os dias de coleta no banco de dados. Tente novamente mais tarde.";
    }

    const registros = (data || []).flatMap((item) => {
      const dia = normalizarDia(item.dia);
      return item.bairro && dia ? [{ ...item, dia }] : [];
    });
    const bairros = [
      ...new Set(registros.map((item) => item.bairro))
    ].sort((a, b) => b.length - a.length);

    const bairroEncontrado = bairros.find((bairro) =>
      texto.includes(normalizar(bairro))
    );
    const bairroNaoIdentificado =
      !bairroEncontrado &&
      (/\bbairro\s+(?!tem\b|recebe\b|atendido\b|hoje\b|amanha\b)[a-z]/.test(texto) ||
        /\bem\s+(?!que\b|quais?\b|hoje\b|amanha\b|segunda\b|terca\b|quarta\b|quinta\b|sexta\b|sabado\b|domingo\b)[a-z]/.test(texto));

    let indiceDia = diasSemana.findIndex((dia) =>
      new RegExp(`\\b${dia.split("-")[0]}\\b`).test(texto)
    );

    if (/\bhoje\b/.test(texto)) indiceDia = indiceHoje;
    if (/\bamanha\b/.test(texto)) indiceDia = indiceAmanha;

    const perguntaColeta =
      bairroEncontrado ||
      indiceDia !== -1 ||
      texto.includes("horario") ||
      texto.includes("caminhao") ||
      texto.includes("que horas") ||
      texto.includes("quando passa") ||
      perguntaProxima ||
      texto.includes("coleta") ||
      texto.includes("bairro");

    if (perguntaColeta) {
      if (
        bairroNaoIdentificado &&
        (texto.includes("coleta") ||
          texto.includes("horario") ||
          perguntaProxima ||
          indiceDia !== -1)
      ) {
        return "O cronograma de coleta ainda não está disponível para o bairro informado.";
      }

      if (perguntaProxima && !bairroEncontrado) {
        return "Informe seu bairro para eu consultar o próximo dia de coleta comum.";
      }

      if (
        bairroEncontrado &&
        !registros.some(
          (item) =>
            normalizar(item.bairro) === normalizar(bairroEncontrado)
        )
      ) {
        return `O cronograma de coleta ainda não está disponível para ${bairroEncontrado}.`;
      }

      let bairrosAlvo = registros.filter(
        (item) =>
          !bairroEncontrado ||
          normalizar(item.bairro) === normalizar(bairroEncontrado)
      );
      const diasBairro = [
        ...new Set(bairrosAlvo.map((item) => normalizar(item.dia)))
      ].sort(
        (a, b) => diasSemana.indexOf(a) - diasSemana.indexOf(b)
      );

      if (bairroEncontrado && diasBairro.length === 0) {
        return `O cronograma de coleta ainda não está disponível para ${bairroEncontrado}.`;
      }

      if (perguntaProxima) {
        const proximosDias = diasBairro
          .map((dia) => ({
            dia,
            distancia:
              (diasSemana.indexOf(dia) - indiceHoje + 7) % 7
          }))
          .sort((a, b) => a.distancia - b.distancia);

        const proximo = proximosDias[0];
        if (!proximo) {
          return `O cronograma de coleta ainda não está disponível para ${bairroEncontrado}.`;
        }

        return `A próxima coleta comum em ${bairroEncontrado} será ${nomesDias[diasSemana.indexOf(proximo.dia)]}${proximo.distancia === 0 ? " (hoje)" : ""}.`;
      }

      if (indiceDia !== -1) {
        bairrosAlvo = registros.filter(
          (item) =>
            normalizar(item.dia) === diasSemana[indiceDia] &&
            (!bairroEncontrado ||
              normalizar(item.bairro) === normalizar(bairroEncontrado))
        );
        if (bairrosAlvo.length === 0) {
          return bairroEncontrado
            ? `Não há coleta comum programada para ${bairroEncontrado} na ${nomesDias[indiceDia]}.`
            : `Não há bairros com coleta comum programada para ${nomesDias[indiceDia]}.`;
        }

        if (!bairroEncontrado) {
          const listaBairros = [
            ...new Set(bairrosAlvo.map((item) => item.bairro))
          ].join(", ");
          const referenciaDia = /\bhoje\b/.test(texto)
            ? "Hoje"
            : /\bamanha\b/.test(texto)
              ? "Amanhã"
              : `Na ${nomesDias[indiceDia]}`;
          return `${referenciaDia}, a coleta comum atende: ${listaBairros}.`;
        }

        const referenciaDia = /\bhoje\b/.test(texto)
          ? "hoje"
          : /\bamanha\b/.test(texto)
            ? "amanhã"
            : `na ${nomesDias[indiceDia]}`;
        return `Sim, há coleta comum em ${bairroEncontrado} ${referenciaDia}.`;
      } else if (!bairroEncontrado) {
        return "Qual bairro você deseja consultar? Posso informar os dias da coleta comum, inclusive hoje e amanhã.";
      }

      const listaDias = diasBairro
        .map((dia) => nomesDias[diasSemana.indexOf(dia)])
        .join(", ");
      const frequencia = diasBairro.length;
      const avisoHorario = texto.includes("horario") || texto.includes("que horas")
        ? " O Coleta+ informa os dias, não horários exatos."
        : "";

      return `${bairroEncontrado} tem coleta comum ${frequencia === 1 ? "1 dia" : `${frequencia} dias`} por semana: ${listaDias}.${avisoHorario}`;
    }

    // Consulta a IA somente quando não houver resposta programada.
    if (pergunta.length > 500) {
      return "Digite uma pergunta de até 500 caracteres.";
    }

    // Proteção básica: não encaminha e-mails, números longos ou endereços explícitos.
    if (/@|(?:\d[.()\s+-]*){8,}|\b(?:cpf|rg|senha|meu endereco|minha rua)\b/i.test(texto)) {
      return "Por segurança, reformule sua pergunta sem dados pessoais.";
    }

    try {
      const { data, error } = await supabase.functions.invoke("chatbot-ia", {
        body: { pergunta }
      });

      if (error || typeof data?.resposta !== "string" || !data.resposta.trim()) {
        return "A inteligência artificial está indisponível no momento. Você ainda pode consultar os dias da coleta comum e registrar ocorrências pelo Coleta+.";
      }

      return data.resposta;
    } catch {
      return "Não consegui consultar a inteligência artificial. Tente novamente mais tarde.";
    }
  }

  async function enviarMensagem(pergunta = mensagem) {
    if (!pergunta.trim() || carregando) return;

    const texto = pergunta.trim();
    setMensagens((atuais) => [
      ...atuais,
      { tipo: "usuario", texto }
    ]);
    setMensagem("");
    setCarregando(true);

    try {
      const resposta = await gerarResposta(texto);
      setMensagens((atuais) => [
        ...atuais,
        { tipo: "bot", texto: resposta }
      ]);
    } catch (error) {
      console.error(error);
      setMensagens((atuais) => [
        ...atuais,
        {
          tipo: "bot",
          texto:
            error instanceof Error
              ? error.message
              : "Ocorreu um erro ao consultar as informações."
        }
      ]);
    } finally {
      setCarregando(false);
    }
  }

  function fecharComEscape(event) {
    if (event.key === "Escape") setAberto(false);
  }

  return (
    <div
      className="chatbot-container"
      onKeyDown={fecharComEscape}
    >
      <section
        id="coletabot-window"
        className={`chatbot-janela ${aberto ? "aberta" : ""}`}
        aria-label="Conversa com o ColetaBot"
        aria-hidden={!aberto}
        inert={!aberto}
      >
        <header className="chatbot-header">
          <div className="chatbot-identidade">
            <span className="chatbot-avatar-cabecalho">
              <IconeRobo />
            </span>
            <div>
              <h3>ColetaBot</h3>
              <span>Assistente virtual</span>
            </div>
          </div>
          <button
            type="button"
            className="chatbot-fechar"
            aria-label="Fechar chat"
            onClick={() => setAberto(false)}
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div
          className="chatbot-mensagens"
          ref={mensagensRef}
          aria-live="polite"
        >
          {mensagens.map((item, index) => (
            <div
              key={`${item.tipo}-${index}`}
              className={`chatbot-linha ${item.tipo}`}
            >
              {item.tipo === "bot" && (
                <span className="chatbot-avatar-mensagem">
                  <IconeRobo />
                </span>
              )}
              <div className={`mensagem ${item.tipo}`}>
                {item.texto.split(/(\*\*[^*]+\*\*)/g).map((parte, parteIndex) =>
                  parte.startsWith("**") && parte.endsWith("**") ? (
                    <strong key={parteIndex}>
                      {parte.slice(2, -2)}
                    </strong>
                  ) : (
                    parte
                  )
                )}
              </div>
            </div>
          ))}

          {mensagens.length === 1 && !carregando && (
            <div className="chatbot-sugestoes" aria-label="Sugestões de perguntas">
              <p>Perguntas sugeridas</p>
              <div>
                {sugestoes.map((sugestao) => (
                  <button
                    key={sugestao.texto}
                    type="button"
                    disabled={carregando}
                    onClick={() => enviarMensagem(sugestao.texto)}
                  >
                    <IconeSugestao tipo={sugestao.icone} />
                    <span>{sugestao.texto}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {carregando && (
            <div className="chatbot-linha bot">
              <span className="chatbot-avatar-mensagem">
                <IconeRobo />
              </span>
              <div className="chatbot-digitando" role="status" aria-label="ColetaBot está respondendo">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
        </div>

        <form
          className="chatbot-input"
          onSubmit={(event) => {
            event.preventDefault();
            enviarMensagem();
          }}
        >
          <input
            type="text"
            aria-label="Mensagem para o ColetaBot"
            placeholder="Digite sua dúvida..."
            maxLength={500}
            value={mensagem}
            onChange={(event) => setMensagem(event.target.value)}
          />
          <button
            type="submit"
            aria-label="Enviar mensagem"
            disabled={carregando || !mensagem.trim()}
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="m22 2-7 20-4-9-9-4 20-7Z" />
              <path d="M22 2 11 13" />
            </svg>
          </button>
        </form>
      </section>

      <button
        type="button"
        className="chatbot-botao"
        aria-expanded={aberto}
        aria-controls="coletabot-window"
        aria-label={aberto ? "Fechar ColetaBot" : "Fale com o ColetaBot"}
        onClick={() => setAberto((valorAtual) => !valorAtual)}
      >
        {aberto ? (
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3-.6L4 20l1.6-4A7.5 7.5 0 1 1 20 11.5Z" />
            <path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01" />
          </svg>
        )}
        <span>{aberto ? "Fechar" : "Fale com o ColetaBot"}</span>
      </button>
    </div>
  );
}

export default Chatbot;
