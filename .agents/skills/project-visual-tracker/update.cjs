const fs = require('node:fs');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const path = require('node:path');
process.chdir(path.resolve(__dirname, '../../..'));

const mode = process.argv[2];
assert(process.argv.length <= 3 && [undefined, '--check', '--full'].includes(mode));
const file = 'project-state.json';
const read = name => fs.readFileSync(name, 'utf8');
const hash = name => crypto.createHash('sha256').update(fs.readFileSync(name)).digest('hex');
const git = (...args) => execFileSync('git', args, {encoding:'utf8'}).trim();
const old = mode !== '--full' && fs.existsSync(file) ? JSON.parse(read(file)) : {};
const docs = ['progress','handoff','roadmap','design/screen-registry','phase-2h-audit','testing','requirements']
  .map(name => 'docs/' + name + '.md');
const [progress,handoff,roadmap,registry,audit,testing,requirements] = docs;
const routes = 'index drive routes history profile road-knowledge road-detail frequent-routes expenses active-trip trip-summary trip-detail trip-replay monthly-report gps-simulator location-search route-comparison route-preview saved-routes driving-profile vehicle-settings automation voice-settings appearance privacy-backup'.split(' ');
const selectors = 'difficulty learning points junction destination parking rehearsal departure cost progress'.split(' ');
const extras = {'Hub':null,'Point detail':'point','Lesson detail':'lesson','Parking entrance':'entrance'};
const app = routes.map((name,i) => 'src/app/' + (i<5 ? '(tabs)/' : '') + name + '.tsx');
const prep = 'src/app/preparation.tsx';
const evidenceIndex = 'docs/screenshots/phase-2h-3/index.md';
const sources = [...docs,'docs/phase-2-final-resolution.md','src/shared/planning/state.tsx','src/shared/planning/Screens.tsx','src/shared/preparation/Parts.tsx','src/shared/preparation/Planning.tsx',evidenceIndex,...app,prep,'src/app/_layout.tsx','src/app/(tabs)/_layout.tsx',
  path.relative(process.cwd(),__filename).replaceAll('\\','/')];
const revision = git('rev-parse','HEAD');
const diff = git('-c','core.safecrlf=false','diff','--name-only','--no-renames',old.lastVerifiedRevision || revision,'--',...sources).split('\n');
const hashes = Object.fromEntries(sources.map(name => [name,hash(name)]));
const changed = sources.filter(name => hashes[name] !== old.hashes?.[name]);
const refresh = !old.schemaVersion || changed.includes(sources.at(-1));
if (!refresh && !changed.length && revision===old.lastVerifiedRevision && !mode) {
  console.log('Unchanged · 0 changed sources');
  process.exit(0);
}
const dirty = (...files) => refresh || files.some(name => changed.includes(name));
const rows = name => read(name).split(/\r?\n/).filter(line=>line.startsWith('| '))
  .map(line=>line.split('|').slice(1,-1).map(cell=>cell.trim()));
const map = (items,fn) => Object.fromEntries(items.map(fn));
const state = {...old, project:'RoadMind',schemaVersion:1,lastVerifiedRevision:revision,hashes};
const gate = name => read(name).match(/\*\*Phase ([\w-]+) · (\w+)\*\*/).slice(1);
if (dirty(progress,handoff)) {
  const [id,status] = gate(progress);
  assert.deepEqual(gate(handoff),[id,status],'Gate disagreement');
  state.currentPhase = id;
  state.gate = status;
  state.phases = map(rows(progress).filter(([key])=>/^(0–2A|2[A-Z])/.test(key)),([key,scope,evidence])=>{
    const approval = /User approved|Explicit visual approval/i.test(evidence) ? 'approved'
      : evidence.includes('DEFERRED_BY_USER') ? 'DEFERRED_BY_USER'
      : /pending/i.test(evidence) || key.startsWith('2G') ? 'pending' : null;
    const visual = evidence.match(/\]\((screenshots\/[^)]+)\)/)?.[1];
    return [key,{status:key===id ? status : approval || 'implemented',implementation:'implemented',
      approval,visual:visual ? 'docs/'+visual : null,source:progress}];
  });
  const current = read(handoff).split('\n## ')[0];
  const phase = state.phases[id];
  phase.functional = current.includes('Functional —') ? testing : null;
  phase.visualReview = current.includes('Visual —') ? handoff : null;
  phase.nextTask = current.match(/Approval — ([^.]+)/)?.[1];
  state.pendingApprovals = Object.keys(state.phases).filter(key=>state.phases[key].approval==='pending');
  state.nextTasks = [phase.nextTask,...state.pendingApprovals.filter(key=>key!==id).map(key=>'Review '+key)];
  assert(phase.nextTask && state.phases['2F']);
}
if (dirty(roadmap)) {
  state.roadmap = map(rows(roadmap).filter(([id])=>/^\d+$/.test(id)),([id,scope,dependency])=>
    [id,{dependency,status:Number(id)>2?'planned':id==='2'?'open':'recorded',source:roadmap}]);
}
if (dirty(audit)) {
  state.issues = map(rows(audit).filter(([id])=>/^H\d+$/.test(id)),([id,priority,status,detail])=>
    [id,{priority,status,summary:detail.split('. ')[0],source:audit}]);
}
const idFor = index => 'RM-'+String(index+1).padStart(2,'0');
if (dirty(registry)) {
  const table = rows(registry);
  const records = table.filter(([id])=>/^FR-\d+$/.test(id));
  const simulator = table.find(([id])=>id==='RM-15');
  records.push([null,simulator[1],'RM-15',simulator[2],'5','Development only','DESIGN_APPROVED','3','simulation engine','MOCK_IMPLEMENTED','']);
  state.screens = map(records,([feature,name,id,image,panel,entry,design,dependency,data,implementation,evidence])=>{
    const index = Number(id.slice(3))-1;
    const phase = implementation.match(/2G-\d/)?.[0] || '2'+'BCDEF'[Math.floor(index/5)];
    const source = app[index] || prep;
    const selector = selectors[index-25] || extras[id] || null;
    const reference = 'docs/design/'+image.match(/\(([^)]+)\)/)[1];
    const comparison = evidence.match(/\(\.\.\/(screenshots\/[^)]+)\)/)?.[1];
    const capture = {'Hub':'Hub','Point detail':'RM-28-detail','Lesson detail':'RM-27-detail',
      'Parking entrance':'entrance','RM-30':'destination','RM-31':'parking','RM-32':'rehearsal','RM-15':'simulator'}[id] || id;
    return [id,{name,feature,phase,dependency,design,reference,panel,entry,source,selector,
      route:'/'+(source===prep?'preparation':routes[index]==='index'?'':routes[index]),
      implementation:implementation.includes('MOCK')?'mock':'implemented',
      registryApproval:evidence.includes('User approved')?'approved':null,
      comparison:comparison?'docs/'+comparison:null,capture}];
  });
}
if (dirty(progress,handoff,registry,audit,evidenceIndex)) {
  const captures = rows(evidenceIndex);
  const evidencePath = cell => path.posix.join(path.posix.dirname(evidenceIndex),cell.match(/\(([^)]+)\)/)[1]);
  state.links = [];
  state.features = {};
  state.conflicts = [];
  for (const [id,screen] of Object.entries(state.screens)) {
    const phase = state.phases[screen.phase];
    screen.approval = phase.approval;
    screen.comparison ||= phase.visual+screen.capture+'.png';
    screen.verification = id === 'Lesson detail' ? 'provisional' : 'verified';
    screen.evidence = testing;
    const capture = captures.find(([label])=>label.startsWith(id+' '));
    assert(capture,id);
    screen.screenshot = evidencePath(capture[2]);
    screen.comparison = evidencePath(capture[3]);
    if (screen.registryApproval && screen.approval!=='approved' && !state.conflicts.includes(screen.phase))
      state.conflicts.push(screen.phase);
    if (screen.feature) {
      const feature = state.features[screen.feature] ??= {screens:[],status:'partial',source:requirements};
      feature.screens.push(id);
    }
    const entries = screen.entry.split('/').map(item=>item.trim());
    if (id==='RM-15') entries.push('RM-04');
    if (id==='RM-11') entries.push('RM-12','RM-02');
    if (id==='RM-29') entries.push('Hub');
    if (id==='Lesson detail') entries.push('Hub');
    for (const from of entries) {
      if (from==='root' || from==='Development only') continue;
      const blocked = from==='RM-17' && id==='Hub' && state.issues.H05?.status==='DEFERRED';
      state.links.push({from,to:id,trigger:id==='RM-15'?'development only':screen.selector || screen.route,status:blocked?'blocked':'documented'});
    }
  }
  state.links.push({from:'RM-35',to:'RM-17',trigger:'Scoped edit',status:'documented'});
  state.links.push({from:'RM-08',to:'RM-18',trigger:'/route-preview?routeId',status:state.issues.H05?.status==='RESOLVED'?'documented':'blocked'});
  if (state.screens['Lesson detail'].design==='DESIGN_PENDING')
    state.issues.design = {status:'blocked',summary:'Dedicated lesson detail reference pending',source:registry};
  else delete state.issues.design;
  state.flows = {
    planning:['RM-03','RM-16','RM-17','RM-18','Hub'],
    history:['RM-04','RM-12','RM-13'],
    learning:['RM-11','RM-35']
  };
}
const screens = state.screens;
const artifacts = new Set();
for (const [id,screen] of Object.entries(screens)) {
  assert(screen.name && state.phases[screen.phase] && state.roadmap[screen.dependency],id);
  assert(['mock','implemented'].includes(screen.implementation));
  assert.equal(screen.approval,state.phases[screen.phase].approval);
  for (const name of [screen.source,screen.reference,screen.comparison]) artifacts.add(name);
  const plain = screen.comparison.replace('/comparison/','/');
  const raw = plain.replace('.png','-light.png');
  const light = plain.replace(/([^/]+\.png)$/, 'light-$1');
  const planning = plain.replace(/RM-(\d+)\.png$/, id==='RM-18'?'light-$1.png':'after/light-$1.png');
  const prepName = {'RM-26':'difficulty','RM-27':'learning','RM-28':'points','RM-29':'junction',
    'Point detail':'point','Lesson detail':'lesson'}[id];
  const preparation = prepName && plain.replace(/[^/]+$/,prepName+'.png');
  if (!screen.screenshot) screen.screenshot = [raw,plain,light,planning,preparation].find(name=>name && fs.existsSync(name)) || null;
  if (screen.screenshot) artifacts.add(screen.screenshot);
  if (screen.selector && dirty(prep,registry)) assert(read(prep).includes("'"+screen.selector+"'"),screen.selector);
}
for (const phase of Object.values(state.phases)) if (phase.visual) artifacts.add(phase.visual);
for (const name of artifacts) assert(fs.existsSync(name),name);
for (const link of state.links) assert(screens[link.from] && screens[link.to],JSON.stringify(link));
for (const flow of Object.values(state.flows)) {
  for (let i=1;i<flow.length;i++) assert(state.links.some(link=>link.from===flow[i-1] && link.to===flow[i] && link.status!=='blocked'),flow.join(' → '));
}
assert.equal(state.schemaVersion,1);
assert.equal(state.project,'RoadMind');
assert.deepEqual(state.pendingApprovals,Object.keys(state.phases).filter(key=>state.phases[key].approval==='pending'));
for (const [key,feature] of Object.entries(state.features)) {
  assert(feature.screens.length && feature.screens.every(id=>screens[id]?.feature===key));
}
for (const [id,screen] of Object.entries(screens)) {
  if (screen.feature) assert(state.features[screen.feature].screens.includes(id));
}
assert.equal(state.phases[state.currentPhase].status,state.gate);
assert(routes.every((_,i)=>screens[idFor(i)]) && selectors.every((_,i)=>screens[idFor(i+25)]));
const result = JSON.stringify(state,null,2)+'\n';
const same = JSON.stringify(old)===JSON.stringify(state);
if (mode==='--check') assert(same,'Snapshot missing or stale');
if (!same) {
  const temp = file+'.'+process.pid+'.tmp';
  fs.writeFileSync(temp,result,{flag:'wx'});
  fs.renameSync(temp,file);
}
console.log((same?'Unchanged':'Updated')+' · '+changed.length+' changed sources ('+changed.filter(name=>diff.includes(name)).length+' Git diff) · '+Object.keys(screens).length+' screens · '+state.links.length+' links · validated');

