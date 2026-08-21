import { useState, useEffect } from 'react'
import receitasFallback from './data/receitas.json'
import RecipeCard from './components/RecipeCard.jsx'
import RecipeDetail from './components/RecipeDetail.jsx'
import RecipeForm from './components/RecipeForm.jsx'
import MealPlanner from './components/MealPlanner.jsx'
import { baixarJSON } from './utils/download.js'
import {
  listarReceitas,
  adicionarReceita as apiAdicionar,
  removerReceita as apiRemover,
} from './utils/api.js'

export default function App() {
  const [receitas, setReceitas] = useState([])
  const [selecionada, setSelecionada] = useState(null)
  const [busca, setBusca] = useState('')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [formInicial, setFormInicial] = useState(null)
  const [mostrarCardapio, setMostrarCardapio] = useState(false)
  const [ultimaAdicionada, setUltimaAdicionada] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  // Busca as receitas da API ao montar o componente.
  useEffect(() => {
    let ativo = true
    listarReceitas()
      .then((lista) => {
        if (ativo) setReceitas(lista)
      })
      .catch((e) => {
        if (!ativo) return
        // Se a API estiver fora do ar, mostra o aviso e cai no JSON local.
        setErro(
          `Nao foi possivel conectar na API (${e.message}). Exibindo dados locais.`
        )
        setReceitas(receitasFallback)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [])

  const receitasFiltradas = receitas.filter((r) =>
    r.titulo.toLowerCase().includes(busca.toLowerCase()) ||
    r.categoria.toLowerCase().includes(busca.toLowerCase())
  )

  // Grava a nova receita na API. Lanca erro para o formulario tratar.
  async function adicionarReceita(nova) {
    const salva = await apiAdicionar(nova)
    setReceitas((atuais) => [salva, ...atuais])
    setUltimaAdicionada(salva)
    setMostrarForm(false)
    setFormInicial(null)
  }

  // Abre o formulario (vazio ou pre-preenchido com uma receita, ex.: variacao da IA).
  function abrirFormulario(inicial = null) {
    setFormInicial(inicial)
    setMostrarForm(true)
  }

  function fecharFormulario() {
    setMostrarForm(false)
    setFormInicial(null)
  }

  // Exclui a receita na API (DELETE) e remove da tela.
  async function excluirReceita(id) {
    if (!window.confirm('Tem certeza que deseja excluir esta receita?')) return
    try {
      await apiRemover(id)
      setReceitas((atuais) => atuais.filter((r) => r.id !== id))
      if (selecionada?.id === id) setSelecionada(null)
      if (ultimaAdicionada?.id === id) setUltimaAdicionada(null)
    } catch (e) {
      setErro(`Falha ao excluir: ${e.message}`)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header__content">
          <h1 className="header__logo">
            <span className="header__logo-icon">🍰</span> Sabor &amp; Receitas
          </h1>
          <p className="header__tagline">
            Receitas servidas pela API (MCP → Trello)
          </p>
        </div>
      </header>

      <main className="container">
        {selecionada ? (
          <RecipeDetail
            id={selecionada.id}
            receitaInicial={selecionada}
            onVoltar={() => setSelecionada(null)}
            onExcluir={excluirReceita}
            onCriarVariacao={(nova) => abrirFormulario(nova)}
          />
        ) : (
          <>
            <div className="toolbar">
              <input
                className="search"
                type="text"
                placeholder="Buscar por nome ou categoria..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
              <span className="toolbar__count">
                {receitasFiltradas.length}{' '}
                {receitasFiltradas.length === 1 ? 'receita' : 'receitas'}
              </span>
              <div className="toolbar__actions">
                <button
                  className="btn btn--primary"
                  type="button"
                  onClick={() => abrirFormulario(null)}
                >
                  ➕ Adicionar receita
                </button>
                <button
                  className="btn btn--ghost"
                  type="button"
                  onClick={() => setMostrarCardapio(true)}
                >
                  🍽️ Gerar cardápio
                </button>
                <button
                  className="btn btn--ghost"
                  type="button"
                  title="Baixar todas as receitas em JSON"
                  onClick={() => baixarJSON(receitas, 'receitas.json')}
                >
                  ⬇️ Baixar JSON
                </button>
              </div>
            </div>

            {erro && <div className="alert alert--erro">⚠️ {erro}</div>}

            {ultimaAdicionada && (
              <div className="alert">
                <span>
                  Receita <strong>{ultimaAdicionada.titulo}</strong> salva na API! 🎉
                </span>
                <div className="alert__actions">
                  <button
                    className="btn btn--sm"
                    type="button"
                    onClick={() =>
                      baixarJSON(
                        ultimaAdicionada,
                        `${ultimaAdicionada.id}.json`
                      )
                    }
                  >
                    ⬇️ Baixar só esta receita
                  </button>
                  <button
                    className="alert__dismiss"
                    type="button"
                    onClick={() => setUltimaAdicionada(null)}
                    aria-label="Fechar aviso"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {carregando ? (
              <p className="empty">Carregando receitas da API… ⏳</p>
            ) : (
              <>
                <div className="grid">
                  {receitasFiltradas.map((receita) => (
                    <RecipeCard
                      key={receita.id}
                      receita={receita}
                      onSelecionar={() => setSelecionada(receita)}
                      onExcluir={() => excluirReceita(receita.id)}
                    />
                  ))}
                </div>

                {receitasFiltradas.length === 0 && (
                  <p className="empty">Nenhuma receita encontrada 😕</p>
                )}
              </>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <p>Feito com ❤️ e React · Dados servidos pela API (MCP → Trello)</p>
      </footer>

      {mostrarForm && (
        <RecipeForm
          onAdicionar={adicionarReceita}
          onFechar={fecharFormulario}
          receitaInicial={formInicial}
        />
      )}

      {mostrarCardapio && (
        <MealPlanner
          onFechar={() => setMostrarCardapio(false)}
          onVerReceita={(id) => {
            const r = receitas.find((x) => x.id === id)
            if (r) {
              setSelecionada(r)
              setMostrarCardapio(false)
            }
          }}
        />
      )}
    </div>
  )
}
