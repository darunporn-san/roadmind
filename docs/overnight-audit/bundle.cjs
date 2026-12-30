const fs = require('fs')
const dir = __dirname + '/export/_expo/static/js/android/'
const file = fs.readdirSync(dir).find(f => f.endsWith('.js'))
const bytes = fs.readFileSync(dir + file)
const map = JSON.parse(fs.readFileSync(dir + file + '.map'))
function sources(m) {
  return m.sources || m.sections.flatMap(s => sources(s.map))
}
const names = sources(map)
console.log('JS bytes', bytes.length, 'gzip', require('zlib').gzipSync(bytes).length)
console.log('Source count', names.length)
console.log(names.filter(n => /core.location|tests.fixtures|gps-simulator|coreFixtures|expo-dev-client/.test(n)))
for (const marker of ['GPS Simulator','Capture order reversed','กำลังจำลอง','Invalid replay interval']) {
  console.log(marker, bytes.includes(marker))
}
console.log('Redirect vicinity', bytes.toString().match(/.{0,55}href:"\/history".{0,60}/g)?.slice(0,3))
