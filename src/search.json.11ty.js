module.exports.data = {
  permalink: '/search.json'
};

module.exports.render = async function(data) {
  const list = (data && data.collections && data.collections.searchIndex) || [];
  return JSON.stringify(list, null, 2);
};
