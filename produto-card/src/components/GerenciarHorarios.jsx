import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./GerenciarHorarios.css";

const diasSemana = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo"
];

function GerenciarHorarios() {
  const [diasColeta, setDiasColeta] = useState([]);
  const [bairro, setBairro] = useState("");
  const [dia, setDia] = useState("Segunda-feira");
  const [editandoId, setEditandoId] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarHorarios();
  }, []);

  async function carregarHorarios() {
    setCarregando(true);

    const { data, error } = await supabase
      .from("horarios")
      .select("id, bairro, dia");

    if (error) {
      setMensagem("Erro ao carregar: " + error.message);
    } else {
      const ordenados = (data || []).sort(
        (a, b) =>
          (a.bairro || "").localeCompare(b.bairro || "", "pt-BR") ||
          diasSemana.indexOf(a.dia) - diasSemana.indexOf(b.dia)
      );

      setDiasColeta(ordenados);
    }

    setCarregando(false);
  }

  function limparFormulario() {
    setBairro("");
    setDia("Segunda-feira");
    setEditandoId(null);
  }

  async function salvarHorario(evento) {
    evento.preventDefault();
    setMensagem("");

    if (!bairro.trim()) {
      setMensagem("Informe o bairro.");
      return;
    }

    setSalvando(true);

    const dados = {
      bairro: bairro.trim(),
      dia
    };

    const editando = editandoId !== null;

    const { error } = editando
      ? await supabase
          .from("horarios")
          .update(dados)
          .eq("id", editandoId)
          .select("id")
          .single()
      : await supabase
          .from("horarios")
          .insert(dados);

    if (error) {
      setMensagem("Erro ao salvar: " + error.message);
    } else {
      setMensagem(
        editando
          ? "Dia de coleta atualizado com sucesso!"
          : "Dia de coleta cadastrado com sucesso!"
      );

      limparFormulario();
      await carregarHorarios();
    }

    setSalvando(false);
  }

  function editarHorario(item) {
    setEditandoId(item.id);
    setBairro(item.bairro);
    setDia(item.dia);
    setMensagem("");

    document
      .getElementById("form-dias-coleta")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  async function excluirHorario(id) {
    const confirmar = window.confirm(
      "Tem certeza de que deseja excluir este dia de coleta?"
    );

    if (!confirmar) return;

    setMensagem("");
    setSalvando(true);

    const { error } = await supabase
      .from("horarios")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) {
      setMensagem("Erro ao excluir: " + error.message);
    } else {
      setMensagem("Dia de coleta excluído com sucesso!");

      if (editandoId === id) {
        limparFormulario();
      }

      await carregarHorarios();
    }

    setSalvando(false);
  }

  return (
    <div className="gerenciar-horarios">
      <section className="gh-card">
        <h2>
          {editandoId !== null
            ? "Editar dia de coleta"
            : "Cadastrar dia de coleta"}
        </h2>

        <p className="gh-subtitulo">
          Cadastre os dias da semana da coleta comum por bairro.
        </p>

        <form
          id="form-dias-coleta"
          className="gh-form"
          onSubmit={salvarHorario}
        >
          <label htmlFor="gh-bairro">Bairro</label>

          <input
            id="gh-bairro"
            type="text"
            placeholder="Digite o nome do bairro"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
            required
          />

          <div className="gh-grid">
            <div>
              <label htmlFor="gh-dia">
                Dia da semana
              </label>

              <select
                id="gh-dia"
                value={dia}
                onChange={(e) => setDia(e.target.value)}
              >
                {diasSemana.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            className="gh-btn-salvar"
            type="submit"
            disabled={salvando}
          >
            {salvando
              ? "Aguarde..."
              : editandoId !== null
              ? "Salvar alterações"
              : "+ Cadastrar dia"}
          </button>

          {editandoId !== null && (
            <button
              className="gh-btn-cancelar"
              type="button"
              onClick={limparFormulario}
              disabled={salvando}
            >
              Cancelar edição
            </button>
          )}
        </form>

        {mensagem && (
          <p className="gh-mensagem" role="status">
            {mensagem}
          </p>
        )}
      </section>

      <section className="gh-card">
        <h2>Dias de coleta cadastrados</h2>

        <p className="gh-subtitulo">
          Total de dias: {diasColeta.length}
        </p>

        {carregando ? (
          <p>Carregando dias de coleta...</p>
        ) : diasColeta.length === 0 ? (
          <p>Nenhum dia de coleta cadastrado.</p>
        ) : (
          <div className="gh-tabela-container">
            <table className="gh-tabela">
              <thead>
                <tr>
                  <th>Bairro</th>
                  <th>Dia da semana</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {diasColeta.map((item) => (
                  <tr key={item.id}>
                    <td>{item.bairro}</td>
                    <td>{item.dia}</td>
                    <td>
                      <div className="gh-acoes">
                        <button
                          className="gh-btn-editar"
                          disabled={salvando}
                          onClick={() => editarHorario(item)}
                        >
                          Editar
                        </button>

                        <button
                          className="gh-btn-excluir"
                          disabled={salvando}
                          onClick={() => excluirHorario(item.id)}
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default GerenciarHorarios;