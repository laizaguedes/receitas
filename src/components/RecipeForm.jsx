import { useState } from 'react'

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

export default function RecipeForm({ onAdicionar, onFechar }) {
  const [campos, setCampos] = useState(vazia)
  const [ingredientes, setIngredientes] = useState([''])
  const [modoPreparo, setModoPreparo] = useState([''])
  const [salvando, setSalvando] = useState(false)
  const [erroSalvar, setErroSalvar] = useState(null)

  function atualizarCampo(e) {
    setCampos({ ...campos, [e.target.name]: e.target.value })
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
