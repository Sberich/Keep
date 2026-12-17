# คู่มือ Deploy Keep ขึ้น GitHub + Cloudflare Pages + D1 (ฟรีทั้งหมด)

วิธีนี้ทำให้คุณ **แก้ไฟล์ไหนก็ push ไฟล์นั้นขึ้น GitHub** แล้ว Cloudflare Pages จะ Build และอัปเดตหน้าเว็บให้อัตโนมัติ

---

## ขั้นตอนที่ 1: อัปโค้ดขึ้น GitHub

1. เข้า [github.com/new](https://github.com/new) สร้าง Repository ใหม่ชื่อ `keep` (เลือก Private ได้เลย) — **ไม่ต้องติ๊ก Add README**
2. เปิด PowerShell ในโฟลเดอร์ `d:\Code\keep` แล้วรัน:

```powershell
git remote add origin https://github.com/<ชื่อผู้ใช้ของคุณ>/keep.git
git push -u origin main
```

---

## ขั้นตอนที่ 2: สร้างฐานข้อมูล Cloudflare D1

1. เข้า [Cloudflare Dashboard](https://dash.cloudflare.com/) → เมนูซ้ายเลือก **Storage & Databases** → **D1 SQL Database**
2. กด **Create** ตั้งชื่อฐานข้อมูลว่า `keep-db` แล้วกดสร้าง
3. คัดลอก **Database ID** ที่ได้ มาแทนที่ในไฟล์ `wrangler.toml` บรรทัด:
   ```toml
   database_id = "ใส่-database-id-ของคุณที่นี่"
   ```
4. สร้างตาราง (Schema) และข้อมูลตัวอย่างเริ่มต้น (เลือกได้ว่าจะใส่ข้อมูลตัวอย่างหรือไม่):
   - **วิธีง่ายผ่านหน้าเว็บ Cloudflare:** เข้าฐานข้อมูล `keep-db` → แท็บ **Console** → ก๊อปปี้โค้ดในไฟล์ `db/schema.sql` ไปวางแล้วกด Execute (ถ้าอยากได้ 7 บอร์ดตัวอย่าง ให้รัน `db/seed.sql` ตามด้วย)
   - **หรือผ่านคำสั่ง:**
     ```powershell
     npx wrangler login
     npm run db:remote
     # (ไม่บังคับ) ใส่ข้อมูลตัวอย่าง 7 บอร์ด:
     npx wrangler d1 execute keep-db --remote --file=db/seed.sql
     ```

---

## ขั้นตอนที่ 3: เชื่อม GitHub กับ Cloudflare Pages

1. ใน Cloudflare Dashboard → **Workers & Pages** → **Create** → แท็บ **Pages** → **Connect to Git**
2. เลือก Repository `keep` ของคุณ
3. ตั้งค่า Build:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. กด **Save and Deploy**

---

## ขั้นตอนที่ 4: ผูก D1 และตั้งรหัสผ่านส่วนตัว (ทำครั้งเดียว)

1. เข้าโปรเจกต์ `keep` ใน Cloudflare Pages → แท็บ **Settings**
2. ไปที่ **Bindings** → กด **Add** → เลือก **D1 database**:
   - **Variable name:** `DB` *(ต้องเป็นตัวพิมพ์ใหญ่ `DB` ตรงกัน)*
   - **D1 database:** เลือก `keep-db`
3. ไปที่ **Variables and Secrets** → กด **Add** → เลือก **Secret** (เข้ารหัส):
   - `KEEP_PASSWORD` = รหัสผ่านส่วนตัวที่คุณต้องการใช้ล็อกอิน
   - `SESSION_SECRET` = ข้อความสุ่มยาวๆ (เช่น 32 ตัวอักษรขึ้นไป)
4. กลับไปที่แท็บ **Deployments** แล้วกด **Retry deployment** 1 ครั้งเพื่อให้ค่า Binding และ Secret มีผล

---

## การอัปเดตเว็บในอนาคต (แก้ไฟล์ไหน อัปไฟล์นั้น)

ทุกครั้งที่คุณแก้ไขไฟล์ใน `d:\Code\keep`:
```powershell
git add <ชื่อไฟล์ที่แก้>
git commit -m "อธิบายสิ่งที่แก้"
git push
```
Cloudflare Pages จะ Build และ Deploy หน้าเว็บให้อัตโนมัติภายใน ~30 วินาที
