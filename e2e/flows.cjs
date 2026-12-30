const see = (label, id) => 'see|' + label + (id ? '|RM-' + id : '');
const tap = label => 'tap|' + label;
const open = (label, title, id) => [tap(label), see(title, id)];
const routes = open('เส้นทาง', 'เร็วที่สุด', '03');
const history = open('ประวัติ', 'ประวัติการเดินทาง', '04');
const profile = open('โปรไฟล์', 'แก้ไขรถยนต์', '05');
// The tab preserves the preview fixture. The Home action now requests GPS.
const drive = open('ขับรถ', 'ดูการเดินทางปัจจุบัน', '02');
const hub = ['link|preparation', see('เตรียมตัวก่อนออกเดินทาง', 'Hub')];
const appearance = [...profile, ...open('ธีมและการแสดงผล', 'สว่าง', '24')];
const comparison = [...routes, tap('ขับง่าย'), ...open('เส้นทางเร็วที่สุด', 'เปรียบเทียบเส้นทาง', '17')];
const startSimulation = [tap('เริ่มจำลองการเดินทาง'), see('กำลังจำลอง')];
const stopSimulation = [tap('หยุด'), see('สิ้นสุด')];
const tabs = [...drive, ...routes, ...history, ...profile, tap('หน้าหลัก'), see('เริ่มขับรถ')];
module.exports = {
  'release-navigation': [...tabs, ...history, 'production-check'],
  'release-redirect': ['link|gps-simulator', see('ประวัติการเดินทาง', '04'), 'production-check'],
  'smoke-startup': [see('หน้าหลัก'), see('ประวัติ'), 'capture|home', 'launch', see('เริ่มขับรถ')],
  'smoke-tabs': tabs,
  'home-shortcut': [...open('ถนนที่รู้จัก', 'ถนนทั้งหมด', '06'), 'back', see('เริ่มขับรถ')],
  'route-hub': [...comparison, 'capture|header', tap('เตรียมตัวก่อนออกเดินทาง'),
    see('เตรียมตัวก่อนออกเดินทาง', 'Hub'), 'capture|hub', 'back', see('เปรียบเทียบเส้นทาง')],
  'route-preview': [...comparison,
    ...open('ขับง่าย / คุ้นเคย (แนะนำ)', 'ศึกษาเส้นทาง', '18'), 'back', see('เปรียบเทียบเส้นทาง'), 'back', see('เร็วที่สุด')],
  'route-search': [...routes, ...open('ค้นหาสถานที่', 'รายการโปรด', '16'), tap('ค้นหาสถานที่'),
    'input|zzroadmind404', see('ไม่พบสถานที่'), 'back', 'back', see('เร็วที่สุด')],
  'route-saved': [...routes, ...open('เส้นทางที่บันทึก', 'ทั้งหมด', '19'), 'back', see('เร็วที่สุด')],
  'drive-session': [...drive, tap('หยุดชั่วคราว'), see('ขับต่อ'), 'home', 'resume', see('ขับต่อ'),
    tap('ขับต่อ'), ...open('ดูการเดินทางปัจจุบัน', 'กำลังบันทึกการเดินทาง', '10'),
    ...open('จบการเดินทาง', 'สรุปการเดินทาง', '11'), see('ดูรายละเอียดการเดินทาง')],
  'gps-simulator': [...history, ...open('GPS Simulator', 'พร้อม', '15'), tap('ไปห้าง'),
    ...startSimulation, tap('หยุดชั่วคราว'), see('ดำเนินต่อ'),
    tap('ดำเนินต่อ'), ...stopSimulation, tap('รีเซ็ต'), see('พร้อม'), see('0%')],
  'gps-interruption': ['link|gps-simulator', see('พร้อม', '15'), tap('กลับบ้าน'),
    ...startSimulation, 'home', 'resume', see('กำลังจำลอง'), ...stopSimulation,
    ...startSimulation, ...stopSimulation, 'back', see('เริ่มขับรถ')],
  'trip-replay': [...history, tap('วันนี้'), tap('ทั้งหมด'), ...open('บ้าน → ที่ทำงาน', 'รายละเอียดการเดินทาง', '12'),
    ...open('ดูเส้นทางย้อนหลัง', 'เล่นเส้นทางย้อนหลัง', '13'), tap('เล่น'), see('หยุดชั่วคราว'),
    tap('หยุดชั่วคราว'), see('เล่น'), 'back', see('รายละเอียดการเดินทาง')],
  'history-report': [...history, ...open('รายงานรายเดือน', 'ฟิวเจอร์พาร์ค', '14'), tap('ไปทำงาน'),
    'back', see('ประวัติการเดินทาง')],
  'learning-lesson': [...hub, ...open('เรียนรู้จากภาพ', 'บทเรียนสำหรับเส้นทางนี้', '27'),
    ...open('ภาพรวมเส้นทาง', 'ทำเครื่องหมายว่าทบทวนแล้ว', 'Lesson'), tap('2'), see('2. ช่องทางเดินรถ'), tap('1'), see('1. ภาพรวมเส้นทาง'), tap('ทำเครื่องหมายว่าทบทวนแล้ว'),
    see('ทบทวนแล้ว'), 'back', see('บทเรียนสำหรับเส้นทางนี้')],
  'profile-vehicle': [...profile, ...open('แก้ไขรถยนต์', 'ข้อมูลรถยนต์', '21'), 'back', see('แก้ไขรถยนต์')],
  'profile-driving': [...profile, ...open('รูปแบบการขับรถ', 'ตัวเลือกเพิ่มเติม', '20'), 'back', see('แก้ไขรถยนต์')],
  'profile-theme': [...appearance, tap('สว่าง'), see('ค่าพื้นผิวเริ่มต้น 92%'), 'capture|light',
    tap('มืด'), see('ค่าพื้นผิวเริ่มต้น 94%'), 'capture|dark', 'back', ...open('ธีมและการแสดงผล', 'ค่าพื้นผิวเริ่มต้น 94%'),
    tap('ตามระบบ'), 'selected|ตามระบบ', 'capture|system'],
  'lifecycle': [...history, 'home', 'resume', see('ประวัติการเดินทาง'), 'launch', see('เริ่มขับรถ')],
  'home-frequent': [...open('ดูทั้งหมด ›', 'เส้นทางประจำ', '08'), tap('ไปทำงาน'),
    tap('บ้าน → ที่ทำงาน'), ...open('ดูเส้นทางล่วงหน้า ›', 'ศึกษาเส้นทาง', '18'), 'back', see('เส้นทางประจำ')],
  'home-expenses': [...open('ค่าเดินทาง', 'ธันวาคม 2569 · ข้อมูลจำลอง', '09'), 'back', see('เริ่มขับรถ')],
  'road-error': ['link|road-detail?id=invalid', see('ไม่พบถนน', '07'), 'back', see('เริ่มขับรถ')],
  'vehicle-invalid': [...profile, ...open('แก้ไขรถยนต์', 'ข้อมูลรถยนต์', '21'), tap('แก้ไขรถยนต์'),
    tap('ปีรถ (ค.ศ.)'), 'erase', 'input|1', see('กรอกให้ครบ ใช้ปี ค.ศ. 1886–9999 และตัวเลขมากกว่า 0 ถึง 999 ทศนิยมไม่เกิน 2 ตำแหน่ง')],
  'profile-automation': [...profile, ...open('ระบบอัตโนมัติ', 'เริ่มบันทึกอัตโนมัติ', '22'),
    tap('เริ่มบันทึกอัตโนมัติ'), 'back', see('แก้ไขรถยนต์')],
  'profile-voice': [...profile, ...open('การแจ้งเตือนด้วยเสียง', 'เปิดการแจ้งเตือนด้วยเสียง', '23'),
    tap('เปิดการแจ้งเตือนด้วยเสียง'), 'back', see('แก้ไขรถยนต์')],
  'profile-backup': [...profile, ...open('สำรองและกู้คืนข้อมูล', 'ความเป็นส่วนตัวและข้อมูล', '25'),
    see('สำรองข้อมูล (Export)'), tap('ลบประวัติการเดินทาง'), see('ยืนยันการจำลอง'), tap('ยกเลิก'),
    see('ความเป็นส่วนตัวและข้อมูล'), 'back', see('แก้ไขรถยนต์')],
  'learning-difficulty': [...hub, ...open('ดูความยากของเส้นทาง', 'ประเมินก่อนออกเดินทาง', '26'),
    'back', see('เตรียมตัวก่อนออกเดินทาง')],
  'learning-parking': [...hub, ...open('เตรียมตัวก่อนถึง', 'ข้อมูลที่จอดรถ', '30'),
    ...open('ข้อมูลที่จอดรถ', 'โซนที่จอดรถ', '31'), ...open('P1', 'แผนผัง', 'ParkingEntrance'),
    tap('ขั้นตอน'), 'back', see('ข้อมูลที่จอดรถ')],
  'learning-rehearsal': [...hub, ...open('ซ้อมเส้นทาง', 'เวลาซ้อมเส้นทาง', '32'), 'back', see('เตรียมตัวก่อนออกเดินทาง')],
  'deep-link': ['link|monthly-report', see('ธันวาคม 2569 · ข้อมูลจำลอง', '14'), 'back', see('เริ่มขับรถ')]
};

