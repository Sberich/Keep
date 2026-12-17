# Keep — Personal Visual Bookmark & Second Brain (Design)

Status: APPROVED · 2026-12-17

## 1. เจตนา (Why)
ผู้ใช้มักส่งลิงก์/รูป/วิดีโอ/ไฟล์/โน้ตเข้า "แชทตัวเอง" แล้วลืมเปิด หาไม่เจอ ไม่เป็นหมวดหมู่
**Keep** คือที่เก็บส่วนตัวแบบภาพ (Visual Board) ที่ "เซฟได้ในวินาทีเดียว และหาเจอในวินาทีเดียว" ใช้ได้ทั้งมือถือและคอม ข้อมูลตรงกันทุกเครื่อง

## 2. เป้าหมาย / ไม่ใช่เป้าหมาย / ห้ามเป็น
- **Goals:** Universal Save (วางลิงก์/ข้อความ/รูป หรือลากไฟล์มาวาง) · บอร์ดแบบภาพพร้อม Checklist ติ๊กได้จริง · ค้นหา Real-time (`Ctrl+K`) · Quick Filters ตามประเภท · ซิงก์ข้ามเครื่องผ่าน Cloudflare D1 · Responsive
- **Non-goals (เฟสนี้):** แชร์บอร์ดให้คนอื่น/หลายผู้ใช้, แอปมือถือ native, AI สรุปเนื้อหา, Browser extension
- **Anti-goals:** หน้าตาเหมือน template AI (gradient ม่วงทั้งจอ, การ์ดเหมือนกันหมด, emoji เกลื่อน, ข้อความโฆษณาเกินจริง) · เซฟช้ากว่าการส่งเข้าแชท · ข้อมูลหาย

## 3. ข้อจำกัด
- ฟรีทั้งหมดบน Cloudflare (Pages + Pages Functions + D1)
- โค้ดอยู่บน GitHub, push แล้ว Cloudflare Pages build/deploy อัตโนมัติ (แก้ไฟล์ไหน อัปไฟล์นั้น)
- Stack: React + TypeScript + Vite + Tailwind CSS + Lucide Icons
- ฟอนต์: Noto Sans Thai (ไทย) + Inter (ละติน/ตัวเลข)

## 4. Approaches ที่พิจารณา
| แนวทาง | ข้อดี | ข้อแลกเปลี่ยน |
|---|---|---|
| A. Frontend + LocalStorage | เร็ว ง่าย ไม่ต้องตั้งค่า | ไม่ซิงก์ข้ามเครื่อง |
| **B. Cloudflare Full-stack (Pages + Functions + D1)** ✅ เลือก | ซิงก์ทุกเครื่อง, ฟรี, ที่เดียวจบ | ต้องมีล็อกอิน + ตั้งค่า D1 |
| C. Google Sheets + Apps Script | คุ้นเคย เปิดดูใน Sheet ได้ | ช้า (1–3 วิ/คำขอ), CORS/สิทธิ์ยุ่ง, ไฟล์จัดการยาก |

ผู้ใช้เลือก **B** — ไม่ต้องใช้ Google Sheets หรือ Apps Script

## 5. สถาปัตยกรรม
```
Browser (React SPA)
  ├─ cache ใน LocalStorage (เปิดเร็ว + ใช้ offline อ่านได้)
  └─ fetch /api/*  ──►  Cloudflare Pages Functions (TypeScript)
                          ├─ D1 (SQLite): boards, items, checklist
                          └─ R2 (ตัวเลือก): ไฟล์/รูปที่อัปโหลด
```
- **Data layer** ผ่าน interface `Repository` (มี `ApiRepository` และ `LocalRepository`) — สลับไป Supabase/Firebase ภายหลังได้โดยไม่แตะ UI
- **Optimistic UI:** ติ๊ก/สร้าง/ลบ อัปเดตจอทันที แล้วค่อยส่งไปเซิร์ฟเวอร์ (ถ้าล้มเหลว rollback + แจ้งเตือน)

### ตารางข้อมูล (D1)
- `boards` (id, title, icon, color, cover_url, status: active|archived|trashed, pinned, created_at, updated_at)
- `items` (id, board_id, type: link|image|video|file|note|task, title, url, content, thumb_url, file_key, size_bytes, done, position, created_at, updated_at, deleted_at)
  - Checklist = items ชนิด `task`
- Index: `items(board_id, position)`, `items(type)`, `boards(status)` — ประหยัดโควตา rows read
- ค้นหา: ฝั่ง client จาก cache (เร็ว real-time) + endpoint `/api/search?q=` (LIKE) สำรอง

### API
`GET/POST /api/boards`, `PATCH/DELETE /api/boards/:id`, `GET/POST /api/items`, `PATCH/DELETE /api/items/:id`, `POST /api/save` (Universal Save: ตรวจชนิดอัตโนมัติ + ดึง title/og:image ของลิงก์), `POST /api/upload` (ถ้าเปิด R2), `POST /api/login`, `GET /api/stats`

## 6. UI (ยึดรูป Reference เป็นหลัก)
- **Sidebar ซ้าย (≈240px):** โลโก้ Keep + tagline "Save it. Keep it. Find it.", ปุ่ม `+ New Board` (ม่วงทึบ), เมนู Home / My Boards / Archive / Trash, Quick Filters (All Items, Images, Videos, Files, Links, Tasks) พร้อมตัวเลขจำนวนจริง
- **Top bar:** ช่องค้นหากลาง (pill, glass) + ป้าย `Ctrl K`; กดแล้วเปิด Command Palette ผลลัพธ์ real-time จัดกลุ่มตามบอร์ด/ประเภท ใช้ลูกศร+Enter ได้
- **Hero banner:** ภาพทิวทัศน์ (โทนชมพู-ลาเวนเดอร์ ตามรูป), "Welcome back!" + "เก็บทุกสิ่งที่น่าสนใจ ไว้ในที่เดียว", ปุ่ม "สร้างบอร์ดใหม่", แผงสถิติแบบกระจก: Boards / Used / Completed / วงแหวน Storage %
- **Masonry board cards:** หัวการ์ด (ไอคอน+ชื่อ, "N items · Updated 2h ago", เมนู ⋯) → ปกภาพเดี่ยว / Collage 2×2 / วิดีโอพร้อมปุ่ม play+เวลา / ไฟล์ chip → Progress bar % → Checklist ติ๊กได้จริง → footer (pin/star)
- **การ์ด `+ Add New Card`:** เส้นประ, รองรับลากไฟล์มาวาง, `Ctrl+V` วางลิงก์/รูป/ข้อความ, หรือพิมพ์โน้ต แล้วเลือกบอร์ดปลายทาง
- **Mock data 6 บอร์ด** ตอนเปิดครั้งแรก: Game Dev Ideas, Travel Bucket List, Study & Learn, Work Project, Ideas & Inspiration, Media Collection (+ Personal Life)
- **Mobile:** Sidebar เป็น drawer, bottom bar (Home / Search / + Save / Boards), การ์ด 1 คอลัมน์, ปุ่ม Save ลอย
- **กันหน้าตาเหมือน AI:** ม่วงใช้เฉพาะจุดสำคัญ (ปุ่มหลัก, progress, state), พื้นหลังขาวอมลาเวนเดอร์จางๆ, การ์ดขนาดต่างกันตามเนื้อหาจริง, ใช้ภาพจริงแทน emoji, ตัวเลขใช้ Inter tabular, เงา/กระจกบางๆ ไม่เบลอเกินจำเป็น

### โลโก้ Keep
ตัว K ที่ "ก้าน" เป็นริบบิ้นบุ๊กมาร์ก (มีรอยบากด้านล่าง) + แขนขาโค้งมน + จุดประกายสีทอง = "ไอเดียที่ถูกเก็บไว้" บนสี่เหลี่ยมมุมมนไล่ม่วง `#8B5CF6 → #5B21B6`

## 7. ความปลอดภัย / ล็อกอิน
- ใช้คนเดียว: รหัสผ่านเดียวเก็บเป็น Cloudflare secret (`KEEP_PASSWORD`), login แล้วได้ cookie ลงลายเซ็น (HttpOnly, Secure, 30 วัน), ทุก `/api/*` ตรวจ cookie
- ไม่มีคีย์ลับในโค้ดฝั่งหน้าบ้าน/GitHub

## 8. Deploy
1. สร้าง repo GitHub `keep` → push
2. Cloudflare Dashboard → Pages → Connect to Git → build `npm run build`, output `dist`
3. สร้าง D1 `keep-db` → bind ชื่อ `DB` → รัน migration `schema.sql`
4. ตั้ง secret `KEEP_PASSWORD` (+ `SESSION_SECRET`)
5. ต่อจากนั้น: แก้ไฟล์ไหน commit/push ไฟล์นั้น → deploy อัตโนมัติ

## 9. ที่ปล่อยให้ผู้สร้างตัดสินใจ
โครงสร้างโฟลเดอร์, ชื่อ component, รายละเอียด animation, ภาพ mock (ใช้ภาพจาก Unsplash URL หรือสร้างภาพเอง)

## 10. การตัดสินใจ (ผู้ใช้ตอบ "โอเค" ต่อดีไซน์)
1. **ไฟล์/รูป (เฟส 1, ค่าเริ่มต้นของผู้สร้าง):** ไม่ใช้ R2 — รูปที่วาง/ลากมาจะย่อฝั่ง client เป็น WebP ≤ 1280px (~≤300 KB) เก็บเป็น data URL ใน D1; ไฟล์อื่น (PDF/ZIP ฯลฯ) เก็บเป็น metadata (ชื่อ, ขนาด) + ลิงก์ ถ้ามี; ไฟล์ > 1 MB ที่ไม่ใช่รูปจะแจ้งให้วางลิงก์แทน. `POST /api/upload` + R2 เป็นเฟส 2
2. **ล็อกอิน:** รหัสผ่านเดียว (ตามข้อ 7)
