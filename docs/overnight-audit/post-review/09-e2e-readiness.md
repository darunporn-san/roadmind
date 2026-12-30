# 09 · E2E · PARTIAL

[Scripts](../../../package.json) มี smoke, all, suite, report และ foreground ใช้ Node CommonJS กับ ADB และ UIAutomator [device](../../../e2e/device.cjs) เลือก emulator-5554 และ package แยก release ใช้ content-desc, text หรือ resource-id และ tap ตาม bounds มี accessibilityLabel ภาษาไทยบางจุด ไม่พบ testID ใน src ข้อมูลจำลองใน fixtures คงที่ แต่สิทธิ์, state เดิม, ภาษา, layout และ service readiness มีผลต่อ run

[Coverage](../../../e2e/coverage.md) มี tabs, Back, history/replay, planning, settings, learning, simulator, release redirect และ lifecycle มีช่องว่าง valid road detail, RM-28–29, timed rehearsal และการเชื่อม GPS ถึง summary [Report](../../../e2e/report.md) บันทึกชุด blocked เก่า ขณะที่ [checkpoint](../progress.md) รายงานผลรวมข้ามรอบ 28 debug และสอง release ไม่ใช้เป็นผลปัจจุบัน

[Foreground](../../../e2e/foreground.cjs) ตรวจ AVD และ boot ก่อนใช้ reverse, launch, permission และ injected fix มีการเปลี่ยน setting และ force-stop จึงไม่รันกับข้อมูลเดิม [log](../p4-e2e.log) หยุดที่ find ก่อนเริ่ม scenario ด้วย null root และ status 137

## แผนหลังอนุมัติ

1. ใช้ AVD ทดสอบแยกและ package แยก ตรวจ boot, window, Metro, APK hash และสิทธิ์เดิมก่อนเริ่ม แยก infrastructure BLOCKED จาก assertion FAIL เก็บภาพและ log ที่กรองข้อมูลแล้ว
2. ใช้ selector คงที่กับปุ่มเริ่ม หยุด ขับต่อ ทิ้ง และ summary ตรวจ accessibility ควบคู่ ใช้ fixture และ clock เดิมสำหรับ parity และทดสอบ RM-15 แยกจาก engine
3. P4-03 ทดสอบ SQLite จริงกับข้อมูลจำลองก่อน fix แรก, write failure, corruption, restart, process death, restore ครั้งเดียว, finish/discard และตรวจแถวค้าง
4. P4-04–07 เมื่ออนุมัติ ใช้ injected coordinates เฉพาะ AVD แยก ทดสอบ denied, blocked, coarse, revoke, disabled, timeout, gap, lock, background, rapid start/stop และ late callback ตรวจ subscription, summary และทั้งสามธีม แยก physical consent
5. Phase 5 หลัง gate ทดสอบ migration, transaction rollback, history, replay, export/import และ deletion ด้วยฐานชั่วคราว ตรวจ release startup และ redirect ใน isolated package พร้อมรายงานแยก revision
