// Eleventy config file
// This file registers passthrough copies and two collections used by the site:
// - tagList: a deduplicated list of tags found across content
// - searchIndex: a simple, static search index produced at build time

const fs = require('fs');

module.exports = function (eleventyConfig) {
    // Copy static assets to the output without processing
    eleventyConfig.addPassthroughCopy("src/uploads");
    eleventyConfig.addPassthroughCopy("src/admin");

    // Collection: tagList
    // Returns a deduplicated array of all tags used in the collection
    eleventyConfig.addCollection("tagList", collection => {
        const tags = new Set();
        collection.getAll().forEach(item => {
            (item.data.tags || []).forEach(tag => tags.add(tag));
        });
        return [...tags];
    });

    // Collection: searchIndex
    // Build a small search index by reading each source Markdown file, stripping
    // front matter, cleaning Markdown/HTML, preserving code fences, and producing
    // an object with: title, tags, content, searchContent (clean lowercase) and snippet.
    eleventyConfig.addCollection("searchIndex", collection => {
        // Remove YAML front matter from a raw file string
        function stripFrontMatter(content) {
            if (!content) return "";
            return content.replace(/^---[\s\S]*?---\s*/, '');
        }

        // Very small sanitizer: preserve code block text, strip markdown and html
        function stripMarkdownAndHtml(text) {
            if (!text) return '';

            const codeBlocks = new Map();
            let i = 0;
            let tempContent = text;

            // 1. Capture markdown code blocks (```...```)
            tempContent = tempContent.replace(/```[\s\S]*?```/g, (match) => {
                const placeholder = `CODEBLOCKPLACEHOLDER${i++}`;
                codeBlocks.set(placeholder, match);
                return placeholder;
            });

            // 2. Capture HTML <pre>...</pre> blocks
            tempContent = tempContent.replace(/<pre[\s\S]*?<\/pre>/g, (match) => {
                const placeholder = `CODEBLOCKPLACEHOLDER${i++}`;
                codeBlocks.set(placeholder, match);
                return placeholder;
            });

            // Now, perform the original stripping on the tempContent
            let strippedContent = tempContent;
            // Inline code: `code` -> code
            strippedContent = strippedContent.replace(/`([^`]*)`/g, '$1');
            // Remove HTML tags but keep inner text
            strippedContent = strippedContent.replace(/<[^>]*>/g, ' ');
            // Images and links: keep alt/text
            strippedContent = strippedContent.replace(/!\[([^\]]*)\]\([^\)]*\)/g, '$1');
            strippedContent = strippedContent.replace(/\[([^\]]*)\]\([^\)]*\)/g, '$1');
            // Remove common markdown markers and collapse whitespace
            strippedContent = strippedContent.replace(/[\*#>_~\-=]{1,}/g, ' ');
            strippedContent = strippedContent.replace(/\s+/g, ' ').trim();

            // 3. Restore the code blocks
            for (const [placeholder, codeBlock] of codeBlocks.entries()) {
                strippedContent = strippedContent.replace(placeholder, codeBlock);
            }

            return strippedContent;
        }

        // Make a short snippet that prefers whole sentences and truncates gracefully
        function makeSnippet(text, maxLength = 160) {
            const clean = stripMarkdownAndHtml(text);
            if (!clean) return '';
            if (clean.length <= maxLength) return clean;
            const sentences = clean.match(/[^.!?]+[.!?]?/g) || [clean];
            let snippet = '';
            for (let s of sentences) {
                if ((snippet + ' ' + s).trim().length <= maxLength) {
                    snippet = (snippet + ' ' + s).trim();
                } else {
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

    // Return directory configuration (input/output)
    return {
        dir: {
            input: "src",
            output: "_site"
        }
    };
};
