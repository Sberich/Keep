# Keep UI/UX Design System & Playbook (`DESIGN.md`)

เอกสารสรุประบบออกแบบ **UI / UX** ของเว็บแอป **Keep** (ธีม **Matcha Berry**) สำหรับให้ AI Agent หรือนักพัฒนานำไปเรียนรู้และประยุกต์ใช้กับโปรเจกต์อื่นได้ทันที

---

## 1. หลักการออกแบบ (Anti-AI Visual Philosophy)

- **Clean, Warm, Calm:** พื้นหลังครีมนมข้าวโอ๊ต (`#F7F8F3`) ตัดกับการ์ดสีขาวขอบบาง (`#E4E8DC`) ไม่ใช้สีขาวจ้าแบนๆ หรือเงาดำทึบ
- **Color Restraint:** ใช้สีเขียวมัจฉะ (`#4A6B41`) สำหรับปุ่มหลัก / แถบเมนู / Progress Bar และใช้สีชมพูเบอร์รี่ (`#C44569`) เฉพาะจุดเน้น เช่น ปุ่ม `Quick Save`, รายการที่ติ๊กเสร็จ, ตัวกรองที่เลือกอยู่, และวงแหวน Storage
- **No AI Clichés:**
  - ไม่ใช้ gradient ม่วง-นีออนทั่วหน้าจอ
  - ไม่ใช้ emoji แทนระบบไอคอน — ใช้ **Lucide Icons** (`strokeWidth: 1.8–2.4`) ชุดเดียวกันทั้งหมด
  - ไม่ใส่กล่องโฆษณาปลอม (เช่น "Upgrade to Pro") ในแอปใช้งานส่วนตัว
  - ไม่ใส่ kicker/eyebrow เล็กๆ เหนือหัวข้อหลัก
  - ใช้ขนาดการ์ดที่หลากหลายตามเนื้อหาจริง (CSS Masonry) แทนตารางการ์ดขนาดเท่ากันหมด
- **Browser Chrome Polish:** ตกแต่ง `::selection`, `caret-color`, `:focus-visible`, custom scrollbar และรองรับ `prefers-reduced-motion`

---

## 2. ชุดสี (Matcha Berry Palette — Tailwind CSS v4)

```css
@theme {
  /* Primary — Ceremonial Matcha */
  --color-matcha-50: #F4F7F0;
  --color-matcha-100: #EAF1E4;
  --color-matcha-200: #D4E2C8;
  --color-matcha-500: #5D8252;
  --color-matcha-600: #4A6B41;
  --color-matcha-700: #3B5733;
  --color-matcha-800: #2D4527;

  /* Accent — Wild Berry */
  --color-berry-50: #FDF3F6;
  --color-berry-100: #FCEBF0;
  --color-berry-200: #F3C5D3;
  --color-berry-500: #D65378;
  --color-berry-600: #C44569;
  --color-berry-700: #A33353;

  /* Surfaces & Ink */
  /* Canvas: #F7F8F3 | Card: #FFFFFF | Subtle surface: #FAFBF7 */
  /* Border: #E4E8DC / #DDE4D4 | Primary ink: #1D261C */
  /* Secondary ink: #4F5D4D / #5D6B5A | Muted ink: #6E7C6B / #7B8877 */

  --font-sans: "Inter", "Noto Sans Thai", system-ui, -apple-system, sans-serif;
}
```

### กฎการใช้สีข้อความและเส้นขอบ
- **เงา (Soft tinted shadow):** `shadow-[0_2px_10px_-2px_rgba(45,69,39,0.06)]` และยกขึ้นเมื่อ hover `shadow-[0_14px_28px_-12px_rgba(45,69,39,0.16)]`
- **Active State:**
  - Sidebar nav: พื้น `#EAF1E4`, ตัวอักษร `#2D4527`, ไอคอน `#4A6B41`
  - Quick Filter: พื้น `#FCEBF0`, ตัวอักษร `#A33353`, ไอคอน `#C44569`
  - Mobile Bottom Nav: แถบพื้นหลัง `#EAF1E4` + ขีดบาร์ด้านบนหนา `3px` สี `#4A6B41` + ไอคอน/ข้อความหนาขึ้น + `aria-current="page"`

---

## 3. ฟอนต์และตัวเลข (Typography)

- **ฟอนต์คู่ไทย-อังกฤษ:** `Inter` (ตัวเลข/ละติน) + `Noto Sans Thai` (ภาษาไทย) โหลดน้ำหนัก `400, 500, 600, 700`
- **บังคับใช้ `tabular-nums`** กับตัวเลขทุกจุดที่เปลี่ยนค่าหรือเรียงกัน: จำนวนบอร์ด, พื้นที่ที่ใช้, เปอร์เซ็นต์ Progress Bar, ตัวนับ Quick Filters, และเวลา (`2h ago`)
- **ความสูงบรรทัดโน้ต:** ใช้ `leading-relaxed` (`1.625`) และ `whitespace-pre-wrap break-words` เพื่อรักษารูปแบบการขึ้นบรรทัดใหม่จากต้นฉบับ

---

## 4. โครงสร้าง Layout (Desktop & Mobile)

### Desktop (`≥ 1024px`)
- **Sidebar ซ้าย (`248px`, `sticky top-0 h-screen`):**
  1. โลโก้ SVG + ชื่อแอปแบบคลีน (ไม่รกคำโปรย)
  2. ปุ่ม CTA หลัก `+ New Board` (สี `#4A6B41` เต็มความกว้าง)
  3. เมนูหลัก (`Home`, `My Boards`, `Archive`, `Trash`)
  4. `Quick Filters` แยกตามประเภทพร้อมตัวเลขจำนวนจริงด้านขวา
  5. การ์ดสถานะด้านล่าง: แสดงโหมด (`Local Mode` / `Cloudflare D1`), ปุ่ม `Export / Import`, ปุ่มติดตั้งแอป (เมื่อรองรับ), และปุ่มออกจากระบบ
- **Top Bar (`sticky top-0`, glass `backdrop-blur-md`):**
  - ช่องค้นหาทรง pill (`rounded-full`) + ป้ายคีย์ลัด `Ctrl + K` (ซ่อนป้ายบนมือถือเพื่อไม่ให้ตัดข้อความ placeholder)
  - ปุ่ม `+ Quick Save` สีเบอร์รี่อ่อนด้านขวา
- **Main Canvas (`max-w-[1440px]`):**
  - Hero Banner (ภาพประกอบพาสเทลเฉพาะ + gradient ด้านซ้ายเพื่อให้อ่านตัวหนังสือขาวชัด) + การ์ดสถิติแบบกระจก (`bg-white/88 backdrop-blur-md`)
  - พื้นที่การ์ดแบบ **CSS Masonry** (`columns-1 sm:columns-2 xl:columns-3 2xl:columns-4`, `break-inside-avoid`)

### Mobile (`< 1024px`)
- Sidebar พับเป็น **Drawer** เลื่อนออกด้านซ้ายจากปุ่ม `☰`
- **Hero Stats แถวเดียว (`grid-cols-4`):** แสดง `Boards | Used | Done | Storage %` ในแถวเดียวกะทัดรัด ประหยัดพื้นที่เลื่อนหน้าจอ
- **Bottom Navigation Bar (`fixed bottom-0`):** 4 ปุ่ม (`Home`, `Search`, `Save`, `Boards`) พร้อม `pb-[max(0.5rem,env(safe-area-inset-bottom))]` และมีแถบสถานะชัดเจนว่าอยู่หน้าไหน

---

## 5. แพตเทิร์น Component สำคัญ

### 5.1 Board Cover & Rich Preview (`BoardCover`)
เลือกแสดงหน้าปกอัตโนมัติตามเนื้อหาในบอร์ด (เรียงตามความสำคัญ):
1. **Mixed Media + File:** วิดีโอ/รูปคู่กับการ์ดไฟล์ + รูปเสริมด้านล่าง
2. **Image Collage (≥ 2 รูป):** กริด 2×2 (ถ้ามี 3 รูปให้รูปแรก `row-span-2`; ถ้าเกิน 4 รูปแสดง `+N` overlay)
3. **Featured Video:** ภาพปก + ปุ่ม Play ตรงกลาง + ระยะเวลา + แถบ Favicon/ชื่อ/โดเมน
4. **Single Cover Image:** ภาพปกบอร์ด + overlay ข้อความลิงก์เด่นด้านล่าง
5. **Rich Link Preview Card (Messenger/Notion style):** Thumbnail + Favicon + ชื่อเรื่อง (2 บรรทัด) + คำอธิบายย่อ + ชื่อโดเมน
6. **File-only Card:** การ์ดไอคอนไฟล์ + ชื่อ + ขนาดไฟล์

### 5.2 Board Detail Drawer (`BoardDetail`)
- เปิดเป็น Slide-over Drawer ด้านขวา (`max-w-xl`) พร้อม:
  - มือถือมี **ปุ่มลูกศร `←` มุมซ้ายบน** และรองรับการ **ปัดซ้าย/ขวาเพื่อปิด**
  - **ปุ่มสลับเรียงลำดับ `ใหม่ → เก่า` / `เก่า → ใหม่`** (จำค่าใน `localStorage`)
  - **ช่องเพิ่มรายการแบบ `<textarea>`** (รักษาการขึ้นบรรทัดใหม่เวลาวางข้อความยาว; `Enter` ส่งถ้าเป็นบรรทัดเดียว, `Shift+Enter` ขึ้นบรรทัดใหม่, `Ctrl/⌘+Enter` เพื่อส่งหลายบรรทัด)
  - **In-board Type Filter Chips:** แสดงเฉพาะเมื่อบอร์ดมี ≥ 2 ประเภทพร้อมตัวเลขจำนวน
  - **Thumbnail ขนาดอ่านง่าย:** `h-20 w-24 sm:w-28` (`96×80 px` มือถือ / `112×80 px` คอม)
  - **Note Display:** ตัดบรรทัดแรกที่ซ้ำกับ `title` ออก + `whitespace-pre-wrap` + ปุ่ม `ดูเพิ่มเติม / ย่อข้อความ` เมื่อยาวเกิน 6 บรรทัดหรือ 320 ตัวอักษร + ปุ่ม `คัดลอกข้อความ`
  - **Item Actions:** ปุ่มคัดลอกลิงก์ (ขึ้นสถานะ `คัดลอกแล้ว`), ปุ่มแก้ไขชื่อ/เนื้อหา + **ย้ายข้ามบอร์ด**, ปุ่มลบ, และปุ่ม **`ดาวน์โหลดไฟล์`** สำหรับไฟล์ที่เก็บแบบ inline
  - **Trashed Read-only Mode:** ถ้าบอร์ดอยู่ในถังขยะ ให้ซ่อนฟอร์มเพิ่มและปิดปุ่มแก้ไข/ลบ/ติ๊ก

### 5.3 Universal Save & Command Palette
- **`AddCard` (Dashed Dropzone):** รองรับคลิกเพื่อพิมพ์, ลากไฟล์มาวาง (`Drag & Drop`), และวางจากคลิปบอร์ด (`Ctrl+V`)
- **`SaveDialog`:** ไม่ล้างข้อความหรือปิดหน้าต่างถ้าการบันทึกล้มเหลว; รีเซ็ต `fileInput.value = ''` ทุกครั้งก่อน early return
- **`CommandPalette` (`Ctrl + K` หรือ `/`):** ค้นหาภาษาไทย/อังกฤษแบบ real-time (NFC-normalized, multi-token AND), แยกหัวข้อกลุ่ม `Boards` / `Items`, รองรับ `↑ ↓ Enter Esc`, และ clamp `activeIdx` เมื่อผลลัพธ์ลดลง

---

## 6. Mobile PWA & Native-like Navigation

- **Manifest (`public/manifest.webmanifest`):**
  - ใช้ `"display": "standalone"` (ไม่ใส่ `minimal-ui` เพื่อให้เปิดเต็มจอไร้แถบ URL)
  - ตั้ง `"theme_color": "#F7F8F3"` และ `"background_color": "#F7F8F3"` กลืนกับพื้นหลังแอป
  - **ต้องมีไอคอน PNG แท้ 2 ขนาด (`192×192`, `512×512`)** ทั้ง `any` และ `maskable` + `<link rel="apple-touch-icon">`
- **Minimal Service Worker (`public/sw.js`):**
  - Pass-through `GET` (ไม่แตะ `/api/*`) เพื่อให้ Android Chrome ยอมรับติดตั้งเป็นแอป PWA เต็มจอ
- **ปุ่มติดตั้งแอปใน UI (`useInstallPrompt`):** ดักจับ `beforeinstallprompt` แล้วแสดงปุ่ม `"ติดตั้งแอปเต็มจอ"` ในเมนู
- **Hardware / Gesture Back Support (`useBackNavigation`):**
  - Push entry ลง `window.history` เมื่อเปิด modal/drawer หรือสลับออกจากหน้า `Home`
  - ดัก `popstate` เพื่อปิดหน้าต่างบนสุดแทนการเด้งออกจากแอป
  - จัดลำดับปิด `Escape` จากบนสุดลงล่าง (`palette` → `save` → `newBoard` → `boardDetail` → `mobileMenu`)

---

## 7. Accessibility & State Resilience Checklist

- [ ] ทุกปุ่มที่เป็นไอคอนอย่างเดียวต้องมี `aria-label` ที่สื่อความหมายชัดเจน
- [ ] การ์ดที่คลิกได้ต้องรองรับคีย์บอร์ด (`tabIndex={0}`, `Enter`/`Space`)
- [ ] เมนู dropdown มี `aria-haspopup="menu"`, `aria-expanded` และปิดด้วย `Escape`
- [ ] Global `paste` / `/` listeners ต้องข้าม `<input>`, `<textarea>`, `<select>`, `contentEditable` และตอนที่เปิด modal อยู่
- [ ] ใช้ `prefers-reduced-motion` ปิด/ลด animation เมื่อผู้ใช้ตั้งค่าระบบไว้
- [ ] Dialog / Form ห้ามปิดหรือล้างข้อมูลหาก API คืนค่าล้มเหลว

---

## 8. ตัวอย่าง Prompt สำหรับนำไปใช้กับโปรเจกต์ใหม่

```text
ใช้ระบบออกแบบ UI/UX จากไฟล์ DESIGN.md (สไตล์ Matcha Berry แบบ Anti-AI)
- โทนสีพื้นครีมนมข้าวโอ๊ต (#F7F8F3) + เขียวมัจฉะ (#4A6B41) + เบอร์รี่ (#C44569)
- ฟอนต์ Inter + Noto Sans Thai พร้อม tabular-nums ทุกตัวเลข
- Desktop: Sidebar 248px + Sticky TopBar (Ctrl+K) + Hero Stats + Masonry
- Mobile: Single-row Hero stats (4 ช่อง) + Bottom Nav บอกหน้าปัจจุบันชัดเจน + Back navigation (popstate) + PWA standalone (PNG 192/512 + sw.js)
- ตรวจสอบหน้าเว็บจริงทั้งขนาด 1440px และ 390px ไม่มี horizontal overflow และ 0 console errors
```
