---
title: Aula 02 - Como este site foi criado
tags: [eleventy, tutorial, site]
layout: layout.njk
---

# Aula 02 — Como este site foi criado (passo-a-passo)

Este documento explica passo-a-passo como o site foi montado com Eleventy, quais arquivos e tags são usados, e descreve cada bloco de código presente no repositório — seu propósito e funcionamento.

---

## 1. Estrutura principal do projeto

---
title: Aula 02 (redirecionamento)
layout: layout.njk
---

<meta http-equiv="refresh" content="0; URL=/posts/documentacao-do-projeto/" />

Se o redirecionamento não funcionar, acesse: <a href="/posts/documentacao-do-projeto/">Documentação do Projeto</a>.
Isso garante que o arquivo `/search.json` seja gerado no momento do build com toda a coleção formatada.

## 7. Frontend — busca com Fuse.js (`src/index.md`)

O index inclui um pequeno script que:

- faz `fetch('/search.json')` para obter o índice;
- cria um `Fuse` com chaves `['title','searchContent','tags']`;
- escuta `input` do campo de busca, aplica debounce, e mostra os resultados (título + snippet);
- destaca termos encontrados (usa `<mark>`), limita a 5 resultados por página e exibe botão "Mostrar mais".

Trecho simplificado do script:

```js
const res = await fetch('/search.json');
const data = await res.json();
const fuse = new Fuse(data, { keys: ['title','searchContent','tags'], threshold: 0.35 });

input.addEventListener('input', debounce(() => {
  const matches = fuse.search(input.value.toLowerCase());
  renderMatches(matches);
}, 200));
```

Explicação dos parâmetros do Fuse:

- `keys`: campos do objeto a serem buscados.
- `threshold`: controle de sensibilidade (0 = exato, 1 = muito permissivo). Ajuste conforme necessidade.

## 8. Blocos de código e o que cada um faz

- `package.json` — contém scripts e dependências (ex.: `start`, `build`, `test-search`).

```json
{
  "scripts": {
    "start": "npx eleventy --serve",
    "build": "npx eleventy",
    "test-search": "node tests/validate-search.js"
  }
}
```

- `.eleventy.js` — já explicado (coleções e passthroughs).

- `src/search.json.11ty.js` — gera o JSON do índice de busca.

- `src/_includes/layout.njk` — layout do site e inclusão do Bootstrap.

- `src/index.md` — contém o campo de busca e o script cliente (Fuse.js + lógica de exibição).

- `src/posts/aula01.md` — exemplo de anotação; pode incluir blocos de código para comandos úteis:

```markdown
```bash
php artisan migrate
```

```

Esse bloco indica que o conteúdo é um shell script (linguagem `bash`) e é mostrado em `aula01`.

## 9. Testes

- `tests/validate-search.js` — script Node simples que valida que `_site/search.json` existe, é JSON, e que cada item tem `title`, `url` e `snippet`.

## 10. Como rodar localmente

1. Instale dependências (se houver):

```powershell
npm install
```

2. Rodar no modo dev com servidor:

```powershell
npm run start
```

3. Build de produção:

```powershell
npm run build
```

4. Rodar o teste de validação do índice:

```powershell
npm run test-search
```

---

Se quiser, eu já posso:

- adicionar a anotação gerada no index de tags automaticamente;
- criar um template de checklist para novas anotações;
- gerar uma versão PDF/HTML imprimível desta aula.

Quer que eu gere esse arquivo `aula02.md` agora no seu repositório? (Já foi criado.)
