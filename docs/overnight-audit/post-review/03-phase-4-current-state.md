# 03 · Phase 4 ตาม source

## P4-02 · PASS ระดับ synthetic engine

[ผลจริง](scenarios.json) จากโหลด TypeScript ในหน่วยความจำและรัน provider สองแบบกับชุดเดียวกันโดยไม่แก้ test เทียบ decisions ทุกจุดและยอดรวมตรง 13/13 [Jest เฉพาะกลุ่ม](tracking.log) 54/54 รวม intake, engine, foreground mock

| Trace | เมตร | ผล |
|---|---:|---|
| city | 22.239 | สองช่วง |
| traffic | 22.239 | หยุดชั่วคราว เวลารวม 4 วินาที |
| highway | 66.717 | เคลื่อนที่ |
| frontage | 26.645 | พิกัดสองแกน |
| elevated | 22.239 | ระยะพื้นราบ |
| turn | 22.239 | นับทั้งสองขา |
| detour | 21.954 | เปลี่ยนทิศ |
| stationary | 0 | ตัด drift |
| loss | 11.120 | gap เปิด segment ใหม่ |
| inaccurate | 0 | uncertain ตัด anchor |
| duplicate | 11.120 | เวลาเดิมเพิ่มศูนย์ |
| jump | 33.359 | ข้าม spike และกลับมานับ |
| long | 120090.687 | 3,601 จุด 1 ชั่วโมง |

[Engine](../../../src/core/tracking/engine.ts) ใช้ Haversine รัศมี 6,371,008.8 ม. อิง captured_at แยก raw กับ decisions ใช้ connect/normalize ร่วม ตรวจ source, พิกัด, invalid flags, reversed, pause, resume, stop และ callback เก่า [ขอบเขต](../../gps-test-scenarios.md) เกิน 10 วินาที, 50 ม., 55 ม./วินาที และ zero-speed drift ถึง 5 ม. มี [tests](../../../tests/unit/tracking.test.ts) ครอบคลุมขอบเขตและค่าข้างเคียง ตรงกันระหว่าง provider ไม่รับประกันความแม่นยำภาคสนาม ความเร็วใน long เป็น metadata ส่วนระยะคำนวณจากพิกัด

## P4-03 · PARTIAL มี persistence แล้ว

[Session](../../../src/core/tracking/session.ts) โหลดเมื่อ Android mount และ restore แบบ interrupted ต้องเลือกขับต่อหรือทิ้ง เริ่ม segment ใหม่โดยไม่เชื่อมช่วงขาด [SQLite](../../../src/core/tracking/sqlite.ts) ใช้ active-trip.db หนึ่ง slot, synchronous FULL, secure_delete, จำกัด session และ sequence เพิ่มเท่านั้น ลบเมื่อ finish/discard [Codec](../../../src/core/tracking/recovery.ts) เก็บ ID, sequence, lastTime, segment, distance และ elapsed ไม่มีพิกัดใน payload สรุป GPS อยู่ใน memory หลังจบ

[ทดสอบ](../../../tests/unit/foreground.test.ts) ใช้ store จำลองและสร้าง session ใหม่ มีกรณีก่อน fix แรกและข้อมูลเสีย ยังขาด SQLite จริง, process death, restart, write failure และตรวจ cleanup บนอุปกรณ์ แถวเสียถูกเก็บและบล็อก start ไม่มีอายุหรือ cleanup ตามเวลา raw และ decisions สะสมใน memory จนแทน engine ดู F02, F08

## P4-04 · PARTIAL มี native integration แล้ว

[TripProvider](../../../src/shared/intelligence/TripState.tsx) ครอบ root และเชื่อม Home เริ่มขับรถ → session.start → [ForegroundLocation](../../../src/core/location/foreground.ts) ขอสิทธิ์ตอนเริ่ม ตรวจ permission เดิมเมื่อ resume ตรวจบริการ ตั้ง watchPositionAsync แบบ High ทุก 1 วินาที ตัดข้อมูลเก่ากว่า 10 วินาที มี timeout และ generation guard เมื่อออกจาก foreground จะ interrupt และถอด subscription มีการรองรับ coarse, denied, blocked และ disabled ผ่าน mock การยืนยัน revoke ระหว่างใช้งาน, settings return, lock, native callback และ cleanup ยังขาด

เริ่มแตะ P4-05 lifecycle และ P4-06 UI ด้วย แผนกำหนดคำอธิบายภาษาไทยก่อนขอสิทธิ์และยืนยันนโยบาย live แยก ตรวจพบปุ่มเริ่มขับรถเรียก session ตรง ดู F01, F03
