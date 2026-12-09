import GerenciarAvisos from "./GerenciarAvisos";
import GerenciarHorarios from "./GerenciarHorarios";
import { lazy, Suspense, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./AdminPage.css";

const GerenciarAvisosMapa = lazy(() => import("./GerenciarAvisosMapa"));


const statusDisponiveis = [
  "Pendente",
  "Em andamento",
  "Resolvido"
];

function formatarDataColeta(valor) {
  if (!valor) return "—";

  const dataIso = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dataIso) {
    return `${dataIso[3]}/${dataIso[2]}/${dataIso[1]}`;
  }

  return valor;
}

function classeStatus(status) {
  if (status === "Pendente") return "admin-status-pendente";
  if (status === "Em andamento") return "admin-status-andamento";
  if (status === "Resolvido") return "admin-status-resolvido";
  return "";
}

function AdminPage() {
  const [filtro, setFiltro] = useState("Todos");
  const [aba, setAba] = useState("ocorrencias");
  const [ocorrencias, setOcorrencias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [usuario, setUsuario] = useState(null);
  const [autorizado, setAutorizado] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [salvandoId, setSalvandoId] = useState(null);
const [fotoVisualizada, setFotoVisualizada] = useState(null);
const [carregandoFoto, setCarregandoFoto] = useState(null);

  useEffect(() => {
    let ativo = true;

    async function verificarAcesso() {
      setCarregando(true);

      const { data: dadosUsuario, error: erroUsuario } =
        await supabase.auth.getUser();

      const usuarioAtual = dadosUsuario?.user;

      if (erroUsuario || !usuarioAtual) {
        if (ativo) {
          setUsuario(null);
          setAutorizado(false);
          setOcorrencias([]);
          setCarregando(false);
        }
        return;
      }

      const { data: administrador, error: erroAdmin } =
        await supabase
          .from("administradores")
          .select("usuario_id")
          .eq("usuario_id", usuarioAtual.id)
          .maybeSingle();

      if (!ativo) return;

      const temAcesso = !erroAdmin && !!administrador;

      setUsuario(usuarioAtual);
      setAutorizado(temAcesso);

      if (temAcesso) {
        await carregarOcorrencias();
      } else {
        setOcorrencias([]);
      }

      if (ativo) setCarregando(false);
    }

    verificarAcesso();

    const { data: assinatura } =
      supabase.auth.onAuthStateChange(() => {
        verificarAcesso();
      });

    return () => {
      ativo = false;
      assinatura.subscription.unsubscribe();
    };
  }, []);

  async function carregarOcorrencias() {
    const { data, error } = await supabase
      .from("ocorrencias")
      .select("*")
      .order("criado_em", { ascending: false });

    if (error) {
      setMensagem("Erro ao carregar ocorrências: " + error.message);
      return;
    }

    setOcorrencias(data || []);
  }

  async function entrar(evento) {
    evento.preventDefault();
    setMensagem("");
    setCarregando(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha
    });

    if (error) {
      setMensagem("Não foi possível entrar: " + error.message);
      setCarregando(false);
    }

    setSenha("");
  }

async function sair() {
  setFotoVisualizada(null);

  await supabase.auth.signOut();

  setUsuario(null);
  setAutorizado(false);
  setOcorrencias([]);
}

  async function atualizarStatus(id, novoStatus) {
    setSalvandoId(id);
    setMensagem("");

    const { data, error } = await supabase
      .from("ocorrencias")
      .update({ status: novoStatus })
      .eq("id", id)
      .select("id, status")
      .single();

    if (error) {
      setMensagem("Erro ao atualizar: " + error.message);
    } else {
      setOcorrencias((anteriores) =>
        anteriores.map((ocorrencia) =>
          ocorrencia.id === id
            ? { ...ocorrencia, status: data.status }
            : ocorrencia
        )
      );
      setMensagem("Status atualizado com sucesso!");
    }

    setSalvandoId(null);
  }
async function visualizarFoto(caminho) {
  if (!caminho || !autorizado) return;

  setCarregandoFoto(caminho);
  setMensagem("");

  try {
    const { data, error } = await supabase
      .storage
      .from("fotos-ocorrencias")
      .createSignedUrl(caminho, 300);

    if (error) {
      throw error;
    }

    setFotoVisualizada(data.signedUrl);

  } catch (erro) {
    console.error("Erro ao visualizar foto:", erro);

    setMensagem(
      "Não foi possível visualizar a imagem."
    );

  } finally {
    setCarregandoFoto(null);
  }
}
  const total = ocorrencias.length;
  const pendentes = ocorrencias.filter(
    (item) => item.status === "Pendente"
  ).length;
  const andamento = ocorrencias.filter(
    (item) => item.status === "Em andamento"
  ).length;
  const resolvidas = ocorrencias.filter(
    (item) => item.status === "Resolvido"
  ).length;

  const ocorrenciasFiltradas = ocorrencias.filter(
    (item) => filtro === "Todos" || item.status === filtro
  );

  if (carregando) {
    return (
      <main className="admin-page">
        <p>Verificando acesso administrativo...</p>
      </main>
    );
  }

  if (!usuario) {
    return (
      <main className="admin-page">
        <div className="admin-header">
          <h1>Acesso Administrativo</h1>
          <p>Entre com sua conta para gerenciar as ocorrências.</p>
        </div>

        <form className="admin-login" onSubmit={entrar}>
          <label htmlFor="admin-email">E-mail</label>
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="admin-senha">Senha</label>
          <input
            id="admin-senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />

          <button type="submit">Entrar</button>
          {mensagem && <p role="alert">{mensagem}</p>}
        </form>
      </main>
    );
  }

  if (!autorizado) {
    return (
      <main className="admin-page">
        <h1>Acesso não autorizado</h1>
        <p>Sua conta não possui permissão administrativa.</p>
        <button onClick={sair}>Sair da conta</button>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-header">
        <div className="admin-header-copy">
          <span className="admin-kicker">COLETA+ / ÁREA ADMINISTRATIVA</span>
          <h1>Painel Administrativo</h1>
          <p>
            Gerencie as ocorrências registradas
            pela comunidade de Esteio.
          </p>
        </div>
        <button className="admin-sair" type="button" onClick={sair}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path
              d="M10 17l5-5-5-5m5 5H3m9-9h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Sair da conta
        </button>
      </div>

      <div className="admin-abas" role="group" aria-label="Seções administrativas">
        <button
          type="button"
          aria-pressed={aba === "ocorrencias"}
          className={aba === "ocorrencias" ? "ativa" : ""}
          onClick={() => setAba("ocorrencias")}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path
              d="M8 4h8m-8 4h8m-8 4h5m-8-9h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7l-4 1V5a2 2 0 0 1 2-2Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Ocorrências
        </button>

        <button
          type="button"
          aria-pressed={aba === "avisos"}
          className={aba === "avisos" ? "ativa" : ""}
          onClick={() => setAba("avisos")}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 13V9a2 2 0 0 1 2-2h3l8-4v16l-8-4H6a2 2 0 0 1-2-2Zm5 2 2 6h4l-3-7"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M20 8a5 5 0 0 1 0 6"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          Gerenciar avisos
        </button>

        <button
          type="button"
          aria-pressed={aba === "mapa"}
          className={aba === "mapa" ? "ativa" : ""}
          onClick={() => setAba("mapa")}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path
              d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <circle
              cx="12"
              cy="10"
              r="2.5"
              stroke="currentColor"
              strokeWidth="1.7"
            />
          </svg>
          Avisos no mapa
        </button>

        <button
          type="button"
          aria-pressed={aba === "horarios"}
          className={aba === "horarios" ? "ativa" : ""}
          onClick={() => setAba("horarios")}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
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
          Dias de coleta
        </button>
      </div>

      {aba === "avisos" && <GerenciarAvisos />}
      {aba === "mapa" && (
        <Suspense fallback={<p className="admin-carregando">Carregando gerenciamento do mapa...</p>}>
          <GerenciarAvisosMapa />
        </Suspense>
      )}
      {aba === "horarios" && <GerenciarHorarios />}

      {aba === "ocorrencias" && (
        <>
      <div className="admin-cards">
        <div className="admin-card admin-card-total">
          <div className="admin-card-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M8 4h8m-8 4h8m-8 4h5m-8-9h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7l-4 1V5a2 2 0 0 1 2-2Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <span>Total de ocorrências</span>
            <h2>{total}</h2>
          </div>
        </div>

        <div className="admin-card admin-card-pendente">
          <div className="admin-card-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <path
                d="M12 7v5l3 2"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <span>Pendentes</span>
            <h2>{pendentes}</h2>
          </div>
        </div>

        <div className="admin-card admin-card-andamento">
          <div className="admin-card-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M20 7v5h-5M4 17v-5h5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <span>Em andamento</span>
            <h2>{andamento}</h2>
          </div>
        </div>

        <div className="admin-card admin-card-resolvido">
          <div className="admin-card-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="m5 12 4.5 4.5L19 7"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <span>Resolvidas</span>
            <h2>{resolvidas}</h2>
          </div>
        </div>
      </div>

      <section className="admin-tabela">
        <div className="admin-tabela-topo">
          <div>
            <h2>Ocorrências recebidas</h2>
            <p>Acompanhe os registros enviados pelos moradores e atualize cada status.</p>
          </div>
          <label className="admin-filtro" htmlFor="admin-filtro-status">
            <span>Filtrar por status</span>
            <select
              id="admin-filtro-status"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            >
              <option>Todos</option>
              {statusDisponiveis.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="admin-tabela-resumo">
          Exibindo {ocorrenciasFiltradas.length}{" "}
          {ocorrenciasFiltradas.length === 1 ? "ocorrência" : "ocorrências"}
        </div>

        {mensagem && <p className="admin-feedback" role="status">{mensagem}</p>}

        {ocorrenciasFiltradas.length === 0 ? (
          <div className="admin-vazio">
            <p>Nenhuma ocorrência encontrada.</p>
          </div>
        ) : (
          <div className="admin-lista-container">
            <table className="admin-lista">
              <thead>
                <tr>
                  <th>Bairro</th>
                  <th>Endereço</th>
                  <th>E-mail</th>
                  <th>Tipo</th>
                  <th>Descrição</th>
                  <th>Foto</th>
                  <th>Data da coleta</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {ocorrenciasFiltradas.map((item) => (
                  <tr key={item.id}>
          <td>{item.bairro}</td>
<td>{item.endereco}</td>

<td>
  {item.email ? (
    <a
      href={`mailto:${item.email}`}
      className="admin-email-link"
    >
      {item.email}
    </a>
  ) : (
    "Não informado"
  )}
</td>

<td>{item.tipo}</td>
<td>{item.descricao}</td>
<td>
  {item.foto_path ? (
    <button
      type="button"
      className="admin-botao-foto"
      disabled={carregandoFoto !== null}
      onClick={() => visualizarFoto(item.foto_path)}
    >
      {carregandoFoto === item.foto_path
        ? "Carregando..."
        : "Visualizar foto"}
    </button>
  ) : (
    <span className="admin-sem-foto">
      Sem foto
    </span>
  )}
</td>
<td>{formatarDataColeta(item.data_coleta)}</td>
                    <td>
                      <select
                        className={`admin-status-select ${classeStatus(item.status)}`}
                        value={item.status}
                        disabled={salvandoId === item.id}
                        onChange={(e) =>
                          atualizarStatus(item.id, e.target.value)
                        }
                      >
                        {statusDisponiveis.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
        </>
      )}

{fotoVisualizada && (
  <div
    className="admin-modal-foto"
    onClick={() => setFotoVisualizada(null)}
  >
    <div
      className="admin-modal-conteudo"
      role="dialog"
      aria-modal="true"
      aria-label="Foto da ocorrência"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="admin-modal-topo">
        <h2>Foto da ocorrência</h2>

        <button
          type="button"
          className="admin-fechar-foto"
          aria-label="Fechar imagem"
          onClick={() => setFotoVisualizada(null)}
        >
          ×
        </button>
      </div>

      <img
        src={fotoVisualizada}
        alt="Foto enviada pelo morador"
        className="admin-imagem-ocorrencia"
      />

      <button
        type="button"
        className="admin-botao-foto"
        onClick={() => setFotoVisualizada(null)}
      >
        Fechar imagem
      </button>
    </div>
  </div>
)}

    </main>
  );
}

export default AdminPage;