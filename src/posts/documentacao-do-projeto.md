---
title: Documentação do Projeto
layout: layout.njk
tags: [eleventy, documentação]
---

# Documentação do projeto e arquitetura

Este documento descreve como o site foi montado, onde cada arquivo vive e como o mecanismo de busca funciona. Serve tanto como documentação para desenvolvedores quanto como referência para manutenção.

## Estrutura principal

- `src/` — pasta de entrada com conteúdo e templates.
- `src/posts/` — suas anotações em Markdown (cada arquivo vira uma página).
- `src/_includes/` — partials e layouts (por exemplo `layout.njk`).
- `.eleventy.js` — arquivo de configuração do Eleventy (coleções, passthroughs, index de busca).
- `_site/` — saída gerada pelo Eleventy (não editar diretamente).

## Layout

O layout principal está em `src/_includes/layout.njk`.
- Contém o HTML base, inclusão do Bootstrap, variáveis CSS (`--site-bg`, `--site-text`, `--site-primary`) e o painel de tema (offcanvas) que permite ajustar cores em RGBA e salvar presets localmente.
- O painel de tema agora inclui um preset padrão chamado **Marrom Pastel**. Presets do usuário são armazenados em `localStorage` sob a chave `themePresets`.

## Busca (search.json)

- O arquivo `/search.json` é gerado por `src/search.json.11ty.js` a partir da coleção `searchIndex` configurada em `.eleventy.js`.
- A coleção inclui campos: `title`, `tags`, `url`, `snippet` e `searchContent` (texto limpo e em lowercase, preservando texto em blocos de código para indexação).
- O cliente usa Fuse.js para busca fuzzy. O código cliente foi ajustado para usar `searchContent` como uma das chaves.

## Tags

- Existe uma página `Tags Map` que lista tags e posts correspondentes (`src/tags-map.njk`).
- Se aparecer `tag/undefined`, verifique front matter nos posts — posts sem `tags:` podem gerar este caminho.

## Como contribuir

- Adicione novas anotações em `src/posts/` com front matter YAML:

```yaml
---
title: Meu novo post
layout: layout.njk
tags: [tag1, tag2]
---
```

- Rode `npm run build` para compilar o site localmente e `npm run start` para rodar o servidor de desenvolvimento (com `npx eleventy --serve`).

## Notas de implementação

- O painel de tema implementa presets padrão mesclados com presets do usuário. Presets padrão não podem ser removidos via UI; o usuário pode sobrescrever salvando um preset com o mesmo nome.
- A ação de salvar presets persiste apenas em `localStorage` por design (não há backend para presets no projeto atual).

---

Se quiser, eu já posso:

- adicionar a anotação gerada no index de tags automaticamente;
- criar um template de checklist para novas anotações;
- gerar uma versão PDF/HTML imprimível desta documentação.
