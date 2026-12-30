const fs = require('node:fs');
const { app, command, shell, tree, tap } = require('./device.cjs');
const flows = require('./flows.cjs');
const dir = __dirname + '/results/';
const mode = process.argv[2] || 'all';
if (!/^[a-z-]+$/.test(mode)) throw Error('Invalid suite name');
const run = Date.now();
fs.mkdirSync(dir, { recursive: true });
const file = dir + run + '-' + mode;
const records = [];
function report(rows) {
  const counts = { passed: 0, failed: 0, blocked: 0, skipped: 0 };
  for (const row of rows) counts[row.status]++;
  return { total: rows.length, ...counts, seconds: rows.reduce((sum, row) => sum + row.ms, 0) / 1000,
    screens: [...new Set(rows.flatMap(row => row.screens))], tests: rows };
}
if (mode === 'report') {
  for (const name of fs.readdirSync(dir).filter(name => name.endsWith('.json'))) {
    const result = JSON.parse(fs.readFileSync(dir + name));
    console.log(name, { ...result, tests: undefined });
  }
  process.exit();
}
const release = mode === 'release';
const requested = process.argv.slice(3);
if (requested.some(name => !Object.hasOwn(flows, name) || name.startsWith('release-'))) {
  throw Error('Unknown debug flow');
}
const selected = Object.entries(flows).filter(([name]) => {
  if (release) return name.startsWith('release-');
  if (name.startsWith('release-')) return false;
  if (mode === 'selected') return requested.includes(name);
  if (mode === 'regression') return !name.startsWith('smoke-');
  return mode === 'all' || name === mode || (mode === 'smoke' && name.startsWith('smoke-'));
});
if (!selected.length) throw Error('Unknown suite ' + mode);
const port = process.env.E2E_PORT || '8107';
const url = 'exp+roadmind://expo-development-client/?url=' + encodeURIComponent('http://127.0.0.1:' + port);
const launch = () => release
  ? shell('am', 'start', '-S', '-W', '-n', app + '/com.roadmind.app.MainActivity')
  : shell('am', 'start', '-S', '-a', 'android.intent.action.VIEW', '-d', url, app);
const key = code => shell('input', 'keyevent', code);
const screenshot = path => fs.writeFileSync(path + '.png', command('exec-out', 'screencap', '-p'));
function find(label, action, log, requireSelected = false) {
  const end = Date.now() + (label === 'เริ่มขับรถ' ? 90000 : 15000);
  let scrolls = 0;
  let nodes;
  do {
    const screen = tree();
    const dialog = screen.find(n => /isn't responding|has stopped|keeps stopping/.test(n.label));
    if (dialog) throw Error('Android dialog: ' + dialog.label);
    if (screen.some(n => /permissioncontroller/.test(n.package))) throw Error('Unexpected permission dialog');
    nodes = screen.filter(n => n.package === app);
    if (!nodes.length) continue;
    const error = nodes.find(n => /Uncaught Error|Unable to load script|Render Error|Something went wrong/i.test(n.label));
    if (error) throw Error('Runtime error ' + error.label);
    const matches = nodes.filter(n => {
      if (n.label !== label && !n.label.startsWith(label + ', ')) return false;
      if (requireSelected && n.selected !== 'true' && n.checked !== 'true') return false;
      const [left, top, right, bottom] = n.bounds.match(/\d+/g).map(Number);
      return right > left && bottom > top;
    });
    const node = matches.find(n => n.clickable === 'true') || matches[0];
    if (node) {
      if (action) log('Tap bounds ' + node.bounds);
      if (action) tap(node);
      return;
    }
    const list = nodes.find(n => n.scrollable === 'true' && n.class === 'android.widget.ScrollView');
    if (list && scrolls < 3 && label !== 'เริ่มขับรถ' && (action || nodes.some(n => n.label === label))) {
      const [left, top, right, bottom] = list.bounds.match(/\d+/g).map(Number);
      const x = Math.round((left + right) / 2);
      const height = bottom - top;
      shell('input', 'swipe', x, Math.round(bottom - height * 0.15), x, Math.round(top + height * 0.2), 350);
      scrolls++;
    }
  } while (Date.now() < end);
  log(nodes.map(n => n.label).filter(Boolean).join('|'));
  throw Error(nodes.length ? 'Missing ' + label : 'No RoadMind accessibility tree');
}
let unavailable;
for (const [name, steps] of selected) {
  const start = Date.now();
  const path = file + '-' + name;
  const log = text => fs.appendFileSync(path + '.log', text + '\n');
  const row = { name, screens: [], status: 'blocked' };
  let ready = false;
  let launched = false;
  try {
    if (unavailable) throw Error('Shared startup prerequisite blocked: ' + unavailable);
    if (!shell('getprop', 'ro.kernel.qemu').includes('1') && shell('getprop', 'ro.boot.qemu') !== '1') {
      throw Error('Dedicated emulator required');
    }
    if (!shell('getprop', 'sys.boot_completed').includes('1')) throw Error('Boot incomplete');
    const focus = shell('dumpsys', 'window').split('\n').find(line => line.includes('mCurrentFocus='));
    if (!focus?.includes('Window{') || /Not Responding|Application Error|Keyguard/.test(focus)) {
      throw Error('Unusable Android window: ' + focus);
    }
    if (!shell('pm', 'path', app).includes('base.apk')) throw Error('APK missing');
    if (!release) command('reverse', 'tcp:' + port, 'tcp:' + port);
    if (release && /ACCESS_BACKGROUND_LOCATION|FOREGROUND_SERVICE_LOCATION/.test(shell('dumpsys', 'package', app))) {
      throw Error('Unexpected location permission');
    }
    launched = true;
    log(launch());
    find('เริ่มขับรถ', false, log);
    ready = true;
    row.screens.push('RM-01');
    for (const step of steps) {
      log(step);
      const [op, arg, screen] = step.split('|');
      if (op === 'tap' || op === 'see') find(arg, op === 'tap', log);
      else if (op === 'selected') find(arg, false, log, true);
      else if (op === 'back') key('BACK');
      else if (op === 'home') key('HOME');
      else if (op === 'resume') log(shell('am', 'start', '-W', '-n', app + '/.MainActivity'));
      else if (op === 'launch') log(launch());
      else if (op === 'link') log(shell('am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', 'roadmind://' + arg, app));
      else if (op === 'erase') shell('input', 'keyevent', 'KEYCODE_DEL');
      else if (op === 'input') shell('input', 'text', arg);
      else if (op === 'capture') screenshot(path + '-' + arg);
      else if (op === 'production-check') {
        const nodes = tree().filter(n => n.package === app);
        if (!nodes.length) throw Error('No RoadMind accessibility tree');
        if (nodes.some(n => /GPS Simulator|โหมดพัฒนา|เริ่มจำลองการเดินทาง/.test(n.label))) {
          throw Error('Development controls visible');
        }
        screenshot(path + '-history');
      }
      else throw Error('Invalid step ' + step);
      if (screen) row.screens.push(screen);
    }
    row.status = 'passed';
  } catch (error) {
    row.error = error.message;
    log(error.stack);
    if (/Runtime error|Unexpected |Development controls|Android dialog: RoadMind/.test(row.error) || (ready && /Missing /.test(row.error))) row.status = 'failed';
    if (!unavailable && launched) try { screenshot(path); } catch (failure) { log(failure.message); }
    if (!unavailable) try { log(shell('dumpsys', 'window').split('\n').filter(line => line.includes('mCurrentFocus')).join('\n')); }
    catch (failure) { log(failure.message); }
  } finally {
    if (!unavailable && launched) try { shell('am', 'force-stop', app); } catch (failure) { log(failure.message); }
    if (!unavailable && !ready && row.status === 'blocked') unavailable = row.error;
    row.ms = Date.now() - start;
    records.push(row);
    fs.writeFileSync(file + '.json', JSON.stringify(report(records), null, 2));
    console.log(row);
  }
}
process.exitCode = records.some(row => row.status !== 'passed') ? 1 : 0;


