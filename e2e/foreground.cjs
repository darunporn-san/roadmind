const { app, command, shell, tree, tap } = require('./device.cjs');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const out = __dirname + '/results/' + Date.now() + '-foreground';
const wait = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const results = [];
const port = process.env.E2E_PORT || '8107';
const url = 'exp+roadmind://expo-development-client/?url=' + encodeURIComponent('http://127.0.0.1:' + port);
const launch = () => shell('am', 'start', '-S', '-a', 'android.intent.action.VIEW', '-d', url, app);
const back = () => shell('input', 'keyevent', 'BACK');
const permissions = ['FINE', 'COARSE'].map(p => 'android.permission.ACCESS_' + p + '_LOCATION');
const set = (verb, list = permissions) => list.forEach(p => shell('pm', verb, app, p));
const enabled = value => shell('cmd', 'location', 'set-location-enabled', value);
const capture = name => fs.writeFileSync(out + '-' + name + '.png', command('exec-out', 'screencap', '-p'));
function find(label, press = false, timeout = 25000) {
  const deadline = Date.now() + timeout;
  do {
    const nodes = tree();
    const dialog = nodes.find(n => /isn't responding|keeps stopping/.test(n.label));
    if (dialog) throw Error(dialog.label);
    const node = nodes.find(n => n.package === app && (n.label === label || n.label.startsWith(label + ', ')));
    if (node) {
      if (press) tap(node);
      return;
    }
    if (press && nodes.some(n => n.scrollable === 'true')) shell('input', 'swipe', '500', '1560', '500', '700', '300');
  } while (Date.now() < deadline);
  throw Error('Missing ' + label);
}
const press = label => find(label, true);
const start = () => press('เริ่มขับรถ');
const interrupted = () => find('การเดินทางขัดจังหวะ', false, 90000);
const fix = latitude => {
  assert.match(command('emu', 'geo', 'fix', '100', String(latitude), '0', '7', '10').toString(), /OK/);
};
function run(name, scenario) {
  const row = { name, status: 'failed' };
  try {
    scenario();
    row.status = 'passed';
  } catch (error) {
    row.error = error.message;
    capture(name + '-failure');
    throw error;
  } finally {
    results.push(row);
    fs.writeFileSync(out + '.json', JSON.stringify(results, null, 2));
    console.log(row);
  }
}
assert.match(command('emu', 'avd', 'name').toString(), /^RoadMind_API_37/);
assert.equal(shell('getprop', 'ro.boot.qemu'), '1');
assert.equal(shell('getprop', 'sys.boot_completed'), '1');
assert.match(shell('pm', 'path', app), /base.apk/);
fs.mkdirSync(__dirname + '/results', { recursive: true });
command('reverse', 'tcp:' + port, 'tcp:' + port);
const initial = shell('cmd', 'location', 'is-location-enabled');
assert.match(initial, /^(true|false)$/);
const before = shell('dumpsys', 'package', app);
assert.match(before, /ACCESS_FINE_LOCATION/);
assert.doesNotMatch(before, /ACCESS_BACKGROUND_LOCATION|FOREGROUND_SERVICE_LOCATION/);
const previous = permissions.filter(p => before.includes(p + ': granted=true'));
try {
  run('startup', () => {
    launch();
    find('เริ่มขับรถ', false, 120000);
    capture('home');
  });
  run('denied', () => {
    set('revoke');
    permissions.forEach(p => shell('pm', 'clear-permission-flags', app, p, 'user-set', 'user-fixed'));
    start();
    const deadline = Date.now() + 30000;
    let deny;
    do {
      deny = tree().find(n => n['resource-id']?.endsWith('permission_deny_button'));
    } while (!deny && Date.now() < deadline);
    assert.ok(deny, 'Missing Android denial action');
    tap(deny);
    find('ไม่ได้รับสิทธิ์ตำแหน่ง กดเริ่มขับรถเพื่อขอสิทธิ์อีกครั้ง');
    capture('denied');
    press('ปิด');
  });
  set('grant', permissions.slice().reverse());
  run('disabled', () => {
    enabled('false');
    start();
    find('เปิดบริการตำแหน่งในระบบก่อนเริ่มขับรถ');
    capture('disabled');
    press('ปิด');
    enabled('true');
  });
  run('start-pause-resume-finish-back', () => {
    fix(13);
    start();
    find('หยุดชั่วคราว');
    press('หยุดชั่วคราว');
    find('ขับต่อ');
    press('ขับต่อ');
    fix(13);
    press('ดูการเดินทางปัจจุบัน');
    find('การเดินทางปัจจุบัน');
    capture('active');
    back();
    find('ดูการเดินทางปัจจุบัน');
    press('จบการเดินทาง');
    find('เดินทางเสร็จสิ้น');
    capture('summary');
    launch();
    find('เริ่มขับรถ', false, 90000);
  });
  run('cancel', () => {
    start();
    press('ยกเลิกการเดินทาง');
    launch();
    find('เริ่มขับรถ', false, 90000);
  });
  run('repeated-fixes-and-jump', () => {
    start();
    find('หยุดชั่วคราว');
    fix(13);
    wait(1200);
    fix(13);
    wait(1200);
    fix(14);
    find('0.000 กม.');
    capture('repeated');
    press('ยกเลิกการเดินทาง');
    launch();
    find('เริ่มขับรถ', false, 90000);
  });
  run('signal', () => {
    start();
    fix(13);
    interrupted();
    find('สัญญาณ GPS ขาดหาย');
    capture('signal');
    press('ทิ้งการเดินทาง');
    launch();
    find('เริ่มขับรถ', false, 90000);
  });
  run('force-stop-resume', () => {
    start();
    find('หยุดชั่วคราว');
    launch();
    interrupted();
    capture('interrupted');
    press('ขับต่อ');
    find('หยุดชั่วคราว');
    press('หยุดชั่วคราว');
    find('ขับต่อ');
  });
  run('process-death-discard', () => {
    const pid = shell('pidof', app);
    shell('input', 'keyevent', 'HOME');
    wait(1500);
    shell('am', 'kill', app);
    wait(1000);
    assert.ok(pid && !shell('pidof', app), 'am kill did not terminate process');
    launch();
    interrupted();
    press('ทิ้งการเดินทาง');
    launch();
    find('เริ่มขับรถ', false, 90000);
  });
} finally {
  shell('am', 'force-stop', app);
  enabled(initial);
  set('revoke');
  if (previous.length) set('grant', previous.reverse());
}
