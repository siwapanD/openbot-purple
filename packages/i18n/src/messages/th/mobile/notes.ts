import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "โน้ต",
  "mobile.notes.search": "ค้นหาโน้ต",
  "mobile.notes.empty.title": "ยังไม่มีโน้ต",
  "mobile.notes.empty.text": "เอเจนต์จะจดสิ่งที่รู้ไว้ที่นี่ และลิงก์ถึงกันด้วย [[ชื่อโน้ต]] เอเจนต์ทุกตัวบนเซิร์ฟเวอร์นี้อ่านและแก้โน้ตเหล่านี้ได้",
  "mobile.notes.noMatch": "ไม่พบโน้ตที่ตรงกับคำค้น",
  "mobile.notes.backlinks": "โน้ตที่ลิงก์มาที่นี่",
  "mobile.notes.truncated": "แสดงเฉพาะโน้ตล่าสุด",
  "mobile.notes.cut": "โน้ตนี้ยาวเกินกว่าจะแสดงได้ทั้งหมด",
  "mobile.notes.error.list": "โหลดโน้ตไม่สำเร็จ",
  "mobile.notes.error.read": "เปิดโน้ตไม่สำเร็จ",
  "mobile.notes.new": "โน้ตใหม่",
  "mobile.notes.name": "ชื่อโน้ต",
  "mobile.notes.body": "เนื้อหาโน้ต",
  "mobile.notes.linkHint": "ลิงก์ไปโน้ตอื่นด้วย [[ชื่อโน้ต]]",
  "mobile.notes.graph": "แผนภาพ",
  "mobile.notes.graphLabel": "แผนภาพของโน้ตที่ลิงก์ถึงกัน",
  "mobile.notes.fit": "แสดงโน้ตทั้งหมด",
  "mobile.notes.error.save": "บันทึกโน้ตไม่สำเร็จ",
  "mobile.notes.offline": "เชื่อมต่อเซิร์ฟเวอร์นี้เพื่อดูโน้ต",
  "mobile.notes.links": "ลิงก์ไปที่",
} as const satisfies PartialTranslation<typeof source>;
