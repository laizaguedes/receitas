import { useState } from 'react'
import { gerarCardapioIA } from '../utils/api.js'

const OBJETIVOS = [
  'Comer mais saudável',
  'Variar o cardápio',
  'Manter o peso',
  'Comida prática no dia a dia',
  'Ganhar massa',
]

const baseVazia = {
  idade: '',
  peso: '',
  altura: '',
  objetivo: OBJETIVOS[0],
  restricoes: '',
}

export default function MealPlanner({ onFechar, onVerReceita }) {
  const [etapa, setEtapa] = useState('form') // 'form' | 'perguntas' | 'resultado'
  const [base, setBase] = useState(baseVazia)
  const [perfil, setPerfil] = useState({}) // tudo que já foi respondido
  const [rodada, setRodada] = useState(1)
  const [perguntas, setPerguntas] = useState([])
  const [respostas, setRespostas] = useState({})
  const [cardapio, setCardapio] = useState(null)
  const [aviso, setAviso] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState(null)

  function tratarResposta(res) {
    setAviso(res.aviso || '')
    if (res.tipo === 'cardapio' && res.cardapio) {
      setCardapio(res.cardapio)
      setEtapa('resultado')
    } else if (res.tipo === 'perguntas' && res.perguntas?.length) {
      setPerguntas(res.perguntas)
      setRespostas({})
      setEtapa('perguntas')
    } else {
      // Fallback: sem perguntas e sem cardápio — trata como erro leve.
      setErro('A IA não retornou um resultado. Tente de novo.')
    }
  }

  async function enviarBase(e) {
    e.preventDefault()
    setErro(null)
    const inicial = {
      idade: Number(base.idade) || undefined,
      peso: Number(base.peso) || undefined,
      altura: Number(base.altura) || undefined,
      objetivo: base.objetivo,
      restricoes: base.restricoes.trim() || 'nenhuma',
    }
    setPerfil(inicial)
    setRodada(1)
    setCarregando(true)
    try {
      const res = await gerarCardapioIA(inicial, 1)
      tratarResposta(res)
    } catch (err) {
      setErro(err.message || 'Falha ao montar o cardápio.')
    } finally {
      setCarregando(false)
    }
  }

  async function enviarRespostas(e) {
    e.preventDefault()
    setErro(null)
    const novoPerfil = { ...perfil, ...respostas }
    const proxima = rodada + 1
    setPerfil(novoPerfil)
    setRodada(proxima)
    setCarregando(true)
    try {
      const res = await gerarCardapioIA(novoPerfil, proxima)
      tratarResposta(res)
    } catch (err) {
      setErro(err.message || 'Falha ao montar o cardápio.')
    } finally {
      setCarregando(false)
    }
  }

  function reiniciar() {
    setEtapa('form')
    setBase(baseVazia)
    setPerfil({})
    setRodada(1)
    setPerguntas([])
    setRespostas({})
    setCardapio(null)
    setErro(null)
  }

  return (
    <div className="modal" onClick={onFechar}>
      <div className="modal__box modal__box--wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">🍽️ Gerar cardápio com IA</h2>
          <button className="modal__close" type="button" onClick={onFechar}>
            ✕
          </button>
        </div>

        <div className="planner">
          <p className="planner__disclaimer">
            ⚠️ Sugestão gerada por IA para inspirar suas refeições. <strong>Não é
            aconselhamento nutricional</strong> e não substitui um nutricionista.
          </p>

          {/* ETAPA 1 — perfil base */}
          {etapa === 'form' && (
            <form className="form" onSubmit={enviarBase}>
              <p className="planner__intro">
                Conte um pouco sobre você. Se a IA precisar de mais detalhes, ela pergunta. 🙂
              </p>
              <div className="form__row">
                <label className="form__field">
                  <span className="form__label">Idade</span>
                  <input
                    className="form__input"
                    type="number"
                    min="1"
                    value={base.idade}
                    onChange={(e) => setBase({ ...base, idade: e.target.value })}
                    placeholder="Ex: 28"
                  />
                </label>
                <label className="form__field">
                  <span className="form__label">Peso (kg)</span>
                  <input
                    className="form__input"
                    type="number"
                    min="1"
                    value={base.peso}
                    onChange={(e) => setBase({ ...base, peso: e.target.value })}
                    placeholder="Ex: 65"
                  />
                </label>
                <label className="form__field">
                  <span className="form__label">Altura (cm)</span>
                  <input
                    className="form__input"
                    type="number"
                    min="1"
                    value={base.altura}
                    onChange={(e) => setBase({ ...base, altura: e.target.value })}
                    placeholder="Ex: 170"
                  />
                </label>
              </div>

              <label className="form__field">
                <span className="form__label">Objetivo</span>
                <select
                  className="form__input"
                  value={base.objetivo}
                  onChange={(e) => setBase({ ...base, objetivo: e.target.value })}
                >
                  {OBJETIVOS.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>

              <label className="form__field">
                <span className="form__label">Restrições / preferências</span>
                <input
                  className="form__input"
                  value={base.restricoes}
                  onChange={(e) => setBase({ ...base, restricoes: e.target.value })}
                  placeholder="Ex: vegetariana, sem lactose, não gosto de peixe..."
                />
              </label>

              {erro && <div className="alert alert--erro">⚠️ {erro}</div>}

              <div className="form__actions">
                <button type="button" className="btn btn--ghost" onClick={onFechar}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn--primary" disabled={carregando}>
                  {carregando ? 'Pensando…' : 'Montar cardápio'}
                </button>
              </div>
            </form>
          )}

          {/* ETAPA 2 — perguntas dinâmicas da IA */}
          {etapa === 'perguntas' && (
            <form className="form" onSubmit={enviarRespostas}>
              <p className="planner__intro">
                A IA precisa de mais alguns detalhes para caprichar no seu cardápio:
              </p>
              {perguntas.map((p) => (
                <label className="form__field" key={p.id}>
                  <span className="form__label">{p.label}</span>
                  {p.tipo === 'select' && p.opcoes?.length ? (
                    <select
                      className="form__input"
                      value={respostas[p.id] || ''}
                      onChange={(e) =>
                        setRespostas({ ...respostas, [p.id]: e.target.value })
                      }
                    >
                      <option value="" disabled>
                        Escolha…
                      </option>
                      {p.opcoes.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className="form__input"
                      type={p.tipo === 'number' ? 'number' : 'text'}
                      value={respostas[p.id] || ''}
                      onChange={(e) =>
                        setRespostas({ ...respostas, [p.id]: e.target.value })
                      }
                    />
                  )}
                </label>
              ))}

              {erro && <div className="alert alert--erro">⚠️ {erro}</div>}

              <div className="form__actions">
                <button type="button" className="btn btn--ghost" onClick={reiniciar}>
                  Recomeçar
                </button>
                <button type="submit" className="btn btn--primary" disabled={carregando}>
                  {carregando ? 'Pensando…' : 'Continuar'}
                </button>
              </div>
            </form>
          )}

          {/* ETAPA 3 — cardápio pronto */}
          {etapa === 'resultado' && cardapio && (
            <div className="cardapio">
              <h3 className="cardapio__titulo">{cardapio.titulo}</h3>
              {cardapio.resumo && <p className="cardapio__resumo">{cardapio.resumo}</p>}

              <div className="cardapio__dias">
                {cardapio.dias?.map((dia, i) => (
                  <div className="cardapio__dia" key={i}>
                    <h4 className="cardapio__dia-nome">{dia.dia}</h4>
                    <ul className="cardapio__refeicoes">
                      {dia.refeicoes?.map((r, j) => {
                        const doTrello = r.origem === 'trello' && r.receitaId
                        return (
                          <li className="refeicao" key={j}>
                            <span className="refeicao__tipo">{r.refeicao}</span>
                            <div className="refeicao__corpo">
                              <span className="refeicao__nome">
                                {doTrello && onVerReceita ? (
                                  <button
                                    type="button"
                                    className="refeicao__link"
                                    onClick={() => onVerReceita(r.receitaId)}
                                  >
                                    {r.nome}
                                  </button>
                                ) : (
                                  r.nome
                                )}
                                <span
                                  className={`refeicao__badge ${
                                    doTrello ? 'is-trello' : 'is-sugestao'
                                  }`}
                                >
                                  {doTrello ? '📌 do seu Trello' : '✨ sugestão'}
                                </span>
                              </span>
                              {r.descricao && (
                                <span className="refeicao__desc">{r.descricao}</span>
                              )}
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </div>

              {aviso && <p className="planner__aviso">💡 {aviso}</p>}

              <div className="form__actions">
                <button type="button" className="btn btn--ghost" onClick={reiniciar}>
                  Gerar outro
                </button>
                <button type="button" className="btn btn--primary" onClick={onFechar}>
                  Fechar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
