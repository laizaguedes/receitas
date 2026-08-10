export default function RecipeCard({ receita, onSelecionar, onExcluir }) {
  return (
    <article className="card" onClick={onSelecionar}>
      <div className="card__image-wrap">
        <img className="card__image" src={receita.imagem} alt={receita.titulo} />
        <span className="card__badge">{receita.categoria}</span>
        <button
          className="card__delete"
          type="button"
          title="Excluir receita"
          aria-label={`Excluir ${receita.titulo}`}
          onClick={(e) => {
            e.stopPropagation()
            onExcluir()
          }}
        >
          🗑️
        </button>
      </div>
      <div className="card__body">
        <h2 className="card__title">{receita.titulo}</h2>
        <p className="card__desc">{receita.descricao}</p>
        <ul className="card__meta">
          <li>⏱️ {receita.tempoPreparo}</li>
          <li>🍽️ {receita.porcoes} porções</li>
          <li>🔥 {receita.calorias} kcal</li>
        </ul>
        <button className="card__button" type="button">
          Ver receita
        </button>
      </div>
    </article>
  )
}
