# 07 · Security และ privacy · PARTIAL

| ตรวจ | ผล |
|---|---|
| Signing | [Gradle](../../../android/app/build.gradle) debug ใช้ debug key ส่วน release ตั้ง null และใช้ roadmindRelease เมื่อมีตัวแปรครบสี่ตัวและ keystore ภายนอก isolated ใช้ suffix แยก Static PASS สำหรับการแยก debug การยืนยัน certificate สำหรับแจกจ่าย BLOCKED |
| Backup | [app.json](../../../app.json) และ [plugin](../../../scripts/with-android-security.cjs) ปิด allowBackup และกำหนด XML exclusions APK เก่าที่พบครั้งแรกมี ALLOW_BACKUP หลังเปลี่ยน package flag หายไป การส่งผ่าน backup จริง UNVERIFIED |
| Permission | foreground fine/coarse มีใน package ที่อัปเดต ทั้งคู่ granted=false ณ จุดตรวจ ไม่พบ background location หรือ foreground location service ในผลตรวจ package และ plugin ปิดสองรายการนี้ |
| Storage | SQLite แถวเดียว เก็บ timestamp, ระยะและข้อมูล session แบบ JSON ไม่มีพิกัดใน payload ไม่มีหลักฐาน encryption ระดับแอป ใช้ sandbox และ secure_delete ไม่รับรองการลบจากสื่อจริง ข้อมูลดิบอยู่ใน memory |
| Logging และ secrets | ค้นรูปแบบ console, apiKey, password, secret และ token ใน src ไม่พบค่าที่เข้าข่าย ตรวจเฉพาะ source และ signing config ไม่รับรองไฟล์นอก scope หรือ log ทุกระบบ |
| Production | [JS scan](checks.json) ไม่พบ simulator provider และ fixtures แต่พบ foreground GPS และ SQLite มี redirect ดูรายงาน 04 สำหรับ build |
| Advisories | [host](../advisories-host.json) เดิม 25 รายการ 5 high และ 20 moderate [production](../advisories-prod.json) 3 moderate รวมเส้นทาง minimatch ผ่าน Expo ส่วน parse5 อยู่ใน dev chain ตัวเลขนี้เป็น snapshot เก่า [npm audit](audit.log) ติดต่อ endpoint ไม่สำเร็จ ผล live UNVERIFIED |

ไม่พบหลักฐานยืนยันการเก็บ GPS จริงโดยไม่ได้อนุมัติ สถานะ permission เป็นข้อมูล ณ จุดตรวจเท่านั้น ไม่ยืนยันประวัติการใช้บริการหรือข้อมูลในฐานผู้ใช้ ผู้ตรวจไม่ได้ขอสิทธิ์ เรียก GPS หรือเปิดฐานข้อมูล ดู F01, F02, F07 และ F08
