import { useState, useEffect } from 'react'
import { gerarReceitaIA, importarReceitaIA } from '../utils/api.js'

const vazia = {
  titulo: '',
  descricao: '',
  categoria: '',
  tempoPreparo: '',
  porcoes: '',
  calorias: '',
  dificuldade: 'Fácil',
  imagem: '',
  fonte: '',
}

function slugify(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export default function RecipeForm({ onAdicionar, onFechar, receitaInicial }) {
  const [campos, setCampos] = useState(vazia)
  const [ingredientes, setIngredientes] = useState([''])
  const [modoPreparo, setModoPreparo] = useState([''])
  const [salvando, setSalvando] = useState(false)
  const [erroSalvar, setErroSalvar] = useState(null)

  // Estado do painel de IA (gerar por tema / importar de link).
  const [iaTema, setIaTema] = useState('')
  const [iaUrl, setIaUrl] = useState('')
  const [iaCarregando, setIaCarregando] = useState(null) // 'tema' | 'url' | null
  const [iaErro, setIaErro] = useState(null)
  const [iaAviso, setIaAviso] = useState(null)

  // Se abrir já com uma receita (ex.: variação vinda do detalhe), preenche o form.
  useEffect(() => {
    if (receitaInicial) {
      preencherComReceita(receitaInicial)
      setIaAviso('Variação gerada! Revise os campos abaixo e salve. ✨')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [receitaInicial])

  function atualizarCampo(e) {
    setCampos({ ...campos, [e.target.name]: e.target.value })
  }

  // Preenche o formulário com uma receita vinda da IA (para revisão antes de salvar).
  function preencherComReceita(r) {
    setCampos({
      titulo: r.titulo ?? '',
      descricao: r.descricao ?? '',
      categoria: r.categoria ?? '',
      tempoPreparo: r.tempoPreparo ?? '',
      porcoes: r.porcoes != null ? String(r.porcoes) : '',
      calorias: r.calorias != null ? String(r.calorias) : '',
      dificuldade: r.dificuldade || 'Fácil',
      imagem: r.imagem ?? '',
      fonte: r.fonte ?? '',
    })
    setIngredientes(r.ingredientes?.length ? r.ingredientes : [''])
    setModoPreparo(r.modoPreparo?.length ? r.modoPreparo : [''])
  }

  async function gerarPorTema() {
    if (iaTema.trim().length < 2) return
    setIaErro(null)
    setIaAviso(null)
    setIaCarregando('tema')
    try {
      const receita = await gerarReceitaIA(iaTema.trim())
      preencherComReceita(receita)
      setIaAviso('Receita gerada! Revise os campos abaixo e salve. ✨')
    } catch (err) {
      setIaErro(err.message || 'Falha ao gerar com IA.')
    } finally {
      setIaCarregando(null)
    }
  }

  async function importarDeLink() {
    if (!/^https?:\/\//i.test(iaUrl.trim())) {
      setIaErro('Cole um link http(s) válido.')
      return
    }
    setIaErro(null)
    setIaAviso(null)
    setIaCarregando('url')
    try {
      const receita = await importarReceitaIA(iaUrl.trim())
      preencherComReceita(receita)
      setIaAviso('Receita importada do link! Revise abaixo e salve. ✨')
    } catch (err) {
      setIaErro(err.message || 'Falha ao importar o link.')
    } finally {
      setIaCarregando(null)
    }
  }

  function atualizarLista(setter, lista, i, valor) {
    const nova = [...lista]
    nova[i] = valor
    setter(nova)
  }

  function removerItem(setter, lista, i) {
    if (lista.length === 1) return
    setter(lista.filter((_, idx) => idx !== i))
  }

  async function enviar(e) {
    e.preventDefault()
    setErroSalvar(null)

    const receita = {
      id: slugify(campos.titulo) || `receita-${Date.now()}`,
      titulo: campos.titulo.trim(),
      descricao: campos.descricao.trim(),
      categoria: campos.categoria.trim() || 'Outros',
      tempoPreparo: campos.tempoPreparo.trim(),
      porcoes: Number(campos.porcoes) || 0,
      calorias: Number(campos.calorias) || 0,
      dificuldade: campos.dificuldade,
      imagem:
        campos.imagem.trim() ||
        'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&w=1200&q=80',
      fonte: campos.fonte.trim(),
      ingredientes: ingredientes.map((i) => i.trim()).filter(Boolean),
      modoPreparo: modoPreparo.map((p) => p.trim()).filter(Boolean),
    }

    if (receita.ingredientes.length === 0 || receita.modoPreparo.length === 0) {
      setErroSalvar('Informe ao menos um ingrediente e um passo do preparo.')
      return
    }

    setSalvando(true)
    try {
      // onAdicionar grava na API; se falhar, lanca erro tratado aqui.
      await onAdicionar(receita)
    } catch (err) {
      setErroSalvar(err.message || 'Falha ao salvar na API.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="modal" onClick={onFechar}>
      <div className="modal__box" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">➕ Nova receita</h2>
          <button className="modal__close" type="button" onClick={onFechar}>
            ✕
          </button>
        </div>

        {/* Painel de geração por IA */}
        <div className="ia-panel">
          <div className="ia-panel__header">
            <span className="ia-panel__title">✨ Gerar com IA</span>
            <span className="ia-panel__hint">
              descreva um tema ou cole um link — a IA preenche o formulário
            </span>
          </div>

          <div className="ia-panel__row">
            <input
              className="form__input"
              value={iaTema}
              onChange={(e) => setIaTema(e.target.value)}
              placeholder='Ex.: "sobremesa de chocolate low carb"'
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  gerarPorTema()
                }
              }}
            />
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={gerarPorTema}
              disabled={iaCarregando !== null}
            >
              {iaCarregando === 'tema' ? 'Gerando…' : 'Gerar'}
            </button>
          </div>

          <div className="ia-panel__row">
            <input
              className="form__input"
              value={iaUrl}
              onChange={(e) => setIaUrl(e.target.value)}
              placeholder="Ou cole o link de uma receita (https://...)"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  importarDeLink()
                }
              }}
            />
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={importarDeLink}
              disabled={iaCarregando !== null}
            >
              {iaCarregando === 'url' ? 'Importando…' : 'Importar'}
            </button>
          </div>

          {iaAviso && <div className="ia-panel__msg ia-panel__msg--ok">{iaAviso}</div>}
          {iaErro && <div className="ia-panel__msg ia-panel__msg--erro">⚠️ {iaErro}</div>}
        </div>

        <form className="form" onSubmit={enviar}>
          <label className="form__field">
            <span className="form__label">Título *</span>
            <input
              className="form__input"
              name="titulo"
              value={campos.titulo}
              onChange={atualizarCampo}
              required
              placeholder="Ex: Bolo de cenoura"
            />
          </label>

          <label className="form__field">
            <span className="form__label">Descrição</span>
            <textarea
              className="form__input"
              name="descricao"
              value={campos.descricao}
              onChange={atualizarCampo}
              rows={2}
              placeholder="Uma breve descrição da receita"
            />
          </label>

          <div className="form__row">
            <label className="form__field">
              <span className="form__label">Categoria</span>
              <input
                className="form__input"
                name="categoria"
                value={campos.categoria}
                onChange={atualizarCampo}
                placeholder="Sobremesa, Doce, Salgado..."
              />
            </label>
            <label className="form__field">
              <span className="form__label">Dificuldade</span>
              <select
                className="form__input"
                name="dificuldade"
                value={campos.dificuldade}
                onChange={atualizarCampo}
              >
                <option>Fácil</option>
                <option>Média</option>
                <option>Difícil</option>
              </select>
            </label>
          </div>

          <div className="form__row">
            <label className="form__field">
              <span className="form__label">Tempo de preparo</span>
              <input
                className="form__input"
                name="tempoPreparo"
                value={campos.tempoPreparo}
                onChange={atualizarCampo}
                placeholder="Ex: 30 min"
              />
            </label>
            <label className="form__field">
              <span className="form__label">Porções</span>
              <input
                className="form__input"
                name="porcoes"
                type="number"
                min="0"
                value={campos.porcoes}
                onChange={atualizarCampo}
                placeholder="Ex: 4"
              />
            </label>
            <label className="form__field">
              <span className="form__label">Calorias (kcal)</span>
              <input
                className="form__input"
                name="calorias"
                type="number"
                min="0"
                value={campos.calorias}
                onChange={atualizarCampo}
                placeholder="Ex: 120"
              />
            </label>
          </div>

          <label className="form__field">
            <span className="form__label">URL da imagem</span>
            <input
              className="form__input"
              name="imagem"
              value={campos.imagem}
              onChange={atualizarCampo}
              placeholder="https://..."
            />
          </label>

          <label className="form__field">
            <span className="form__label">Fonte (link opcional)</span>
            <input
              className="form__input"
              name="fonte"
              value={campos.fonte}
              onChange={atualizarCampo}
              placeholder="https://..."
            />
          </label>

          {/* Ingredientes dinâmicos */}
          <div className="form__field">
            <span className="form__label">Ingredientes</span>
            {ingredientes.map((ing, i) => (
              <div className="form__list-row" key={i}>
                <input
                  className="form__input"
                  value={ing}
                  onChange={(e) =>
                    atualizarLista(setIngredientes, ingredientes, i, e.target.value)
                  }
                  placeholder={`Ingrediente ${i + 1}`}
                />
                <button
                  type="button"
                  className="form__remove"
                  onClick={() => removerItem(setIngredientes, ingredientes, i)}
                  aria-label="Remover"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              className="form__add-item"
              onClick={() => setIngredientes([...ingredientes, ''])}
            >
              + Adicionar ingrediente
            </button>
          </div>

          {/* Modo de preparo dinâmico */}
          <div className="form__field">
            <span className="form__label">Modo de preparo</span>
            {modoPreparo.map((passo, i) => (
              <div className="form__list-row" key={i}>
                <span className="form__step-num">{i + 1}</span>
                <textarea
                  className="form__input"
                  rows={2}
                  value={passo}
                  onChange={(e) =>
                    atualizarLista(setModoPreparo, modoPreparo, i, e.target.value)
                  }
                  placeholder={`Passo ${i + 1}`}
                />
                <button
                  type="button"
                  className="form__remove"
                  onClick={() => removerItem(setModoPreparo, modoPreparo, i)}
                  aria-label="Remover"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              className="form__add-item"
              onClick={() => setModoPreparo([...modoPreparo, ''])}
            >
              + Adicionar passo
            </button>
          </div>

          {erroSalvar && (
            <div className="alert alert--erro">⚠️ {erroSalvar}</div>
          )}

          <div className="form__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onFechar}
              disabled={salvando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={salvando}
            >
              {salvando ? 'Salvando…' : 'Salvar receita'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
