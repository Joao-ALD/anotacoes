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

    eleventyConfig.addCollection("searchIndex", collection => {
        return collection.getFilteredByGlob("src/posts/*.md").map(post => ({
            title: post.data.title,
            tags: post.data.tags,
            content: post.template.frontMatter.content,
            url: post.url,
        }));
    });

    return {
        dir: {
            input: "src",
            output: "_site"
        }
    };
};
