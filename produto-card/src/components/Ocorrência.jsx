
import { useState, useRef, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

const formularioInicial = {
  tipo: "",
  bairro: "",
  endereco: "",
  email: "",
  data: "",
  descricao: ""
};

const formatosPermitidos = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

function OcorrenciaForm() {
  const [formulario, setFormulario] = useState(formularioInicial);
  const [foto, setFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);

  const inputFotoRef = useRef(null);

  // Gera a prévia da imagem
  useEffect(() => {
    if (!foto) {
      setPreviewFoto("");
      return;
    }

    const url = URL.createObjectURL(foto);
    setPreviewFoto(url);

    return () => URL.revokeObjectURL(url);
  }, [foto]);

  function atualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  // Selecionar e validar a imagem
  function selecionarFoto(evento) {
    const arquivo = evento.target.files[0];

    if (!arquivo) return;

    setMensagem("");
    setSucesso(false);

    if (!formatosPermitidos.includes(arquivo.type)) {
      setMensagem("Selecione uma imagem JPG, PNG ou WEBP.");
      removerFoto();
      return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {
      setMensagem("A imagem deve possuir no máximo 5 MB.");
      removerFoto();
      return;
    }

    setFoto(arquivo);
  }

  // Remover imagem selecionada
  function removerFoto() {
    setFoto(null);
    setPreviewFoto("");

    if (inputFotoRef.current) {
      inputFotoRef.current.value = "";
    }
  }

  async function enviarOcorrencia(evento) {
    evento.preventDefault();

    if (enviando) return;

    setMensagem("");
    setSucesso(false);

    const emailContato = formulario.email.trim();

    // Validação do e-mail opcional
    if (
      emailContato &&
      (
        emailContato.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailContato)
      )
    ) {
      setMensagem("Informe um e-mail válido.");
      return;
    }

    if (
      !formulario.endereco.trim() ||
      !formulario.descricao.trim()
    ) {
      setMensagem("Preencha todos os campos obrigatórios.");
      return;
    }

    // Validação da imagem
    if (foto) {
      if (!formatosPermitidos.includes(foto.type)) {
        setMensagem("Formato de imagem inválido.");
        return;
      }

      if (foto.size > 5 * 1024 * 1024) {
        setMensagem("A imagem deve possuir no máximo 5 MB.");
        return;
      }
    }

    setEnviando(true);

    try {
      let fotoPath = null;

      // Enviar imagem ao Supabase Storage
      if (foto) {
        const extensoes = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp"
        };

        const extensao = extensoes[foto.type];

        const nomeArquivo =
          `${crypto.randomUUID()}.${extensao}`;

        const { data, error: erroFoto } = await supabase
          .storage
          .from("fotos-ocorrencias")
          .upload(nomeArquivo, foto, {
            contentType: foto.type,
            upsert: false
          });

        if (erroFoto) {
          throw erroFoto;
        }

        fotoPath = data.path;
      }

      // Salvar ocorrência no banco de dados
      const { error } = await supabase
        .from("ocorrencias")
        .insert([
          {
            tipo: formulario.tipo,
            bairro: formulario.bairro,
            endereco: formulario.endereco.trim(),
            email: emailContato || null,
            data_coleta: formulario.data,
            descricao: formulario.descricao.trim(),
            foto_path: fotoPath,
            status: "Pendente"
          }
        ]);

      if (error) {
        throw error;
      }

      setMensagem("Ocorrência enviada com sucesso!");
      setSucesso(true);

      // Limpar formulário
      setFormulario({ ...formularioInicial });
      removerFoto();

    } catch (erro) {
      console.error("Erro ao enviar ocorrência:", erro);

      setMensagem(
        "Erro ao enviar ocorrência. Tente novamente."
      );

      setSucesso(false);

    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="form-card">
      <h2>Dados da ocorrência</h2>

      <form onSubmit={enviarOcorrencia}>
        <div className="form-grid">

          {/* TIPO DE OCORRÊNCIA */}
          <div className="campo">
            <label htmlFor="tipo">
              Tipo de ocorrência
            </label>

            <select
              id="tipo"
              name="tipo"
              value={formulario.tipo}
              onChange={atualizarCampo}
              required
            >
              <option value="">
                Selecione uma opção
              </option>

              <option value="Coleta não realizada">
                Coleta não realizada
              </option>

              <option value="Atraso na coleta">
                Atraso na coleta
              </option>

              <option value="Lixo acumulado">
                Lixo acumulado
              </option>

              <option value="Outro">
                Outro
              </option>
            </select>
          </div>

          {/* BAIRRO */}
          <div className="campo">
            <label htmlFor="bairro">
              Bairro
            </label>

            <select
              id="bairro"
              name="bairro"
              value={formulario.bairro}
              onChange={atualizarCampo}
              required
            >
              <option value="">
                Selecione seu bairro
              </option>

              <option value="Centro">
                Centro
              </option>

              <option value="São José">
                São José
              </option>

              <option value="Primavera">
                Primavera
              </option>

              <option value="Outro">
                Outro
              </option>
            </select>
          </div>

          {/* ENDEREÇO */}
          <div className="campo campo-completo">
            <label htmlFor="endereco">
              Rua e número
            </label>

            <input
              id="endereco"
              type="text"
              name="endereco"
              placeholder="Ex.: Rua das Flores, 120"
              value={formulario.endereco}
              onChange={atualizarCampo}
              maxLength={200}
              required
            />
          </div>

          {/* E-MAIL */}
          <div className="campo campo-completo">
            <label htmlFor="email">
              E-mail (opcional)
            </label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="Ex.: seuemail@exemplo.com"
              value={formulario.email}
              onChange={atualizarCampo}
              maxLength={254}
              autoComplete="email"
              aria-describedby="email-ajuda"
            />

            <small
              id="email-ajuda"
              className="email-ajuda"
            >
              Informe seu e-mail caso deseje receber
              um retorno sobre a ocorrência.
            </small>
          </div>

          {/* DATA */}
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

          {/* DESCRIÇÃO */}
          <div className="campo">
            <label htmlFor="descricao">
              Descrição
            </label>

            <textarea
              id="descricao"
              name="descricao"
              placeholder="Conte o que aconteceu..."
              value={formulario.descricao}
              onChange={atualizarCampo}
              maxLength={2000}
              required
            />
          </div>

          {/* FOTO DA OCORRÊNCIA */}
          <div className="campo campo-completo">
            <label htmlFor="foto">
              Foto (opcional)
            </label>

            <button
              type="button"
              className="upload-area"
              disabled={enviando}
              onClick={() => inputFotoRef.current?.click()}
            >
              + {foto ? foto.name : "Anexar imagem"}
            </button>

            <input
              id="foto"
              ref={inputFotoRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="input-arquivo"
              disabled={enviando}
              onChange={selecionarFoto}
            />

            <small className="email-ajuda">
              Formatos aceitos: JPG, PNG e WEBP.
              Tamanho máximo: 5 MB.
            </small>

            {/* PRÉVIA DA IMAGEM */}
            {foto && previewFoto && (
              <div className="preview-foto">
                <img
                  src={previewFoto}
                  alt="Prévia da foto da ocorrência"
                />
              </div>
            )}

            {/* REMOVER IMAGEM */}
            {foto && (
              <button
                type="button"
                className="botao-remover-foto"
                disabled={enviando}
                onClick={removerFoto}
              >
                Remover imagem
              </button>
            )}
          </div>

        </div>

        {/* BOTÃO DE ENVIO */}
        <button
          className="botao-enviar"
          type="submit"
          disabled={enviando}
        >
          {enviando
            ? "Enviando..."
            : "Enviar ocorrência"}
        </button>

        {/* MENSAGEM DE RESULTADO */}
        {mensagem && (
          <p
            role="status"
            style={{
              marginTop: "15px",
              color: sucesso ? "#176B45" : "#C62828",
              fontWeight: "600"
            }}
          >
            {mensagem}
          </p>
        )}

        <p className="aviso-privacidade">
          Os dados informados serão utilizados apenas
          para acompanhamento da ocorrência. O e-mail
          é opcional e será utilizado exclusivamente
          para contato relacionado ao registro.
          Evite anexar imagens que exponham dados pessoais
          de outras pessoas.
        </p>

      </form>
    </section>
  );
}

export default OcorrenciaForm;
