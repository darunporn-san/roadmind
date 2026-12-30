# 08 · Skill Library · PARTIAL

ตรวจ definition ทั้งสิบจาก .agents/skills เทียบ [lookup](../../../.agents/skills/lookup.md) และ [ไฟล์](files.txt) หมายเลขเป็นข้อเสนอ SK-02 มี cross-reference จากห้า workflow ส่วน roster ต้นฉบับ BLOCKED หลักฐานด้านล่างยืนยันผลผลิตที่พบ ไม่ยืนยันการเรียก skill ระหว่าง Overnight

| ID | Definition และ output ที่ตรวจ | ช่องว่าง |
|---|---|---|
| 01 | phase-manager ตรวจ gate และลำดับ มี roadmap และ checkpoint | ขาดต้นทาง approval |
| 02 | context-loader อ่าน L0–L2 มี progress และ handoff | สถานะตาม source ล้าหลัง |
| 03 | repo-explorer ไล่ไฟล์และ symbol มี lookup | ไม่มี trace การเรียก |
| 04 | screen-flow-mapper เส้นทางและพารามิเตอร์ มี registry และ coverage | ไม่มี trace การเรียก |
| 05 | test-runner scope, outcome, failure มี log Jest | ขาด revision ของ baseline |
| 06 | build-doctor สภาพแวดล้อมและ build มี debug/release logs | ไม่มีหลักฐาน run ตรงกับ revision ปัจจุบันครบ |
| 07 | safe-bug-fixer ขอบเขตและ regression มี H05–07 | ไม่มี record ยืนยันการใช้ workflow |
| 08 | ui-validator คู่ภาพและ deviation มีดัชนี 39 | ขาดคู่ภาพหลัง GPS |
| 09 | handoff-manager ส่งต่อผลและ gate มี handoff | ยังระบุ in-memory |
| เพิ่มเติม | project-visual-tracker มี update.cjs, project-state.json และ docs/project | ไม่ยืนยันความสดหรือการเรียก updater |

PM ครอบคลุม phase, context, handoff และ dashboard มีความรับผิดชอบร่วมด้านสถานะและ gate ส่วน explorer กับ mapper ใช้ lookup ร่วมกัน test-runner, build-doctor และ bug-fixer ร่วมกันวิเคราะห์ failure UI validator ส่งหลักฐานให้ tracker ไม่พบ workflow ซ้ำทั้งชุด ดู F10
