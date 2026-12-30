const assert = require('node:assert/strict')
const ts = require('typescript')
const fs = require('fs')
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(
  fs.readFileSync(file, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}
).outputText, file)
const {replayProvider, mockProvider, importReplay} = require('../../src/core/location/simulator.ts')
const {connect, normalize} = require('../../src/core/location/sample.ts')
const point = captured_at => ({source:'mock', captured_at, latitude:0, longitude:0})
for (const bad of [null, {}, [], [1], {...point(1),latitude:91}, {...point(1),longitude:-181},
  {...point(1),latitude:NaN}, {...point(1),captured_at:Infinity}, {...point(1),source:'invalid'}]) {
  assert.throws(()=>normalize(bad))
}
assert.deepEqual(normalize({...point(1),speed:-1,heading:360,accuracy:0,altitude:Infinity}).invalid,
  ['speed','heading','accuracy','altitude'])
assert.throws(()=>importReplay(Array(3)))
assert.throws(()=>importReplay([point(2),point(1)]))
assert.deepEqual(importReplay([]),[])
const p = replayProvider([point(0),point(0),point(3600000)])
const times = []
const emit = x=>times.push(x.captured_at)
p.start(emit)
p.advance(3599999)
p.pause()
p.advance(10000)
assert.deepEqual(times,[0,0])
p.resume()
p.advance(1)
p.stop()
p.advance(10)
p.start(emit)
assert.deepEqual(times,[0,0,3600000,0,0])
console.log('Malformed, sparse, duplicate, reversed, gap, pause, stop and restart passed')
const jump = [point(0), {...point(1000),latitude:90,longitude:180,speed:10000}]
console.log('Extreme but in bounds accepted',importReplay(jump).length)
function run(mode) {
  global.gc()
  const start = process.memoryUsage().heapUsed
  const clock = performance.now()
  const count = 86401
  const data = Array.from({length:count},(_,i)=>point(i*1000))
  const provider = mode === 'mock' ? mockProvider(data) : replayProvider(data)
  const hash = require('crypto').createHash('sha256')
  let seen = 0
  connect(provider,{source:mode,accept(raw,normalized) {
    assert.equal(normalized.sample.captured_at,seen++*1000)
    hash.update(JSON.stringify(normalized))
  }})
  for (let i=0;i<1440;i++) provider.advance(60000)
  assert.equal(seen,count)
  provider.stop()
  global.gc()
  console.log(mode,seen,'ms',Math.round(performance.now()-clock),'live delta',process.memoryUsage().heapUsed-start)
  return hash.digest('hex')
}
for (const mode of ['mock','replay']) {
  const first = run(mode)
  assert.equal(first,run(mode))
  console.log('Repeat digest',first)
}
global.gc()
console.log('Final heap',process.memoryUsage().heapUsed,'peak RSS KiB',process.resourceUsage().maxRSS)
