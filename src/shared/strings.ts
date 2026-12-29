export const tabs = {
  index: { title: 'หน้าหลัก', icon: 'home' },
  drive: { title: 'ขับรถ', icon: 'drive' },
  routes: { title: 'เส้นทาง', icon: 'routes' },
  history: { title: 'ประวัติ', icon: 'history' },
  profile: { title: 'โปรไฟล์', icon: 'profile' },
} as const;

export const messages = {
  pending: 'ฟีเจอร์นี้ยังไม่เปิดใช้งาน',
  map: 'แผนที่ยังไม่เปิดใช้งาน',
  preview: 'ข้อมูลการขับรถจำลอง',
  search: 'ค้นหาสถานที่',
  speed: 'ความเร็ว',
  unit: 'กม./ชม.',
  opaque: 'พื้นทึบ',
  glass: 'กระจก',
  toggle: 'สลับพื้นผิว',
  input: 'ชื่อเส้นทาง',
  placeholder: 'กรอกชื่อเส้นทาง',
  action: 'บันทึกเส้นทาง',
  empty: 'ยังไม่มีเส้นทาง',
  loading: 'กำลังโหลด',
  error: 'โหลดข้อมูลไม่สำเร็จ',
  show: 'ดูตัวอย่างสถานะ',
  hide: 'ซ่อนตัวอย่างสถานะ',
  ready: 'พร้อมใช้งาน',
};
