import { useState } from 'react'
import receitasIniciais from './data/receitas.json'
import RecipeCard from './components/RecipeCard.jsx'
import RecipeDetail from './components/RecipeDetail.jsx'
import RecipeForm from './components/RecipeForm.jsx'
import { baixarJSON } from './utils/download.js'

export default function App() {
  const [receitas, setReceitas] = useState(receitasIniciais)
  const [selecionada, setSelecionada] = useState(null)
  const [busca, setBusca] = useState('')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [ultimaAdicionada, setUltimaAdicionada] = useState(null)

  const receitasFiltradas = receitas.filter((r) =>
    r.titulo.toLowerCase().includes(busca.toLowerCase()) ||
    r.categoria.toLowerCase().includes(busca.toLowerCase())
  )

  function adicionarReceita(nova) {
    setReceitas((atuais) => [nova, ...atuais])
    setUltimaAdicionada(nova)
    setMostrarForm(false)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header__content">
          <h1 className="header__logo">
            <span className="header__logo-icon">🍰</span> Sabor &amp; Receitas
          </h1>
          <p className="header__tagline">
            Receitas deliciosas a partir de dados JSON
          </p>
        </div>
      </header>

      <main className="container">
        {selecionada ? (
          <RecipeDetail
            receita={selecionada}
            onVoltar={() => setSelecionada(null)}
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
                  onClick={() => setMostrarForm(true)}
                >
                  ➕ Adicionar receita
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

            {ultimaAdicionada && (
              <div className="alert">
                <span>
                  Receita <strong>{ultimaAdicionada.titulo}</strong> adicionada! 🎉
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

            <div className="grid">
              {receitasFiltradas.map((receita) => (
                <RecipeCard
                  key={receita.id}
                  receita={receita}
                  onSelecionar={() => setSelecionada(receita)}
                />
              ))}
            </div>

            {receitasFiltradas.length === 0 && (
              <p className="empty">Nenhuma receita encontrada 😕</p>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <p>Feito com ❤️ e React · Dados servidos em JSON</p>
      </footer>

      {mostrarForm && (
        <RecipeForm
          onAdicionar={adicionarReceita}
          onFechar={() => setMostrarForm(false)}
        />
      )}
    </div>
  )
}
