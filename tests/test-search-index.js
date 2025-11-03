const assert = require('assert');
const eleventyConfig = require('../.eleventy.js');

function run() {
    // Mock Eleventy collection
    const collection = {
        getFilteredByGlob: () => [{
            inputPath: './src/posts/test-post.md',
            data: {
                title: 'Test Post',
                tags: ['test'],
            },
            url: '/test-post/',
        }],
    };

    // Mock fs.readFileSync to provide content for the test post
    const fs = require('fs');
    fs.readFileSync = () => '```c++\n#include <iostream>\nint main() { std::cout << "Hello, World!"; }\n```';

    let searchIndex;
    // Mock the addCollection function to capture the searchIndex
    const eleventyConfigInstance = {
        addCollection: (name, fn) => {
            if (name === 'searchIndex') {
                searchIndex = fn(collection);
            }
        },
        addPassthroughCopy: () => {},
    };

    eleventyConfig(eleventyConfigInstance);

    const searchContent = searchIndex[0].searchContent;
    assert(searchContent.includes('iostream'), `searchContent should contain "iostream" but was: "${searchContent}"`);

    console.log('OK: tests/test-search-index.js passed.');
}

if (require.main === module) run();
