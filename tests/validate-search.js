const fs = require('fs');
const assert = require('assert');

function run() {
  const path = './_site/search.json';
  if (!fs.existsSync(path)) {
    console.error('ERROR: _site/search.json not found. Run npm run build first.');
    process.exit(2);
  }

  const raw = fs.readFileSync(path, 'utf8');
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.error('ERROR: search.json is not valid JSON');
    process.exit(2);
  }

  assert(Array.isArray(data), 'search.json should be an array');
  data.forEach((item, i) => {
    assert(item.title, `item[${i}].title missing`);
    assert(item.url, `item[${i}].url missing`);
    assert('snippet' in item, `item[${i}].snippet missing`);
  });

  console.log('OK: _site/search.json validated.');
}

if (require.main === module) run();
