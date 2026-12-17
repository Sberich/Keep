# Keep — Save it. Keep it. Find it.

Personal Visual Bookmark & Second Brain Web App สำหรับเก็บลิงก์ รูปภาพ วิดีโอ ไฟล์ โน้ต และ Checklist แทนการส่งเก็บไว้ในแชทตัวเอง

## จุดเด่น
- **Visual Masonry Boards:** บอร์ดแสดงภาพปก, Collage 2×2, วิดีโอพร้อมปุ่ม Play และเวลา, การ์ดไฟล์, Progress Bar และ Checklist ที่กดติ๊กได้จริง
- **Universal Save:** ลากไฟล์มาวาง, กด `Ctrl+V` วางลิงก์/รูป/ข้อความได้ทันที หรือใช้การ์ด `+ Add New Card`
- **Real-time Search (`Ctrl + K`):** ค้นหาภาษาไทยและอังกฤษได้ทันที พร้อม Command Palette
- **Cloudflare Full-Stack:** หน้าเว็บอยู่บน Cloudflare Pages และซิงก์ข้อมูลข้ามเครื่องฟรีด้วย Cloudflare Pages Functions + D1 (SQLite) พร้อม LocalStorage cache
- **Modular Data Layer:** แยก `Repository` adapter ไว้ ช่วงทดสอบใช้ Local Mode (`npm run dev:demo`) ได้ทันที และสลับไป Supabase/Firebase ภายหลังได้โดยไม่แก้ UI

## การรันในเครื่อง

```bash
npm install

# โหมดทดลองใช้งานในเครื่อง (ใช้ Mock Data + LocalStorage ไม่ต้องล็อกอิน)
npm run dev:demo

# โหมดทดสอบ Full-Stack คู่กับ Cloudflare D1 ในเครื่อง
npm run db:local
npm run db:seed:local
npm run build
# สร้างไฟล์ .dev.vars แล้วใส่ KEEP_PASSWORD=รหัสผ่านของคุณ
npm run cf:dev
```

## การทดสอบและ Build
```bash
npm test
npm run build
```

## การ Deploy ขึ้น GitHub + Cloudflare Pages
ดูคู่มือทีละขั้นตอนภาษาไทยได้ที่ [docs/DEPLOY.md](docs/DEPLOY.md)
