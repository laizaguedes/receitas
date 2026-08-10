// Camada de acesso a receitas-api (que por baixo fala com o servidor MCP -> Trello).
// A URL base pode ser sobrescrita com a variavel de ambiente VITE_API_URL.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

async function tratar(res) {
  const dados = await res.json().catch(() => null)
  if (!res.ok) {
    const msg = dados?.error || `Erro ${res.status} ${res.statusText}`
    throw new Error(msg)
  }
  return dados
}

/** GET /api/receitas — lista todas as receitas (com filtros opcionais). */
export async function listarReceitas({ categoria, dificuldade, ingrediente, busca } = {}) {
  const params = new URLSearchParams()
  if (categoria) params.set('categoria', categoria)
  if (dificuldade) params.set('dificuldade', dificuldade)
  if (ingrediente) params.set('ingrediente', ingrediente)
  if (busca) params.set('busca', busca)
  const qs = params.toString()
  const res = await fetch(`${BASE_URL}/api/receitas${qs ? `?${qs}` : ''}`)
  const dados = await tratar(res)
  return dados.receitas ?? []
}

/** GET /api/receitas/:id — busca uma receita pelo id. */
export async function buscarReceita(id) {
  const res = await fetch(`${BASE_URL}/api/receitas/${encodeURIComponent(id)}`)
  return tratar(res)
}

/** POST /api/receitas — grava uma nova receita. Retorna a receita criada. */
export async function adicionarReceita(receita) {
  const res = await fetch(`${BASE_URL}/api/receitas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(receita),
  })
  return tratar(res)
}

/** DELETE /api/receitas/:id — remove uma receita. */
export async function removerReceita(id) {
  const res = await fetch(`${BASE_URL}/api/receitas/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
  return tratar(res)
}
