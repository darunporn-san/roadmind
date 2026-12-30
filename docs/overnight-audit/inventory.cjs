const fs = require('fs')
const registry = fs.readFileSync('docs/design/screen-registry.md','utf8')
const files = fs.readdirSync('src/app',{recursive:true}).filter(f=>f.endsWith('.tsx')&&!f.includes('_layout'))
const routes = files.map(f=>'/'+f.replace(/^.*[\\/]/,'').replace('.tsx','').replace(/^index$/,''))
const prep = fs.readFileSync('src/app/preparation.tsx','utf8')
const children = ['difficulty','learning','points','junction','destination','parking','rehearsal','departure','cost','progress','hub','point','lesson','entrance']
const paths = ['/', '/drive','/routes','/history','/profile','/road-knowledge','/road-detail','/frequent-routes','/expenses','/active-trip','/trip-summary','/trip-detail','/trip-replay','/monthly-report','/gps-simulator','/location-search','/route-comparison','/route-preview','/saved-routes','/driving-profile','/vehicle-settings','/automation','/voice-settings','/appearance','/privacy-backup',...children.map(s=>'/preparation'+(s==='hub'?'':'?screen='+s))]
const lines = ['| ID | Registry | Route |','|---|---|---|']
for (const [i,path] of paths.entries()) {
  const id = i<35?'RM-'+String(i+1).padStart(2,'0'):['Hub','Point detail','Lesson detail','Parking entrance'][i-35]
  const name = registry.split('\n').map(l=>l.split('|').map(s=>s.trim())).find(row=>row[1]===id||row[3]===id)?.[2]||id
  if(!routes.includes(path.split('?')[0]) || path.includes('?')&&!prep.includes("case '"+children[i-25]+"'")) throw Error(path)
  lines.push('| '+id+' | '+name+' | '+path+' |')
}
lines.push('', 'Routes '+routes.length+', views '+paths.length+', unmapped '+routes.filter(r=>!paths.some(p=>p.split('?')[0]===r)).length)
fs.writeFileSync(__dirname+'/inventory.md',lines.join('\n'))
