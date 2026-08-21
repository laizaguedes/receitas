import { useState, useEffect } from 'react'
import { buscarReceita, variarReceitaIA } from '../utils/api.js'

const SUGESTOES = ['versão low carb', 'sem lactose', 'dobrar as porções', 'versão vegana']

export default function RecipeDetail({
  id,
  receitaInicial,
  onVoltar,
  onExcluir,
  onCriarVariacao,
}) {
  // Comeca com o objeto vindo da lista (render instantaneo) e busca a versao
  // fresca por id na API (GET /api/receitas/:id).
  const [receita, setReceita] = useState(receitaInicial)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  // Painel de variações com IA.
  const [instrucao, setInstrucao] = useState('')
  const [variando, setVariando] = useState(false)
  const [erroVariar, setErroVariar] = useState(null)

  async function gerarVariacao(texto) {
    const instr = (texto ?? instrucao).trim()
    if (instr.length < 2) return
    setErroVariar(null)
    setVariando(true)
    try {
      const nova = await variarReceitaIA(receita, instr)
      onCriarVariacao?.(nova) // abre o formulário pré-preenchido para revisar e salvar
    } catch (e) {
      setErroVariar(e.message || 'Falha ao gerar variação.')
    } finally {
      setVariando(false)
    }
  }

  useEffect(() => {
    let ativo = true
    setCarregando(true)
    buscarReceita(id)
      .then((r) => {
        if (ativo) {
          setReceita(r)
          setErro(null)
        }
      })
      .catch((e) => {
        if (ativo) setErro(e.message)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [id])

  // Sem dado inicial e ainda carregando/erro: mostra estado simples.
  if (!receita) {
    return (
      <article className="detail">
        <button className="detail__back" type="button" onClick={onVoltar}>
          ← Voltar
        </button>
        <p className="empty">
          {carregando ? 'Carregando receita da API… ⏳' : `Erro: ${erro}`}
        </p>
      </article>
    )
  }

  return (
    <article className="detail">
      <div className="detail__toolbar">
        <button className="detail__back" type="button" onClick={onVoltar}>
          ← Voltar
        </button>
        <div className="detail__toolbar-right">
          {carregando && <span className="detail__syncing">atualizando…</span>}
          <button
            className="btn btn--danger btn--sm"
            type="button"
            onClick={() => onExcluir(receita.id)}
          >
            🗑️ Excluir
          </button>
        </div>
      </div>

      {erro && (
        <div className="alert alert--erro">
          ⚠️ Não foi possível atualizar pela API ({erro}). Exibindo dados da lista.
        </div>
      )}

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

      {/* Variações com IA */}
      <section className="ia-variar">
        <h2 className="detail__section-title">✨ Variações com IA</h2>
        <p className="ia-variar__hint">
          Gere uma nova versão desta receita. Você revisa antes de salvar.
        </p>

        <div className="ia-variar__chips">
          {SUGESTOES.map((s) => (
            <button
              key={s}
              type="button"
              className="ia-variar__chip"
              onClick={() => gerarVariacao(s)}
              disabled={variando}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="ia-variar__row">
          <input
            className="form__input"
            value={instrucao}
            onChange={(e) => setInstrucao(e.target.value)}
            placeholder="Ou descreva a variação (ex.: 'mais picante')"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                gerarVariacao()
              }
            }}
            disabled={variando}
          />
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => gerarVariacao()}
            disabled={variando}
          >
            {variando ? 'Gerando…' : 'Gerar variação'}
          </button>
        </div>

        {erroVariar && (
          <div className="alert alert--erro">⚠️ {erroVariar}</div>
        )}
      </section>
    </article>
  )
}
