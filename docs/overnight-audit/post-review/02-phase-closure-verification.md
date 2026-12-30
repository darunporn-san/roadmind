# 02 · ตรวจการปิด Phase 2 และ 3

## Phase 2 · UNVERIFIED

[Closure](../../phase-2-closure.md) และ [freeze](../../design-freeze.md) บันทึกว่าผู้ใช้อนุมัติ 2E RM-16–20, 2F RM-21–25, 2G RM-26–35 พร้อมหน้ารองและ lesson viewer แล้ว รวมถึงเปิด freeze แยก แต่ [resolution](../../phase-2-final-resolution.md) ยังมีคำถามยืนยัน 2E, 2F และเส้นทางใหม่ ข้อความท้ายรับรอง lesson viewer ปัจจุบัน เอกสารเหล่านี้เป็นบันทึกสรุป ไม่มีข้อความผู้ใช้ต้นทางหรือ revision ที่ผูกกับการตัดสินใจ ตรวจไม่ได้ว่าใครอนุมัติแต่ละรายการ จึงคงสถานะโครงการเดิมและระบุข้อจำกัด F04

[ดัชนี Android](../../screenshots/phase-2h-3/index.md) มี RM-01–35 และ Hub, Point detail, Lesson detail, Parking entrance รวม 39 แถว ตรวจลิงก์ 118 รายการครบ [ผล](checks.json) แยก 39 มุมมองจากจำนวน route เพราะใช้ parameter และ subview ร่วมกัน ภาพ lesson ใช้แถวบทเรียนเป็นต้นแบบและ viewer เป็น baseline เฉพาะ ไม่มีภาพออกแบบเต็มหน้า

| งาน | หลักฐานและผล |
|---|---|
| H05 | RM-17 เข้า Hub และ RM-08 เปิด preview ของเส้นทางที่เลือก มี [ภาพ](../../screenshots/h05-preview2.png) และ [Back](../../screenshots/h05-back.png) |
| H06 | แก้ปลายทางและเลือก variant ใน scope เดิม มี [ภาพแก้ไข](../../screenshots/h06-edited.png) และ [ย้อนกลับ](../../screenshots/h06-back.png) ทดสอบ navigation ใหม่ตามรายงาน 04 |
| H07 | มี [Hub](../../screenshots/phase-2h-3/comparison/Hub.png) และ [RM-18](../../screenshots/phase-2h-3/comparison/RM-18.png) พร้อม registry |
| Traceability | [ข้อกำหนด](../../requirements.md) FR-01/02 เชื่อม Home, Drive, Active Trip, summary ส่วน FR-04 เชื่อม history/replay และ FR-06/07 เชื่อม planning/learning ตาม [matrix](../../../e2e/coverage.md) ยังมีช่องว่างจุดสำคัญและทางแยก |

PARTIAL สำหรับหลักฐาน functional และ visual เดิม เหลือภาพและแผนที่จำลอง, ไอคอนทดแทน, accessibility, จอแคบ, physical device และบริการจริง หน้าจอและ Back ปัจจุบันดูรายงาน 05–06

## Phase 3 · UNVERIFIED

PASS ระดับ unit สำหรับ [provider และ intake](../../../src/core/location/sample.ts) ตรวจ source ทั้ง provider และ sample, normalize พิกัดและ measurement flags, แยก raw และ normalized [Simulator](../../../src/core/location/simulator.ts) และ [tests](../../../tests/unit/location.test.ts) ครอบคลุม 13 fixtures, mock clock, fixed replay, malformed input, ลำดับเวลา, pause/reset และ interruption มีผลรันใหม่ใน [tracking](tracking.log) และการตรวจ release ใน [checks](checks.json)

RM-15 ใช้ข้อมูล history จำลองและ state ของ UI สามเส้นทาง แยกจาก 13 traces ระดับ provider [route](../../../src/app/gps-simulator.tsx) ใน production เหลือ redirect ไป history ตรวจได้ใน JS ส่วน runtime รุ่นปัจจุบัน UNVERIFIED

[Roadmap](../../roadmap.md) กำหนดลำดับและหลักฐานการทดสอบจริง ข้อมูล synthetic รองรับแกน Phase 3 แต่หลักฐานอนุมัติปิดและลำดับหลัง Phase 2 มีเพียงคำสรุป และไม่มี snapshot ที่ตรวจซ้ำได้ตรงกับ baseline 58/8 จึงยังยืนยัน closure อิสระไม่ได้
