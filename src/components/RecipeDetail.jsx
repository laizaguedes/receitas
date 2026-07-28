export default function RecipeDetail({ receita, onVoltar }) {
  return (
    <article className="detail">
      <button className="detail__back" type="button" onClick={onVoltar}>
        ← Voltar
      </button>

      <div className="detail__hero">
        <img className="detail__image" src={receita.imagem} alt={receita.titulo} />
        <div className="detail__hero-overlay">
          <span className="detail__badge">{receita.categoria}</span>
          <h1 className="detail__title">{receita.titulo}</h1>
        </div>
      </div>

      <p className="detail__desc">{receita.descricao}</p>

      <div className="detail__stats">
        <div className="stat">
          <span className="stat__value">{receita.tempoPreparo}</span>
          <span className="stat__label">Tempo</span>
        </div>
        <div className="stat">
          <span className="stat__value">{receita.porcoes}</span>
          <span className="stat__label">Porções</span>
        </div>
        <div className="stat">
          <span className="stat__value">{receita.calorias} kcal</span>
          <span className="stat__label">Calorias</span>
        </div>
        <div className="stat">
          <span className="stat__value">{receita.dificuldade}</span>
          <span className="stat__label">Dificuldade</span>
        </div>
      </div>

      <div className="detail__columns">
        <section className="detail__section">
          <h2 className="detail__section-title">🧺 Ingredientes</h2>
          <ul className="ingredients">
            {receita.ingredientes.map((ing, i) => (
              <li key={i} className="ingredients__item">
                {ing}
              </li>
            ))}
          </ul>
        </section>

        <section className="detail__section">
          <h2 className="detail__section-title">👩‍🍳 Modo de preparo</h2>
          <ol className="steps">
            {receita.modoPreparo.map((passo, i) => (
              <li key={i} className="steps__item">
                <span className="steps__number">{i + 1}</span>
                <span className="steps__text">{passo}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {receita.fonte && (
        <p className="detail__source">
          Fonte:{' '}
          <a href={receita.fonte} target="_blank" rel="noreferrer">
            receita original
          </a>
        </p>
      )}
    </article>
  )
}
