const fs = require('fs');

module.exports = function (eleventyConfig) {
    eleventyConfig.addPassthroughCopy("src/uploads");
    eleventyConfig.addPassthroughCopy("src/admin");

    eleventyConfig.addCollection("tagList", collection => {
        const tags = new Set();
        collection.getAll().forEach(item => {
            (item.data.tags || []).forEach(tag => tags.add(tag));
        });
        return [...tags];
    });

    // Build a simple search index by reading the source file and stripping front matter.
    eleventyConfig.addCollection("searchIndex", collection => {
        function stripFrontMatter(content) {
            if (!content) return "";
            return content.replace(/^---[\s\S]*?---\s*/, '');
        }

        function stripMarkdownAndHtml(text) {
            if (!text) return '';
            let t = text;
            // Extract code fence contents (keep the code text)
            t = t.replace(/```[a-zA-Z0-9\-]*\n([\s\S]*?)```/g, function(_, code) { return ' ' + code + ' '; });
            // Remove inline code markers `code`
            t = t.replace(/`([^`]*)`/g, '$1');
            // Remove HTML tags but keep inner text
            t = t.replace(/<[^>]*>/g, ' ');
            // Remove Markdown images/links but keep alt text
            t = t.replace(/!\[([^\]]*)\]\([^\)]*\)/g, '$1');
            t = t.replace(/\[([^\]]*)\]\([^\)]*\)/g, '$1');
            // Remove headings and common punctuation markers
            t = t.replace(/[\*#>_~\-=]{1,}/g, ' ');
            // Collapse whitespace
            t = t.replace(/\s+/g, ' ').trim();
            return t;
        }

        function makeSnippet(text, maxLength = 160) {
            const clean = stripMarkdownAndHtml(text);
            if (!clean) return '';
            if (clean.length <= maxLength) return clean;
            // Try to preserve full sentences: split into sentences and accumulate
            const sentences = clean.match(/[^.!?]+[.!?]?/g) || [clean];
            let snippet = '';
            for (let s of sentences) {
                if ((snippet + ' ' + s).trim().length <= maxLength) {
                    snippet = (snippet + ' ' + s).trim();
                } else {
                    // If we have no snippet yet (first sentence longer than max), truncate gracefully at word boundary
                    if (!snippet) {
                        const truncated = s.slice(0, maxLength);
                        const lastSpace = truncated.lastIndexOf(' ');
                        return (lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated).trim() + '...';
                    }
                    break;
                }
            }
            return snippet + (snippet.length < clean.length ? '...' : '');
        }

        return collection.getFilteredByGlob("src/posts/*.md").map(post => {
            let raw = '';
            try {
                raw = fs.readFileSync(post.inputPath, 'utf8');
            } catch (e) {
                raw = '';
            }

            const content = stripFrontMatter(raw);
            const searchContent = stripMarkdownAndHtml(content).toLowerCase();
            return {
                title: post.data.title,
                tags: post.data.tags,
                content: content,
                searchContent: searchContent,
                snippet: makeSnippet(content, 200),
                url: post.url,
            };
        });
    });

    return {
        dir: {
            input: "src",
            output: "_site"
        }
    };
};
