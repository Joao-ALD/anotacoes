---
title: Início
layout: layout.njk
---

# Bem-vindo ao meu site de anotações
<!-- search UI and script omitted for brevity in this patch context -->

<div class="row">
  <div class="col-md-8 offset-md-2">
    <div class="mb-3">
      <input type="text" id="searchInput" class="form-control" placeholder="Buscar anotações...">
    </div>
    <ul id="searchResults" class="list-group"></ul>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/fuse.js/dist/fuse.min.js"></script>
<script>
  async function loadSearch() {
    const res = await fetch('/search.json');
    const data = await res.json();
    // Use a cleaned `searchContent` field for better matching (lowercased, markdown removed)
    const fuse = new Fuse(data, {
      keys: ['title', 'searchContent', 'tags'],
      threshold: 0.35
    });
    const input = document.getElementById('searchInput');
    const results = document.getElementById('searchResults');

    const PAGE_SIZE = 5;
    let currentPage = 1;

    function escapeRegExp(string) {
      return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function highlight(text, term) {
      if (!term) return text;
      const re = new RegExp(`(${escapeRegExp(term)})`, 'ig');
      return text.replace(re, '<mark>$1</mark>');
    }

    function renderMatches(matches, page = 1) {
      if (!matches.length) {
        results.innerHTML = '<li class="list-group-item">Nenhum resultado</li>';
        return;
      }

      const start = (page - 1) * PAGE_SIZE;
      const end = start + PAGE_SIZE;
      const pageItems = matches.slice(start, end);

      results.innerHTML = pageItems.map(m => {
        const term = document.getElementById('searchInput').value.trim();
        const snippetRaw = m.item.snippet || '';
        const snippet = highlight(snippetRaw, term);
        return `<li class="list-group-item"><a href="${m.item.url}" class="text-decoration-none fw-semibold">${m.item.title}</a><div class="small text-muted mt-1">${snippet}</div></li>`;
      }).join('');

      // Show/hide "Mostrar mais"
      const moreBtn = document.getElementById('showMoreBtn');
      if (matches.length > end) {
        moreBtn.style.display = 'block';
      } else {
        moreBtn.style.display = 'none';
      }
    }

    // Simple debounce helper
    function debounce(fn, wait) {
      let t = null;
      return function(...args) {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), wait);
      };
    }

    const doSearch = () => {
      currentPage = 1;
      const query = input.value.trim();
      if (!query) { results.innerHTML = ''; document.getElementById('showMoreBtn').style.display = 'none'; return; }
      const matches = fuse.search(query.toLowerCase());
      renderMatches(matches, currentPage);
      // attach show more handler
      document.getElementById('showMoreBtn').onclick = () => {
        currentPage++;
        renderMatches(matches, currentPage);
      };
    };

    input.addEventListener('input', debounce(doSearch, 200));
  }
  loadSearch();
</script>
<!-- Listagem de todas as anotações: usa a coleção 'posts' definida automaticamente pelo Eleventy.
     Se você prefere outra coleção (por exemplo `collections.all`), adapte abaixo. -->

## Todas as anotações

<ul>
{% for post in collections.posts | reverse %}
  <li>
    <a href="{{ post.url }}">{{ post.data.title or post.fileSlug }}</a>
    {% if post.date %}<small> — {{ post.date | date: "%Y-%m-%d" }}</small>{% endif %}
  </li>
{% endfor %}
</ul>
