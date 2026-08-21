# 🍰 Sabor & Receitas

Site de receitas construído em **React + Vite**. Os dados vêm de uma **API**
(`receitas-api`), que por baixo fala com um **servidor MCP** que persiste as
receitas no **Trello** (ou em JSON local, quando o Trello não está configurado).

```
Este frontend ──HTTP──▶ receitas-api (Next.js) ──MCP/stdio──▶ receitas-mcp-server ──▶ Trello
```

A ideia central continua: **os dados ficam separados da interface**. Toda
receita é apenas um objeto JSON — agora servido pela API em vez de um arquivo
estático. Se a API estiver fora do ar, o site cai automaticamente no JSON local
([`src/data/receitas.json`](src/data/receitas.json)) e avisa na tela.

---

## ✨ Funcionalidades

- 📋 **Listagem em cards** com imagem, categoria, tempo de preparo, porções e calorias
- 🔎 **Busca** por nome ou categoria
- 📖 **Página de detalhe** com ingredientes e modo de preparo passo a passo numerado
- ➕ **Adicionar receita** por um formulário (com ingredientes e passos dinâmicos)
- ⬇️ **Exportar em JSON** — baixe uma receita individual ou todas as receitas de uma vez
- 📱 **Layout responsivo** (funciona em celular e desktop)

---

## 🗂️ Como funciona

Todas as receitas ficam em [`src/data/receitas.json`](src/data/receitas.json).
Cada receita segue este formato:

```json
{
  "id": "mousse-de-cafe",
  "titulo": "Mousse de Café com 15 Calorias",
  "descricao": "Uma sobremesa cremosa, gelada e super leve...",
  "categoria": "Sobremesa",
  "tempoPreparo": "5 min + geladeira",
  "porcoes": 2,
  "calorias": 15,
  "dificuldade": "Fácil",
  "imagem": "https://.../imagem.jpg",
  "fonte": "https://...",
  "ingredientes": [
    "100 g de gelo",
    "6 g de café solúvel",
    "100 ml de leite desnatado",
    "Adoçante a gosto"
  ],
  "modoPreparo": [
    "Coloque tudo no liquidificador.",
    "Bata até ficar cremoso.",
    "Leve à geladeira para firmar."
  ]
}
```

Para adicionar uma nova receita, clique em **➕ Adicionar receita** e preencha o
formulário: ao salvar, o site faz um `POST` na API, que grava a receita via MCP.
A receita persiste — ao recarregar a página, ela continua lá (vem do `GET` da
API). O acesso à API fica isolado em
[`src/utils/api.js`](src/utils/api.js) (`listarReceitas`, `adicionarReceita`,
`buscarReceita`, `removerReceita`).

---

## 🧱 Estrutura do projeto

```
receitas/
├── index.html
├── src/
│   ├── main.jsx                 # ponto de entrada React
│   ├── App.jsx                  # estado, busca, listagem e navegação
│   ├── styles.css               # estilos do site
│   ├── data/
│   │   └── receitas.json        # 🔹 fonte de dados das receitas
│   ├── components/
│   │   ├── RecipeCard.jsx       # card de cada receita
│   │   ├── RecipeDetail.jsx     # página de detalhe
│   │   └── RecipeForm.jsx       # formulário para adicionar receitas
│   └── utils/
│       ├── api.js               # 🔹 acesso a receitas-api (GET/POST/DELETE)
│       └── download.js          # gera e baixa o arquivo JSON
├── .env.example                 # VITE_API_URL
└── README.md
```

---

## 🚀 Como rodar

Este frontend depende da **API** e do **servidor MCP** (pastas irmãs). Suba os
três, nesta ordem:

```bash
# 1. Compilar o servidor MCP
cd ../receitas-mcp-server && npm install && npm run build

# 2. Subir a API (porta 3001) — ela inicia o MCP sozinha
cd ../receitas-api && npm install && npm run dev

# 3. Subir este frontend (porta 5173)
cd ../receitas && npm install && npm run dev
```

Depois abra o endereço mostrado no terminal (normalmente
http://localhost:5173).

> A URL da API pode ser configurada em `.env` com `VITE_API_URL`
> (veja `.env.example`). Sem isso, usa `http://localhost:3001`.

### Build de produção

```bash
npm run build
npm run preview
```

---

## 🥇 Primeira receita

A primeira receita cadastrada é a **Mousse de Café com 15 calorias**, extraída
do [TudoGostoso](https://www.tudogostoso.com.br/noticias/mousse-de-cafe-com-apenas-15-calorias-e-a-receita-que-voce-ta-procurando-para-fazer-nessa-quarta-feira-a14645.htm)
— com os ingredientes, o modo de preparo detalhado e o link para a fonte
original.

---

## 🤖 Geração automática por IA (Google Gemini) — ✅ implementado

A geração automática de receitas por IA está **implementada** usando a **Google
Gemini API**. Toda a chamada de IA acontece no **back-end** (`receitas-api`), então
a chave (`GEMINI_API_KEY`) **nunca vai para o navegador**. A IA devolve o JSON no
mesmo formato do projeto — ela é só mais uma "fonte" de receitas, ao lado do
formulário manual.

> 📄 **Guia visual (PDF):** um passo a passo ilustrado, em formato de "receita de
> cozinha", está em
> [`docs/integracao-ia-passo-a-passo.pdf`](docs/integracao-ia-passo-a-passo.pdf).

### O que dá pra fazer

- **Gerar por tema/ingrediente** — no formulário "➕ Adicionar receita", painel
  _"✨ Gerar com IA"_: digite algo como _"sobremesa de chocolate low carb"_ e a IA
  preenche título, ingredientes, modo de preparo, calorias estimadas, etc. Você
  **revisa e edita** antes de salvar.
- **Importar de um link** — cole a URL de uma receita no mesmo painel; o servidor
  baixa a página e a IA organiza os dados no formato do projeto (a URL vira a fonte).
- **Imagem por palavra-chave** — a IA sugere uma palavra-chave e o servidor monta a
  URL de uma **foto real** (LoremFlickr). Obs.: a Gemini API, neste fluxo, **não
  gera** imagens do zero — usa foto de banco escolhida pela palavra-chave.
- **Variações inteligentes** — na tela de detalhe, painel _"✨ Variações com IA"_:
  botões rápidos (low carb, sem lactose, dobrar porções, vegana) ou uma instrução
  livre. A variação abre o formulário pré-preenchido para você revisar e salvar.
- **Gerar cardápio** — botão _"🍽️ Gerar cardápio"_: um assistente pergunta seu
  perfil (idade, peso, altura, objetivo, restrições) e, **se a IA achar que precisa
  de mais dados, ela pergunta** (fluxo "perguntar-ou-responder"). O cardápio usa as
  **suas receitas do Trello** (referenciadas por id, com selo _📌 do seu Trello_) e
  complementa com **sugestões de fora**. É só uma sugestão, com aviso de que **não
  substitui um nutricionista**; o perfil **não é salvo** (usado só na hora).

### Como ligar (chave gratuita)

1. Crie uma chave grátis no **Google AI Studio**:
   https://aistudio.google.com/app/apikey
2. Cole no `.env` da **receitas-api**:

   ```bash
   GEMINI_API_KEY=sua_chave_aqui
   # opcional: GEMINI_MODEL=gemini-2.5-flash
   ```

3. Reinicie a `receitas-api`. Sem a chave, as rotas `/api/ia/*` respondem `503`
   com uma mensagem explicando o que fazer (o resto do site continua funcionando).

### Endpoints de IA (na `receitas-api`)

| Rota | Corpo | Retorno |
|---|---|---|
| `POST /api/ia/gerar` | `{ tema }` | `{ receita }` (não salva) |
| `POST /api/ia/importar` | `{ url }` | `{ receita }` (não salva) |
| `POST /api/ia/variar` | `{ receita, instrucao }` | `{ receita }` (não salva) |
| `POST /api/ia/cardapio` | `{ perfil, rodada }` | `{ tipo: "perguntas" \| "cardapio", ... }` |

As receitas geradas **não são salvas automaticamente** — o fluxo é: IA gera →
você revisa no formulário → salva via `POST /api/receitas` (que grava pelo MCP).
Lógica da IA em [`receitas-api/lib/gemini.ts`](../receitas-api/lib/gemini.ts);
acesso a partir do frontend em [`src/utils/api.js`](src/utils/api.js)
(`gerarReceitaIA`, `importarReceitaIA`, `variarReceitaIA`, `gerarCardapioIA`).

O `/api/ia/cardapio` é o único que **lê o Trello** (via MCP `listar_receitas`) para
compor o cardápio — bom exemplo de a IA usar seus dados reais como contexto.

---

## 🛠️ Passo a passo da implementação (como foi feito)

Um guia para reproduzir a integração com IA do zero. A regra de ouro é:
**a chave de IA só existe no servidor** (`receitas-api`) — o navegador nunca a vê.

```
Frontend (React) ──HTTP──▶ receitas-api (Next.js) ──▶ Google Gemini
   painel de IA            rotas /api/ia/*              (a chave mora aqui)
```

### 1. Criar a chave da IA (grátis)

Gere a chave no Google AI Studio: https://aistudio.google.com/app/apikey

### 2. Instalar o SDK do Gemini na API

Na pasta **`receitas-api`**:

```bash
npm install @google/genai
```

### 3. Guardar a chave no `.env` da API

No arquivo `.env` da **`receitas-api`** (que é ignorado pelo Git):

```bash
GEMINI_API_KEY=sua_chave_aqui
# opcional: GEMINI_MODEL=gemini-2.5-flash
```

> Documente a variável também no `.env.example` (sem o valor), para quem clonar
> o projeto saber que precisa dela.

### 4. Criar a camada de IA no servidor (`lib/gemini.ts`)

É onde toda chamada ao Gemini acontece. Pontos-chave:

- Ler `process.env.GEMINI_API_KEY` e criar o cliente: `new GoogleGenAI({ apiKey })`.
  Se a chave faltar, lançar um erro claro (as rotas transformam em `503`).
- Definir um **`responseSchema`** (formato JSON da receita) e chamar
  `ai.models.generateContent({ model, contents, config: { responseSchema, responseMimeType: "application/json", systemInstruction } })`.
  Isso **força** a IA a devolver o JSON no formato certo.
- Montar `id` (slug do título) e `imagem` **no servidor**, não confiando na IA
  para esses campos. A imagem vem de uma foto real por palavra-chave (LoremFlickr).
- Exportar 3 funções: `gerarPorTema(tema)`, `importarDeUrl(url)` (baixa a página e
  a IA organiza) e `variarReceita(receita, instrucao)`.

### 5. Criar as rotas HTTP (`app/api/ia/*`)

Uma rota por operação, cada uma valida a entrada e chama a função do `lib/gemini.ts`:

- `app/api/ia/gerar/route.ts` → `POST { tema }`
- `app/api/ia/importar/route.ts` → `POST { url }`
- `app/api/ia/variar/route.ts` → `POST { receita, instrucao }`

Todas devolvem `{ receita }` (ainda **não salva**) e usam `runtime = "nodejs"`.

### 6. Expor as chamadas no frontend (`src/utils/api.js`)

Adicionar funções que fazem `fetch` para as rotas acima — o front **nunca** fala
com o Gemini direto, só com a sua API:

```js
export async function gerarReceitaIA(tema) {
  const res = await fetch(`${BASE_URL}/api/ia/gerar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tema }),
  })
  const dados = await tratar(res)
  return dados.receita
}
// idem para importarReceitaIA(url) e variarReceitaIA(receita, instrucao)
```

### 7. Ligar na interface (React)

- No **formulário** ([`RecipeForm.jsx`](src/components/RecipeForm.jsx)): um painel
  "✨ Gerar com IA" com campo de tema e de link. Ao receber a receita, uma função
  `preencherComReceita()` popula os campos do formulário para **revisão**.
- No **detalhe** ([`RecipeDetail.jsx`](src/components/RecipeDetail.jsx)): um painel
  "✨ Variações com IA" (botões rápidos + instrução livre) que gera uma nova versão
  e abre o formulário pré-preenchido.
- **Nada é salvo sozinho:** o usuário confere e clica em salvar, que aí sim faz o
  `POST /api/receitas`.

### 8. Testar

```bash
# 1) API (porta 3001)
cd ../receitas-api && npm run dev
# 2) Frontend (porta 5173)
cd ../receitas && npm run dev
```

Abra o site → **➕ Adicionar receita** → digite um tema em "✨ Gerar com IA" →
**Gerar**. Sem a chave configurada, o painel mostra um aviso explicando que falta
a `GEMINI_API_KEY` (retorno `503` da API).

> 💡 **Por que a chave fica no servidor?** Se ela estivesse no código do frontend,
> qualquer pessoa veria a chave no navegador e poderia usá-la (gastando a sua
> cota). Mantendo a IA na `receitas-api`, o segredo nunca sai do servidor.
