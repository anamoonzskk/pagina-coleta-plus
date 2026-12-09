
import { useState, useRef, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import "./Ocorrencia.css";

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

const iconesCampo = {
  tipo: ["M9 5h6M9 3h6a2 2 0 0 1 2 2v1h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V5a2 2 0 0 1 2-2Z", "M8 12h8M8 16h8"],
  bairro: ["M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z", "M12 10h.01"],
  endereco: ["M3 10.5 12 3l9 7.5", "M5 9v11h14V9", "M9 20v-6h6v6"],
  email: ["M3 5h18v14H3z", "m3 6 9 7 9-7"],
  data: ["M4 6h16v15H4z", "M8 3v6M16 3v6M4 11h16"],
  descricao: ["M4 5h16v12H9l-5 4V5Z", "M8 9h8M8 13h5"],
  foto: ["M3 5h18v14H3z", "M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z", "m4 17 5-5 3 3 3-4 5 6"]
};

function IconeCampo({ tipo }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {iconesCampo[tipo].map((caminho) => (
        <path key={caminho} d={caminho} />
      ))}
    </svg>
  );
}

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
              <IconeCampo tipo="tipo" />
              <span>Tipo de ocorrência</span>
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
              <IconeCampo tipo="bairro" />
              <span>Bairro</span>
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
              <IconeCampo tipo="endereco" />
              <span>Rua e número</span>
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
              <IconeCampo tipo="email" />
              <span>E-mail (opcional)</span>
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
              <IconeCampo tipo="data" />
              <span>Data da coleta não realizada</span>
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
          <div className="campo campo-completo">
            <label htmlFor="descricao">
              <IconeCampo tipo="descricao" />
              <span>Descrição</span>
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
            <label htmlFor="foto" className="ocorrencia-label-foto">
              <IconeCampo tipo="foto" />
              <span>Foto (opcional)</span>
            </label>

            <button
              type="button"
              className="upload-area ocorrencia-upload-area"
              disabled={enviando}
              onClick={() => inputFotoRef.current?.click()}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <circle cx="8.5" cy="9" r="1.5" />
                <path d="m4 17 5-5 3 3 3-4 5 6" />
              </svg>
              <span className="ocorrencia-upload-titulo">
                {foto ? foto.name : "Anexar uma imagem"}
              </span>
              <span className="ocorrencia-upload-formatos">
                JPG, PNG ou WEBP · até 5 MB
              </span>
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
          {!enviando && (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d="m22 2-7 20-4-9-9-4 20-7Z" />
              <path d="M22 2 11 13" />
            </svg>
          )}
          {enviando
            ? "Enviando..."
            : "Enviar ocorrência"}
        </button>

        {/* MENSAGEM DE RESULTADO */}
        {mensagem && (
          <p
            role="status"
            className={sucesso ? "ocorrencia-mensagem sucesso" : "ocorrencia-mensagem erro"}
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
