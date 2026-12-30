const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
process.chdir(path.resolve(__dirname,'../../..'));
const args = process.argv.slice(2);
if (args.some(arg=>arg!=='--open')) throw Error('Use --open to launch the dashboard');
execFileSync(process.execPath,['.agents/skills/project-visual-tracker/update.cjs'],{stdio:'inherit'});
const read = name=>fs.readFileSync(name,'utf8');
const doc = name=>read('docs/'+name+'.md');
const rows = name=>doc(name).split(/\r?\n/).filter(line=>line.startsWith('| ')).map(line=>line.split('|').slice(1,-1).map(v=>v.trim()));
const state = JSON.parse(read('project-state.json'));
const output = path.join(__dirname,'index.html');
const template = read(path.join(__dirname,'dashboard.html'));
const marker = '<!-- '+createHash('sha256').update(template).update(JSON.stringify(state))
  .update(doc('architecture')).digest('hex')+' -->';
if (fs.existsSync(output) && fs.readFileSync(output,'utf8').startsWith(marker)) {
  console.log('Dashboard unchanged');
} else {
const data = {
  ...state,
  hashes:undefined,
  date:doc('progress').match(/Updated ([\d-]+)/)[1],
  milestones:rows('progress').filter(([id])=>state.phases[id]),
  roadmap:rows('roadmap').filter(([id])=>state.roadmap[id]),
  requirements:[...doc('requirements').matchAll(/\*\*(FR-\d+) ([^:*]+):\*\*/g)].map(([,id,name])=>[id,name]).sort(),
  architecture:rows('architecture').filter(([key])=>['Runtime','App shell','Navigation','State','Styling','Local data','Location','Maps','Routing/geocoding','Speech'].includes(key)),
  audit:rows('phase-2h-audit').filter(([id])=>id.startsWith('H') && state.issues[id])
};
const payload = JSON.stringify(data).replaceAll('<','\\u003c');
  const html = template.replace('/*DATA*/',()=>payload);
  fs.writeFileSync(output+'.tmp',marker+'\n'+html);
  fs.renameSync(output+'.tmp',output);
  console.log('Updated '+output);
}
if (args.includes('--open')) {
  if (process.platform==='win32') execFileSync('explorer.exe',[output],{stdio:'ignore',timeout:5000});
  else execFileSync(process.platform==='darwin'?'open':'xdg-open',[output]);
}
