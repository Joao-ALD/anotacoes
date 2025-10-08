---
title: Aula 02 - Como este site foi criado
tags: [eleventy, tutorial, site]
layout: layout.njk
---

# Aula 02 — Como este site foi criado (passo-a-passo)

Este documento explica passo-a-passo como o site foi montado com Eleventy, quais arquivos e tags são usados, e descreve cada bloco de código presente no repositório — seu propósito e funcionamento.

---

## 1. Estrutura principal do projeto

- `src/` — pasta de entrada com conteúdo e templates.
- `src/posts/` — suas anotações em Markdown (cada arquivo vira uma página).
- `src/_includes/` — partials e layouts (por exemplo `layout.njk`).
- `.eleventy.js` — arquivo de configuração do Eleventy (coleções, passthroughs).
- `_site/` — saída gerada pelo Eleventy (não editar diretamente).

## 2. Front matter em cada anotação

Exemplo de front matter do `aula01.md`:

```yaml
---
title: Aula 01
layout: layout.njk
tags: [laravel, php, UC-9]
---
```

- `title`: título da página.
- `layout`: qual template/layout usar (aqui `layout.njk`).
- `tags`: lista de tags usadas para categorizar a anotação.

O Eleventy lê esse front matter para compor a página e para usar em coleções (por exemplo para gerar listas de tags).

## 3. Layout (`src/_includes/layout.njk`)

O layout é um template Nunjucks que contém o HTML comum (head, nav, footer) e um placeholder `{% raw %}{{ content | safe }}{% endraw %}` onde o conteúdo da página é inserido.

Trecho importante do layout:

{% raw %}
```njk
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{ title or "Anotações" }}</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body>
  <nav class="navbar ..."> ... </nav>

  <main class="container my-4">
    {{ content | safe }}
  </main>

  <footer>...</footer>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
```
{% endraw %}

- `{% raw %}{{ content | safe }}{% endraw %}`: lugar onde o conteúdo do Markdown é renderizado.
- O layout inclui o Bootstrap via CDN para visual.

## 4. Configuração do Eleventy (`.eleventy.js`)

Este arquivo registra passthrough copies (copiar uploads e admin), define coleções (`tagList`, `searchIndex`) e configura o diretório de input/output.

Trecho relevante (resumido):

```js
const fs = require('fs');

module.exports = function(eleventyConfig) {
  eleventyConfig.addPassthroughCopy('src/uploads');
  eleventyConfig.addPassthroughCopy('src/admin');

  eleventyConfig.addCollection('tagList', collection => { /* ... */ });

  eleventyConfig.addCollection('searchIndex', collection => {
    // lê arquivos em src/posts/*.md, remove front matter e gera objetos
    return collection.getFilteredByGlob('src/posts/*.md').map(post => ({
      title: post.data.title,
      tags: post.data.tags,
      content: content, // texto cru
      searchContent: searchContent, // versão limpa para busca
      snippet: snippet,
      url: post.url,
    }));
  });

  return { dir: { input: 'src', output: '_site' } };
};
```

- `addPassthroughCopy`: copia arquivos estáticos (uploads, admin) para `_site` sem processar.
- `addCollection('searchIndex')`: cria um índice usado pelo frontend (arquivo `/search.json`).

### Observações sobre `searchContent` e `snippet`

- `searchContent` é uma versão do conteúdo sem Markdown/HTML porém preservando textos úteis como o contido em blocos de código (ex.: `php artisan migrate`). Ela é usada pelo Fuse.js para buscas mais confiáveis.
- `snippet` é um trecho curto (até ~200 caracteres) extraído com preferência por frases inteiras.

## 5. Admin (Netlify CMS)

Arquivos: `src/admin/index.html` e `src/admin/config.yml`.

Exemplo do `config.yml`:

```yaml
backend:
  name: git-gateway
  branch: main

media_folder: "src/uploads"
public_folder: "/uploads"

collections:
  - name: "posts"
    label: "Anotações"
    folder: "src/posts"
    create: true
    slug: "{{slug}}"
    fields:
      - { label: "Título", name: "title", widget: "string" }
      - { label: "Tags", name: "tags", widget: "list" }
      - { label: "Conteúdo", name: "body", widget: "markdown" }
```

- Isso permite criar/editar posts via Netlify CMS e salvar conteúdos em `src/posts/`.

## 6. Arquivo `src/search.json.11ty.js` (gera `/search.json`)

É um template Eleventy em JS que exporta `data.permalink = '/search.json'` e `render()` que retorna `JSON.stringify(collections.searchIndex)`.

Exemplo:

```js
module.exports.data = { permalink: '/search.json' };
module.exports.render = function(data) {
  const list = (data.collections && data.collections.searchIndex) || [];
  return JSON.stringify(list, null, 2);
};
```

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
