# DrivePlus Car Rental

เว็บไซต์บริการเช่ารถยนต์ครบวงจร ทั่วไทย พร้อมระบบจองออนไลน์และชำระเงิน พัฒนาด้วย React, TypeScript, Tailwind CSS v4 และ Firebase (Firestore & Authentication)

## ฟีเจอร์หลัก
- **ค้นหาและคำนวณค่าเช่าอัตโนมัติ**: เลือกสาขารับ-คืนรถ (สนามบินสุวรรณภูมิ, ดอนเมือง, พระราม 9, เชียงใหม่, ภูเก็ต, พัทยา) วัน-เวลา และโค้ดส่วนลด (`DRIVE20` ลดสูงสุด 20%, `WELCOME10` ลด 10%)
- **แคตตาล็อกรถเช่าและตัวกรอง**: แยกประเภทรถเก๋ง, SUV, รถตู้ VIP และรถประหยัดน้ำมัน พร้อมดูสเปคและรายละเอียดมัดจำ
- **ระบบจองและชำระเงินออนไลน์ 3 ขั้นตอน**:
  - เลือกบริการเสริม (ประกัน SCDW, Child Seat, พนักงานขับรถ, Pocket Wi-Fi/GPS)
  - ยืนยันตัวตนผู้เช่าด้วย Google Sign-In และบันทึกข้อมูลใบขับขี่
  - ชำระเงินผ่าน Thai QR PromptPay, บัตรเครดิต/เดบิต หรือโอนผ่าน Mobile Banking พร้อมออกใบยืนยันการจองและ E-Receipt
- **การจองของฉันและระบบจัดการแอดมิน**: ตรวจสอบประวัติการจอง ยกเลิกการจอง และระบบจัดการสถานะสำหรับผู้ดูแลระบบ

## การติดตั้งและรันโปรเจกต์
```bash
npm install --legacy-peer-deps
npm run dev
```

## การ Build สำหรับ Production
```bash
npm run build
```

## การตั้งค่า Firebase
1. แก้ไขหรือเชื่อมต่อโปรเจกต์ Firebase ของคุณใน `firebase-applet-config.json`
2. ตรวจสอบกฎความปลอดภัยใน `firestore.rules` และ deploy ขึ้น Firebase Firestore
3. เพิ่มโดเมนของเว็บไซต์ใน Firebase Console → Authentication → Settings → Authorized domains
