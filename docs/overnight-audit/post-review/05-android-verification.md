# 05 · Android · BLOCKED

ตรวจ emulator-5554 ผ่าน SDK ADB หลัง daemon ใน sandbox เปิดไม่สำเร็จ ใช้ package com.roadmind.app เดิม ไม่ติดตั้ง APK ไม่ล้างข้อมูล ไม่เปิดสิทธิ์หรือส่งพิกัด ไม่ใช้ force-stop

| ขั้น | ผล |
|---|---|
| สภาพเริ่มต้น | Debug มี ALLOW_BACKUP ไม่มีรายการสิทธิ์ location พบ MainActivity แต่ UIAutomator คืน null root [ภาพ](initial.png) |
| Startup | am start ส่ง intent ไป activity ที่เปิดอยู่ เห็น [download](launch.png), [splash](current.png) แล้ว [หน้าว่าง](settled.png) |
| เปิดกลับ | Home ของ Android แล้วเปิด MainActivity อีกครั้งได้ Status ok แต่ [ภาพ](reopen.png) ยังเป็น splash และ ADB offline |
| ระหว่างตรวจ | package เปลี่ยนภายนอก audit เวลา 09:12:57 ตาม dumpsys และ exit-info PACKAGE UPDATED รายการ fine/coarse เพิ่มขึ้น ทั้งคู่ granted=false ไม่มี ALLOW_BACKUP |
| Runtime | crash buffer เวลา 09:19:31 พบ SystemUIService timeout 10 วินาที มีช่วง offline และ window/package service หาย แม้ ADB กลับเป็น device ไม่พบหลักฐานพอระบุว่า RoadMind crash หรือยืนยัน crash-free |
| Tabs และ navigation | UNVERIFIED ทั้ง 5 แท็บ, Back, interaction, theme, simulator Start/Pause/Reset และ tracking เพราะไม่มีหน้าพร้อมใช้งาน |
| Restart | UNVERIFIED สำหรับ process death และ durable recovery มีเพียงการเปิดกลับและผล unit |
| Release | UNVERIFIED ไม่มี isolated package ในรายการเริ่มต้น ไม่แทนที่ debug หรือแก้ signing ตรวจ redirect ระดับ JS แยก |

[บันทึก foreground เดิม](../p4-e2e.log) มี null root เช่นกัน [E2E](../../../e2e/report.md) และ [ภาพเดิม](../../screenshots/phase-2h-3/index.md) เป็นหลักฐานคนละ revision การทดสอบภาคสนามและ GPS จริงอยู่นอกการตรวจ
