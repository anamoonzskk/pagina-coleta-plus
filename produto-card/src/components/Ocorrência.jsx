
import { useState } from "react";

function OcorrenciaForm({ onEnviarOcorrencia }) {
  const [formulario, setFormulario] = useState({
    tipo: "",
    bairro: "",
    endereco: "",
    data: "",
    descricao: ""
  });

  const [foto, setFoto] = useState(null);

  function atualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario({
      ...formulario,
      [name]: value
    });
  }

  function enviarOcorrencia(evento) {
    evento.preventDefault();

    onEnviarOcorrencia(formulario);
    setFormulario({
      tipo: "",
      bairro: "",
      endereco: "",
      data: "",
      descricao: ""
    });
    setFoto(null);
    evento.currentTarget.reset();
  }

  return (
    <section className="form-card">
      <h2>Dados da ocorrência</h2>

      <form onSubmit={enviarOcorrencia}>
        <div className="form-grid">
          <div className="campo">
            <label htmlFor="tipo">Tipo de ocorrência</label>
            <select
              id="tipo"
              name="tipo"
              value={formulario.tipo}
              onChange={atualizarCampo}
              required
            >
              <option value="">Selecione uma opção</option>
              <option value="Coleta não realizada">
                Coleta não realizada
              </option>
              <option value="Atraso na coleta">
                Atraso na coleta
              </option>
              <option value="Lixo acumulado">
                Lixo acumulado
              </option>
              <option value="Outro">Outro</option>
            </select>
          </div>

          <div className="campo">
            <label htmlFor="bairro">Bairro</label>
            <select
              id="bairro"
              name="bairro"
              value={formulario.bairro}
              onChange={atualizarCampo}
              required
            >
              <option value="">Selecione seu bairro</option>
              <option value="Centro">Centro</option>
              <option value="São José">São José</option>
              <option value="Primavera">Primavera</option>
              <option value="Outro">Outro</option>
            </select>
          </div>

          <div className="campo campo-completo">
            <label htmlFor="endereco">Rua e número</label>
            <input
              id="endereco"
              type="text"
              name="endereco"
              placeholder="Ex.: Rua das Flores, 120"
              value={formulario.endereco}
              onChange={atualizarCampo}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="data">
              Data da coleta não realizada
            </label>
            <input
              id="data"
              type="date"
              name="data"
              value={formulario.data}
              onChange={atualizarCampo}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="descricao">Descrição</label>
            <textarea
              id="descricao"
              name="descricao"
              placeholder="Conte o que aconteceu..."
              value={formulario.descricao}
              onChange={atualizarCampo}
              required
            />
          </div>

          <div className="campo campo-completo">
            <label htmlFor="foto">Foto (opcional)</label>
            <label className="upload-area" htmlFor="foto">
              + {foto ? foto.name : "Anexar imagem"}
            </label>
            <input
              id="foto"
              type="file"
              accept="image/*"
              className="input-arquivo"
              onChange={(e) =>
                setFoto(e.target.files[0] || null)
              }
            />
          </div>
        </div>

        <button className="botao-enviar" type="submit">
          Enviar ocorrência
        </button>

        <p className="aviso-privacidade">
          Seus dados serão usados apenas para
          acompanhamento do serviço.
        </p>
      </form>
    </section>
  );
}

export default OcorrenciaForm;
