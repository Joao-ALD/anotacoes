// This file is an 11ty JS template that produces a static JSON file at /search.json
// The template exposes `data.collections.searchIndex` (built in `.eleventy.js`) and
// writes it out as pretty-printed JSON so the client can fetch it.
module.exports.data = {
  permalink: '/search.json'
};

module.exports.render = async function(data) {
  // `data.collections.searchIndex` is produced at build-time by the Eleventy config
  const list = (data && data.collections && data.collections.searchIndex) || [];
  // Return a stable JSON file that the client script will fetch at runtime
  return JSON.stringify(list, null, 2);
};
