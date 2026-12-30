const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const folder = path.join(process.argv[2] || path.join(__dirname, 'results/export'), '_expo/static/js/android');
const bundles = fs.readdirSync(folder).filter(name => name.endsWith('.js'));
assert.equal(bundles.length, 1, 'Use a fresh single-bundle Android export');
const file = path.join(folder, bundles[0]);
const map = JSON.parse(fs.readFileSync(file + '.map', 'utf8'));
const sources = (map.sources || map.sections.flatMap(section => section.map.sources))
  .map(file => file.replaceAll('\\', '/'));
const bundle = fs.readFileSync(file, 'utf8');
assert.ok(sources.some(file => file.endsWith('/app/gps-simulator.tsx')));
assert.deepEqual(sources.filter(file => /(^|\/)(core\/location|tests\/fixtures)\//.test(file)), []);
for (const label of ['GPS Simulator', 'โหมดพัฒนา', 'เริ่มจำลองการเดินทาง', 'Invalid replay interval', 'Capture order reversed']) {
  assert.ok(!bundle.includes(label), 'Debug label present: ' + label);
}
assert.match(bundle, /Redirect,\{href:["']\/history["']\}/);
console.log('Static checks passed for', bundles[0], sources.length, 'source entries');
