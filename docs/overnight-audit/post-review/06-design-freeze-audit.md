# 06 · Design Freeze · UNVERIFIED

[Freeze](../../design-freeze.md) กำหนด layout, hierarchy, navigation, spacing, tokens, Thai typography, glass, maps, icons, radii และ Light/Dark/System พร้อมอนุญาตให้แทน mock ทีละส่วนโดยใช้ component เดิม บันทึกเหตุผลและตรวจหน้าที่ได้รับผลกระทบ [Baseline](../../screenshots/phase-2h-3/index.md) มีครบ 39 มุมมอง [RM-17](../RM-17-comparison.png) และ [RM-24](../RM-24-comparison.png) เป็นหลักฐานเสริมก่อนเชื่อม GPS

| พื้นที่ | ตรวจ source เทียบ baseline |
|---|---|
| RM-01 | [Home](../../../src/shared/components/DesignPreview.tsx) ปุ่มเริ่มขับรถเปลี่ยนจากเข้า Drive เป็นขอสิทธิ์ และเปลี่ยน label เมื่อมี session |
| RM-02/10 | [Active Trip](../../../src/shared/intelligence/ActiveTrip.tsx) ซ่อน marker และเส้นทางจำลองเมื่อ live เปลี่ยนสถานะและค่าระยะเวลา มีสาขา preview เดิม |
| RM-11 | [Summary](../../../src/shared/history/TripScreens.tsx) เพิ่ม id=gps แสดงสองค่า หรือไม่มีข้อมูล เมื่อเทียบกับ summary เดิม |
| ทุกหน้า | [TripState](../../../src/shared/intelligence/TripState.tsx) เพิ่ม modal ข้ามหน้าสำหรับ interruption, storage, permission และ settings ใช้ SurfaceCard, GlassButton, AppText และสีจาก theme มี onRequestClose |
| Shared | ไม่พบ diff ใน theme tokens เทียบ HEAD แต่ HEAD ไม่ใช่ snapshot อนุมัติ ตรวจความเท่ากันของสี ฟอนต์ spacing และสัดส่วนจริงไม่ได้ |

[ภาพ Android รอบนี้](settled.png) ยังไม่ถึงหน้า Home จึงไม่มีหลักฐานเปรียบเทียบระดับ pixel หรือยืนยัน Back, theme และ state ใหม่ ไม่มีหลักฐานเพียงพอให้ฟันธง redesign หรือรับรอง compliance ดู F03 และ F05
