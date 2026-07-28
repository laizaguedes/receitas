# 🍰 Sabor & Receitas

Site de receitas construído em **React + Vite** que lê os dados de um arquivo
**JSON** (com ingredientes, modo de preparo e imagens) e os exibe como um site
web bonito e responsivo.

A ideia central é simples: **os dados ficam separados da interface**. Toda
receita é apenas um objeto JSON — a aplicação se encarrega de transformar esses
dados em cards, páginas de detalhe e listagens automaticamente.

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

Para adicionar uma nova receita você tem duas opções:

1. **Pelo site:** clique em **➕ Adicionar receita**, preencha o formulário e
   depois use **⬇️ Baixar JSON** para exportar o arquivo atualizado.
2. **Direto no código:** inclua um novo objeto no array de
   [`src/data/receitas.json`](src/data/receitas.json) — a interface se atualiza
   sozinha.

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
│       └── download.js          # gera e baixa o arquivo JSON
└── README.md
```

---

## 🚀 Como rodar

```bash
npm install
npm run dev
```

Depois abra o endereço mostrado no terminal (normalmente
http://localhost:5173).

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

## 🤖 Próximos passos — Geração automática por IA

O próximo grande passo do projeto é a **geração automática de receitas feita por
Inteligência Artificial**. Em vez de preencher o JSON manualmente, a ideia é que
a própria IA monte a receita completa e no formato certo.

Funcionalidades planejadas:

- **Gerar receita a partir de um tema ou ingrediente** — o usuário digita algo
  como _"sobremesa de chocolate low carb"_ e a IA devolve o JSON completo
  (título, ingredientes, modo de preparo, calorias estimadas).
- **Importar de um link** — colar a URL de uma receita e a IA extrai e organiza
  os dados automaticamente no formato do projeto.
- **Geração de imagem** — criar uma imagem ilustrativa do prato quando não
  houver foto disponível.
- **Sugestões inteligentes** — variações da receita, substituições de
  ingredientes e ajustes de porções feitos pela IA.

> 💡 O JSON gerado pela IA seguirá exatamente o mesmo formato já usado hoje, o
> que torna a integração natural: a IA passa a ser apenas mais uma "fonte" de
> receitas, ao lado do formulário manual.
