export type VehicleCategory = 'eco' | 'sedan' | 'suv' | 'van';

export type AddonId = 'scdw' | 'child_seat' | 'chauffeur' | 'wifi_gps';

export type PaymentMethod = 'promptpay' | 'credit_card' | 'bank_transfer';

export type BookingStatus = 'confirmed' | 'active' | 'completed' | 'cancelled';

export type PaymentStatus = 'paid' | 'pending_verification' | 'refunded';

export interface Vehicle {
  id: string;
  name: string;
  subtitle: string;
  category: VehicleCategory;
  categoryLabel: string;
  kicker: string;
  dailyRate: number;
  originalRate: number;
  seats: number;
  luggage: number;
  transmission: string;
  fuelType: string;
  engine: string;
  fuelEfficiency: string;
  image: string;
  features: string[];
  description: string;
  depositAmount: number;
  popular?: boolean;
}

export interface AddonOption {
  id: AddonId;
  name: string;
  description: string;
  dailyPrice: number;
}

export interface BranchLocation {
  id: string;
  name: string;
  region: string;
  hours: string;
}

export interface PromoOffer {
  code: string;
  label: string;
  description: string;
  minDays: number;
  discountPercent: number;
}

export interface BookingRecord {
  id?: string;
  bookingCode: string;
  userId: string;
  vehicleId: string;
  vehicleName: string;
  vehicleCategory: VehicleCategory;
  dailyRate: number;
  pickupLocation: string;
  returnLocation: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  rentalDays: number;
  addons: AddonId[];
  addonsTotal: number;
  promoCode: string;
  discountAmount: number;
  baseTotal: number;
  totalAmount: number;
  renterName: string;
  renterPhone: string;
  renterEmail: string;
  licenseNumber: string;
  flightNumber: string;
  notes: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef: string;
  cardLast4: string;
  status: BookingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const BRANCH_LOCATIONS: BranchLocation[] = [
  {
    id: 'bkk-suvarnabhumi',
    name: 'กรุงเทพฯ — สนามบินสุวรรณภูมิ (BKK)',
    region: 'ภาคกลาง',
    hours: 'เปิดบริการ 24 ชั่วโมง (ประตู 4 ชั้น 2)',
  },
  {
    id: 'bkk-donmueang',
    name: 'กรุงเทพฯ — สนามบินดอนเมือง (DMK)',
    region: 'ภาคกลาง',
    hours: 'เปิดบริการ 24 ชั่วโมง (Terminal 1 & 2)',
  },
  {
    id: 'bkk-rama9',
    name: 'กรุงเทพฯ — สำนักงานใหญ่ พระราม 9',
    region: 'ภาคกลาง',
    hours: '07:00 – 22:00 น. (บริการส่งรถถึงที่พัก)',
  },
  {
    id: 'cnx-airport',
    name: 'เชียงใหม่ — สนามบินนานาชาติเชียงใหม่ (CNX)',
    region: 'ภาคเหนือ',
    hours: '06:00 – 23:00 น.',
  },
  {
    id: 'hkt-airport',
    name: 'ภูเก็ต — สนามบินนานาชาติภูเก็ต (HKT)',
    region: 'ภาคใต้',
    hours: 'เปิดบริการ 24 ชั่วโมง',
  },
  {
    id: 'pty-central',
    name: 'พัทยา — ชลบุรี (เซ็นทรัล พัทยา)',
    region: 'ภาคตะวันออก',
    hours: '08:00 – 21:00 น.',
  },
];

export const VEHICLES: Vehicle[] = [
  {
    id: 'toyota-altis',
    name: 'Toyota Altis',
    subtitle: '1.8 Sport Hybrid · เก๋งขนาดกลาง',
    category: 'sedan',
    categoryLabel: 'รถเก๋ง',
    kicker: 'ยอดนิยมอันดับ 1',
    dailyRate: 1200,
    originalRate: 1500,
    seats: 5,
    luggage: 3,
    transmission: 'อัตโนมัติ CVT',
    fuelType: 'เบนซิน / E20',
    engine: '1.8L',
    fuelEfficiency: '17.5 กม./ลิตร',
    image: '/src/assets/images/car_toyota_altis_1797213729889.jpg',
    features: [
      'หน้าจอสัมผัส Apple CarPlay / Android Auto',
      'กล้องมองหลังพร้อมเซ็นเซอร์กะระยะ',
      'ระบบควบคุมความเร็วอัตโนมัติ Cruise Control',
      'ประกันภัยชั้น 1 พื้นฐานรวมในค่าเช่า',
    ],
    description:
      'ซีดานยอดนิยมขับนุ่มสบาย ประหยัดน้ำมัน เหมาะทั้งเดินทางธุรกิจในกรุงเทพฯ และทริปต่างจังหวัดระยะไกล',
    depositAmount: 3000,
    popular: true,
  },
  {
    id: 'toyota-fortuner',
    name: 'Toyota Fortuner',
    subtitle: '2.4 Leader · SUV 7 ที่นั่ง',
    category: 'suv',
    categoryLabel: 'รถครอบครัว SUV',
    kicker: 'เหมาะสำหรับครอบครัว',
    dailyRate: 2500,
    originalRate: 3000,
    seats: 7,
    luggage: 5,
    transmission: 'อัตโนมัติ 6 สปีด',
    fuelType: 'ดีเซล B7',
    engine: '2.4L Turbo',
    fuelEfficiency: '14.2 กม./ลิตร',
    image: '/src/assets/images/car_toyota_fortuner_1797213730927.jpg',
    features: [
      'ห้องโดยสาร 7 ที่นั่ง พร้อมแอร์หลังทุกแถว',
      'ช่วงล่างนุ่มหนึบ ลุยได้ทุกเส้นทางทั่วไทย',
      'ประตูท้ายเปิด-ปิดไฟฟ้าและกล้องรอบคัน 360°',
      'ถุงลมนิรภัย 7 ตำแหน่งและระบบช่วยลงทางลาดชัน',
    ],
    description:
      'รถ SUV 7 ที่นั่งสมรรถนะสูง รองรับสัมภาระและครอบครัวได้อย่างสะดวกสบาย ทั้งเส้นทางขึ้นเขาภาคเหนือและทะเลภาคใต้',
    depositAmount: 5000,
    popular: true,
  },
  {
    id: 'honda-civic',
    name: 'Honda Civic',
    subtitle: '1.5 VTEC Turbo EL+ · สปอร์ตซีดาน',
    category: 'sedan',
    categoryLabel: 'รถเก๋ง',
    kicker: 'สมรรถนะสปอร์ต',
    dailyRate: 1800,
    originalRate: 2200,
    seats: 5,
    luggage: 3,
    transmission: 'อัตโนมัติ CVT',
    fuelType: 'เบนซิน E85',
    engine: '1.5L Turbo',
    fuelEfficiency: '16.8 กม./ลิตร',
    image: '/src/assets/images/car_honda_civic_1797213730412.jpg',
    features: [
      'ระบบความปลอดภัย Honda SENSING เต็มรูปแบบ',
      'เครื่องยนต์เทอร์โบ 178 แรงม้า อัตราเร่งทันใจ',
      'เบาะหนังแท้ปรับไฟฟ้าพร้อมแท่นชาร์จไร้สาย',
      'เชื่อมต่อ Apple CarPlay แบบไร้สาย',
    ],
    description:
      'ดีไซน์พรีเมียมโฉบเฉี่ยว พร้อมเทคโนโลยีช่วยเหลือผู้ขับขี่ครบครัน สำหรับผู้ที่ต้องการความคล่องตัวและภาพลักษณ์เหนือระดับ',
    depositAmount: 5000,
    popular: true,
  },
  {
    id: 'toyota-commuter',
    name: 'Toyota Commuter',
    subtitle: '2.8 High-Roof VIP · รถตู้ 12 ที่นั่ง',
    category: 'van',
    categoryLabel: 'รถตู้ VIP',
    kicker: 'เดินทางเป็นหมู่คณะ',
    dailyRate: 2800,
    originalRate: 3400,
    seats: 12,
    luggage: 10,
    transmission: 'อัตโนมัติ 6 สปีด',
    fuelType: 'ดีเซล B7',
    engine: '2.8L Turbo',
    fuelEfficiency: '11.5 กม./ลิตร',
    image: '/src/assets/images/car_toyota_commuter_1797213729799.jpg',
    features: [
      'ห้องโดยสารหลังคาสูง กว้างขวาง 12 ที่นั่ง',
      'เบาะปรับเอนสบายพร้อมช่องชาร์จ USB ทุกที่นั่ง',
      'รองรับทั้งเช่าขับเองและเพิ่มบริการคนขับมืออาชีพ',
      'ตรวจเช็กช่วงล่างและเบรกก่อนส่งมอบทุกคัน',
    ],
    description:
      'รถตู้โดยสารขนาดใหญ่สำหรับทริปครอบครัวใหญ่ งานสัมมนาองค์กร หรือรับส่งคณะเดินทางจากสนามบินทั่วประเทศ',
    depositAmount: 5000,
    popular: true,
  },
  {
    id: 'toyota-yaris-ativ',
    name: 'Toyota Yaris Ativ',
    subtitle: '1.2 Smart · Eco Car ประหยัดน้ำมัน',
    category: 'eco',
    categoryLabel: 'รถประหยัดน้ำมัน',
    kicker: 'คุ้มค่าที่สุด',
    dailyRate: 950,
    originalRate: 1200,
    seats: 5,
    luggage: 2,
    transmission: 'อัตโนมัติ Super CVT-i',
    fuelType: 'เบนซิน 91/95',
    engine: '1.2L',
    fuelEfficiency: '23.3 กม./ลิตร',
    image: '/src/assets/images/car_toyota_yaris_ativ_1797213729233.jpg',
    features: [
      'ประหยัดน้ำมันสูงสุด 23.3 กม./ลิตร',
      'พวงมาลัยเบา ขับขี่คล่องตัวในเมืองและซอยแคบ',
      'กล้องบันทึกภาพหน้ารถและหน้าจอ 9 นิ้ว',
      'เบรกมือไฟฟ้าพร้อม Auto Brake Hold',
    ],
    description:
      'รถเก๋งขนาดคล่องตัว ประหยัดน้ำมันเป็นเยี่ยม เหมาะสำหรับการเดินทางในเมือง ท่องเที่ยวคู่รัก หรือเดินทางคนเดียว',
    depositAmount: 3000,
  },
];

export const ADDON_OPTIONS: AddonOption[] = [
  {
    id: 'scdw',
    name: 'ประกันภัยชั้น 1 พิเศษ (Zero-Excess SCDW)',
    description: 'คุ้มครองรอบคัน ไม่มีค่าเสียหายส่วนแรกตลอดการเดินทาง',
    dailyPrice: 350,
  },
  {
    id: 'child_seat',
    name: 'เบาะนั่งนิรภัยสำหรับเด็ก (Child Seat)',
    description: 'มาตรฐานความปลอดภัย ISOFIX ทำความสะอาดฆ่าเชื้อทุกครั้ง',
    dailyPrice: 200,
  },
  {
    id: 'chauffeur',
    name: 'บริการพนักงานขับรถมืออาชีพ',
    description: 'พนักงานขับรถชำนาญเส้นทางทั่วไทย สุภาพ ตรงเวลา (10 ชม./วัน)',
    dailyPrice: 1000,
  },
  {
    id: 'wifi_gps',
    name: 'Pocket Wi-Fi 4G ไม่จำกัด + GPS นำทาง',
    description: 'เชื่อมต่ออินเทอร์เน็ตความเร็วสูงได้พร้อมกันสูงสุด 5 อุปกรณ์',
    dailyPrice: 150,
  },
];

export const PROMO_OFFERS: PromoOffer[] = [
  {
    code: 'DRIVE20',
    label: 'ส่วนลดพิเศษ 20% (เช่า 3 วันขึ้นไป)',
    description: 'จองวันนี้! รับส่วนลดค่าเช่าสูงสุด 20% เมื่อเช่าตั้งแต่ 3 วันขึ้นไป (เช่า 1–2 วัน ลดทันที 10%)',
    minDays: 3,
    discountPercent: 20,
  },
  {
    code: 'WELCOME10',
    label: 'ส่วนลดสมาชิกใหม่ 10%',
    description: 'ลดทันที 10% สำหรับการจองครั้งแรก ไม่มีขั้นต่ำจำนวนวัน',
    minDays: 1,
    discountPercent: 10,
  },
];

export function calculateRentalDays(pickupDate: string, returnDate: string): number {
  if (!pickupDate || !returnDate) return 1;
  const start = new Date(`${pickupDate}T00:00:00`);
  const end = new Date(`${returnDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diffMs = end.getTime() - start.getTime();
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, Math.min(90, days));
}

export function calculatePricingBreakdown(params: {
  dailyRate: number;
  rentalDays: number;
  selectedAddons: AddonId[];
  promoCode: string;
}) {
  const { dailyRate, rentalDays, selectedAddons, promoCode } = params;
  const baseTotal = dailyRate * rentalDays;
  const addonsPerDay = selectedAddons.reduce((sum, id) => {
    const found = ADDON_OPTIONS.find((item) => item.id === id);
    return sum + (found ? found.dailyPrice : 0);
  }, 0);
  const addonsTotal = addonsPerDay * rentalDays;

  const normalizedCode = promoCode.trim().toUpperCase();
  let discountPercent = 0;
  let promoValid = false;
  let promoMessage = '';

  if (normalizedCode === 'DRIVE20') {
    promoValid = true;
    discountPercent = rentalDays >= 3 ? 20 : 10;
    promoMessage =
      rentalDays >= 3
        ? 'ใช้โค้ด DRIVE20 สำเร็จ — รับส่วนลด 20% จากค่าเช่ารถ'
        : 'ใช้โค้ด DRIVE20 สำเร็จ — ลด 10% (เช่า 3 วันขึ้นไปเพื่อรับส่วนลดเต็ม 20%)';
  } else if (normalizedCode === 'WELCOME10') {
    promoValid = true;
    discountPercent = 10;
    promoMessage = 'ใช้โค้ด WELCOME10 สำเร็จ — รับส่วนลด 10% จากค่าเช่ารถ';
  } else if (normalizedCode.length > 0) {
    promoValid = false;
    promoMessage = 'ไม่พบโค้ดส่วนลดนี้ (ลองใช้ DRIVE20 หรือ WELCOME10)';
  }

  const discountAmount = Math.round((baseTotal * discountPercent) / 100);
  const totalAmount = Math.max(100, baseTotal - discountAmount + addonsTotal);

  return {
    baseTotal,
    addonsTotal,
    discountPercent,
    discountAmount,
    totalAmount,
    promoValid,
    promoMessage,
    normalizedCode: promoValid ? normalizedCode : '',
  };
}

export function formatTHB(amount: number): string {
  return `฿${amount.toLocaleString('th-TH')}`;
}

export function formatThaiDate(dateStr: string): string {
  if (!dateStr) return '-';
  const dt = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function generateBookingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `DP-${suffix}`;
}
