
function ComoFunciona() {
  return (
    <aside className="como-funciona">
      <h2>Como funciona?</h2>

      <ol>
        <li>
          <span className="ocorrencia-etapa-numero">01</span>
          <div>
            <h3>Informe os dados</h3>
            <p>Escolha o tipo de ocorrência e indique o local e a data.</p>
          </div>
        </li>
        <li>
          <span className="ocorrencia-etapa-numero">02</span>
          <div>
            <h3>Descreva o ocorrido</h3>
            <p>Conte o que aconteceu e, se desejar, anexe uma imagem.</p>
          </div>
        </li>
        <li>
          <span className="ocorrencia-etapa-numero">03</span>
          <div>
            <h3>Envie seu registro</h3>
            <p>As informações ficam registradas para análise da equipe.</p>
          </div>
        </li>
      </ol>

      <section className="ocorrencia-incentivo">
        <h3>Juntos por uma cidade melhor.</h3>
        <p>
          Sua participação cidadã ajuda a cuidar dos espaços que compartilhamos.
        </p>
      </section>
    </aside>
  );
}

export default ComoFunciona;
