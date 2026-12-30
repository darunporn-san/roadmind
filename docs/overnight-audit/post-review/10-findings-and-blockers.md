# 10 · Findings และ blockers

ประเมินตามผลกระทบที่พบจริง 0 CRITICAL, 3 HIGH, 5 MEDIUM, 2 LOW รวม 10 รายการ เวลาประมาณเป็นชั่วโมงทำงาน ไม่รวมรออนุมัติ

| ID | Severity · งาน | คาดหวัง | ผลจริงและหลักฐาน | ข้อเสนอ | อนุมัติ · เวลา |
|---|---|---|---|---|---|
| F01 | HIGH · P4-04/05 | อนุมัติ native, permission และอธิบายก่อนเริ่ม | [แผน](../phase4-plan.md) ยังมี gate แต่ [foreground](../../../src/core/location/foreground.ts) และ Home เรียก permission/watch ได้ มี live cadence ก่อนยืนยัน | ยืนยันขอบเขตและตรวจ consent ก่อนเปิดใช้งาน | native + privacy · 3–5 ชม. |
| F02 | HIGH · P4-03 | ตกลง retention, recovery และ deletion ก่อนเขียน | [SQLite](../../../src/core/tracking/sqlite.ts) เชื่อมเข้าระบบแล้ว เก็บเวลาและระยะโดยไม่มีอายุ | อนุมัตินโยบายและตรวจ lifecycle ของแถวจริง | storage · 4–6 ชม. |
| F03 | HIGH · P4-05/06 | เปิดใช้ตามลำดับและตรวจ UI ก่อนรับรอง | [TripState](../../../src/shared/intelligence/TripState.tsx) เพิ่ม modal, live และเส้นทาง summary ก่อนมีหลักฐาน gate และภาพใหม่ | ตรวจ scope และเทียบทุก state บน Android | UI integration และ visual · 4–6 ชม. |
| F04 | MEDIUM · Phase 2–3 | ตรวจสอบผู้อนุมัติและ revision ได้ | [Closure](../../phase-2-closure.md) มีสรุปแต่ขาดต้นทาง [resolution](../../phase-2-final-resolution.md) ยังมีคำถาม | แนบข้อความตัดสินใจและ revision แยกแต่ละ gate | เจ้าของยืนยันหลักฐาน · 1–2 ชม. |
| F05 | MEDIUM · Android/E2E | เปิดแอป ตรวจ tabs, Back, simulator และ restart | [ภาพ](settled.png) ว่างและ [foreground log](../p4-e2e.log) null root มี SystemUI timeout | ตรวจ AVD แยกและรันซ้ำหลัง service พร้อม | อนุมัติสภาพแวดล้อมแยก · 2–4 ชม. |
| F06 | MEDIUM · Regression | baseline และ release checker ตรงกับ revision | [Jest ครั้งแรก](jest.log) ขาด module resolution และ [release checker](../../../e2e/release.cjs) ห้าม core/location ทั้งหมด รวม foreground ที่ใช้งานจริง | ผูกผลกับ hash และตรวจ simulator เฉพาะโมดูลพร้อม guard | แก้ tooling · 1–2 ชม. |
| F07 | MEDIUM · Distribution | ตรวจ advisories สดและยืนยัน certificate | [audit](audit.log) endpoint ล้มเหลว มี moderate เดิมใน prod และไม่มีหลักฐาน production signing | ตรวจซ้ำกับ registry และยืนยัน signer/backup transport | network และ signing แยก · 2–4 ชม. |
| F08 | MEDIUM · Recovery | กู้คืนและทำความสะอาดได้เมื่อข้อมูลเสียหรือ process ตาย | [session](../../../src/core/tracking/session.ts) บล็อก start เมื่ออ่านเสียและไม่มีทางลบผ่าน UI ในกรณีไม่มี ID ทดสอบผ่าน mock | วางขั้นตอนจัดการข้อมูลเสียและทดสอบ SQLite จริงกับ process recreation | recovery และ deletion · 3–5 ชม. |
| F09 | LOW · Docs | สถานะปัจจุบันตรงกับ source | [handoff](../../handoff.md) และ testing ยังระบุ 77/9 และ in-memory ส่วน [E2E](../../../e2e/report.md) ยังขึ้นต้นด้วย blocked เก่า | เพิ่ม revision, เวลาตรวจและสถานะล่าสุด | แก้เอกสาร · 1 ชม. |
| F10 | LOW · Skills | ยืนยัน SK-01–09 และ output | [lookup](../../../.agents/skills/lookup.md) มี mapping เสนอและไม่มีหลักฐานเรียกครบ | ขอ roster และผูกหลักฐานกับงาน | ยืนยัน mapping · 30–60 นาที |

F01–F03 เป็นความเสี่ยงขอบเขตและการเปิดใช้จริง ยังไม่มีหลักฐานการรั่วไหลหรือสูญหายของข้อมูล การอนุมัติที่ระบุคือ gate สำหรับงานถัดไป
