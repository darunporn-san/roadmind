# 11 · แผนหลังรายงาน

**หยุดที่ audit** รอการตัดสินใจของผู้ใช้ทั้ง P4-03 และ P4-04

## งานที่ทำคู่ขนานได้เมื่ออนุมัติ

- ตรวจหลักฐานต้นทางและ revision ของ Phase 2, freeze และ Phase 3 พร้อมปรับเอกสารและ mapping เมื่อยืนยันแล้ว F04, F09, F10
- ตรวจ environment แยกและ regression tooling พร้อมบันทึก hash ของ source, lockfile, APK และผล run F05, F06
- ตรวจ advisory และ signing แยกจากงาน tracking F07 การใช้ registry, key และการเปลี่ยน dependency ต้องอนุมัติแยก

## ลำดับที่ต้องรักษา

1. ยืนยันขอบเขตเดิมและตัดสินใจว่าจะคงการเชื่อม native ที่พบหรือจำกัดการใช้งานไว้แต่ synthetic จนผ่าน gate ให้บันทึก scope และ revision ก่อนเปลี่ยน source
2. P4-03 อนุมัติชนิดข้อมูล ระยะเก็บ การลบหลังจบและทิ้ง การจัดการข้อมูลเสีย และ recovery หลัง process death จากนั้นตรวจ SQLite จริงและ cleanup ในสภาพแวดล้อมแยก F02, F08
3. P4-04 หลัง P4-03 ผ่าน ต้องอนุมัติ dependency, manifest, foreground consent, cadence และ stale age แยก ตรวจ denied, coarse, revoke และ lifecycle ด้วยข้อมูลฉีดจำลอง F01
4. P4-05–06 ตรวจ subscription และ state รวมถึง RM-01/02/10/11 และ modal เทียบภาพ Light, Dark, System แยก functional และ visual ขออนุมัติหากเปลี่ยน design F03
5. P4-07 ตรวจ release และการใช้ทรัพยากร ขอ consent แยกก่อนเก็บ GPS จริงบนอุปกรณ์ ทบทวน gate ก่อน Phase 5

แผนนี้ไม่เปลี่ยนสถานะโครงการ ไม่อนุมัติการแก้ source, migration, commit, push หรือเริ่ม phase ใหม่
