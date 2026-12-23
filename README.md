# Organization IT Support Chatbot (Static HTML / GitHub Pages)

Responsive Web Application สำหรับ Chatbot ถาม-ตอบปัญหาด้านเทคโนโลยีสารสนเทศและคอมพิวเตอร์ภายในองค์กร พัฒนาในรูปแบบ **Static HTML / CSS / JavaScript** เพื่อรองรับการ Deploy ขึ้น **GitHub Pages** ได้ทันทีโดยไม่ต้องมี Backend Server

## ฟีเจอร์หลัก
- **ไม่ต้อง Login** ใช้งานได้ทันทีทั้งบน Desktop, Tablet และ Smart Device (Mobile)
- **Strict IT Scope:** ตอบเฉพาะปัญหา IT และคอมพิวเตอร์ (ปฏิเสธเรื่องนอกขอบเขตอย่างสุภาพ)
- **ภาษาไทยเป็นหลัก** และรองรับภาษาอังกฤษ
- **Multi-turn Context:** จดจำบทสนทนาต่อเนื่องในเบราว์เซอร์ (`localStorage`)
- **หมวดหมู่ปัญหายอดฮิต:** ปุ่มทางลัดสำหรับ Wi-Fi, เครื่องพิมพ์, Windows, Email และความปลอดภัยไซเบอร์
- **แนบรูปภาพหน้าจอ Error:** รองรับการอัปโหลดหรือวาง (Ctrl+V) รูปภาพให้ Gemini AI ช่วยวิเคราะห์
- **Code Copy Button:** แสดงบล็อกคำสั่ง/โค้ดพร้อมปุ่มคัดลอกในคลิกเดียว
- **Feedback & Stats:** บันทึกผลประเมินและดูสถิติในหน้า `stats.html`
- **ติดต่อทีม IT:** ปุ่มและหน้าต่างแสดงช่องทางติดต่อทีม IT ขององค์กร

---

## การ Deploy ขึ้น GitHub Pages (`https://github.com/Seatee03/Chatbotfrist.git`)

1. อัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ขึ้น Repository `Seatee03/Chatbotfrist` (Branch `main`)
2. ไปที่หน้า Repository บน GitHub -> **Settings** -> **Pages**
3. ในหัวข้อ **Build and deployment** -> Source เลือก **Deploy from a branch** -> เลือก Branch `main` และโฟลเดอร์ `/ (root)` แล้วกด **Save**
4. รอสักครู่ เว็บไซต์จะพร้อมใช้งานที่ `https://seatee03.github.io/Chatbotfrist/`
5. เมื่อเปิดหน้าเว็บครั้งแรก ให้กดปุ่ม **⚙️ ตั้งค่า Gemini API Key** เพื่อกรอก API Key (ระบบจะบันทึกไว้ใน `localStorage` ของเบราว์เซอร์เท่านั้น ไม่ได้ฝัง Key ลงในโค้ดสาธารณะบน GitHub)

---

## การเปิดทดสอบในเครื่อง (Local Preview)
สามารถเปิดด้วย Python HTTP Server เพื่อทดสอบได้ทันที:
```powershell
python -m http.server 8000
```
แล้วเปิดเบราว์เซอร์ไปที่ `http://localhost:8000`
