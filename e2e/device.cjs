const { execFileSync } = require('node:child_process');
const path = require('node:path');
const adb = process.env.ADB || path.join(process.env.ANDROID_HOME || path.join(process.env.LOCALAPPDATA, 'Android/Sdk'), 'platform-tools/adb.exe');
const serial = process.env.ANDROID_SERIAL || 'emulator-5554';
const app = process.argv[2] === 'release' ? 'com.roadmind.app.isolated' : 'com.roadmind.app';
function command(...args) {
  return execFileSync(adb, ['-s', serial, ...args], { timeout: 35000, windowsHide: true });
}
const shell = (...args) => command('shell', ...args).toString().trim();
function tree() {
  const file = '/data/local/tmp/roadmind-' + process.pid + '.xml';
  const result = shell('uiautomator', 'dump', file);
  if (!result.includes(file)) return [];
  const xml = shell('cat', file);
  if (!xml.includes('<hierarchy')) throw Error('Missing accessibility XML');
  return Array.from(xml.matchAll(/<node [^>]+>/g), ([node]) => {
    const fields = Object.fromEntries(Array.from(node.matchAll(/([\w-]+)="([^"]*)"/g), match => [match[1], match[2]]));
    const label = fields['content-desc'] || fields.text || fields['resource-id'];
    return { ...fields, label };
  });
}
function tap(node) {
  const [x, y, right, bottom] = node.bounds.match(/\d+/g).map(Number);
  shell('input', 'tap', String(Math.floor((x + right) / 2)), String(Math.floor((y + bottom) / 2)));
}
module.exports = { app, command, shell, tree, tap };
if (require.main === module) console.log(tree().filter(n => n.label).map(n => n.label).join('|'));
