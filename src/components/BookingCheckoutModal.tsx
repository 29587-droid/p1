import { useEffect, useMemo, useState } from 'react';
import { signInWithPopup, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Lock,
  Printer,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ADDON_OPTIONS,
  AddonId,
  BookingRecord,
  BRANCH_LOCATIONS,
  calculatePricingBreakdown,
  calculateRentalDays,
  formatThaiDate,
  formatTHB,
  generateBookingCode,
  PaymentMethod,
  Vehicle,
} from '../data/fleet';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import type { SearchCriteria } from './HeroSection';
import { PromptPayQrSvg } from './PromptPayQrSvg';

interface BookingCheckoutModalProps {
  vehicle: Vehicle | null;
  criteria: SearchCriteria;
  user: User | null;
  onClose: () => void;
  onBookingComplete: (booking: BookingRecord) => void;
  onOpenMyBookings: () => void;
}

type CheckoutStep = 1 | 2 | 3 | 4;

const THAI_BANKS = [
  { id: 'kbank', name: 'ธนาคารกสิกรไทย (K PLUS)', account: '098-7-65432-1' },
  { id: 'scb', name: 'ธนาคารไทยพาณิชย์ (SCB EASY)', account: '409-2-18842-0' },
  { id: 'ktb', name: 'ธนาคารกรุงไทย (Krungthai NEXT)', account: '679-0-33419-8' },
  { id: 'bbl', name: 'ธนาคารกรุงเทพ (Bualuang mBanking)', account: '101-8-91204-5' },
];

export function BookingCheckoutModal({
  vehicle,
  criteria,
  user,
  onClose,
  onBookingComplete,
  onOpenMyBookings,
}: BookingCheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>(1);
  const [bookingCode] = useState(() => generateBookingCode());

  // Trip fields
  const [pickupLocation, setPickupLocation] = useState(criteria.pickupLocation);
  const [returnLocation, setReturnLocation] = useState(criteria.returnLocation);
  const [pickupDate, setPickupDate] = useState(criteria.pickupDate);
  const [pickupTime, setPickupTime] = useState(criteria.pickupTime);
  const [returnDate, setReturnDate] = useState(criteria.returnDate);
  const [returnTime, setReturnTime] = useState(criteria.returnTime);
  const [selectedAddons, setSelectedAddons] = useState<AddonId[]>(['scdw']);
  const [promoInput, setPromoInput] = useState(criteria.promoCode);

  // Renter fields
  const [renterName, setRenterName] = useState('');
  const [renterPhone, setRenterPhone] = useState('');
  const [renterEmail, setRenterEmail] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [notes, setNotes] = useState('');

  // Payment fields
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('promptpay');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState(THAI_BANKS[0].id);
  const [transferRef, setTransferRef] = useState('');
  const [copiedAccount, setCopiedAccount] = useState(false);

  // Status
  const [authLoading, setAuthLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [completedBooking, setCompletedBooking] = useState<BookingRecord | null>(null);

  // Sync user profile data when signed in
  useEffect(() => {
    if (!user) return;
    if (!renterName && user.displayName) setRenterName(user.displayName.slice(0, 100));
    if (!renterEmail && user.email) setRenterEmail(user.email.slice(0, 120));

    let active = true;
    const loadProfile = async () => {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (active && snap.exists()) {
          const data = snap.data();
          if (data.phone && !renterPhone) setRenterPhone(String(data.phone));
          if (data.licenseNumber && !licenseNumber) {
            setLicenseNumber(String(data.licenseNumber));
          }
        }
      } catch (err) {
        // Non-blocking profile prefill
        console.warn('Could not prefill profile', err);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, [user]);

  const rentalDays = useMemo(
    () => calculateRentalDays(pickupDate, returnDate),
    [pickupDate, returnDate]
  );

  const pricing = useMemo(() => {
    if (!vehicle) {
      return {
        baseTotal: 0,
        addonsTotal: 0,
        discountPercent: 0,
        discountAmount: 0,
        totalAmount: 0,
        promoValid: false,
        promoMessage: '',
        normalizedCode: '',
      };
    }
    return calculatePricingBreakdown({
      dailyRate: vehicle.dailyRate,
      rentalDays,
      selectedAddons,
      promoCode: promoInput,
    });
  }, [vehicle, rentalDays, selectedAddons, promoInput]);

  if (!vehicle) return null;

  const toggleAddon = (id: AddonId) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg('ไม่สามารถเข้าสู่ระบบด้วย Google ได้ กรุณาลองใหม่อีกครั้ง');
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  const validateStep2 = (): boolean => {
    if (!user || !user.emailVerified) {
      setErrorMsg('กรุณาเข้าสู่ระบบด้วยบัญชี Google เพื่อบันทึกและติดตามสถานะการจอง');
      return false;
    }
    const cleanName = renterName.trim();
    const cleanPhone = renterPhone.trim();
    const cleanEmail = renterEmail.trim();
    const cleanLicense = licenseNumber.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setErrorMsg('กรุณากรอกชื่อ-นามสกุลผู้เช่า (2–100 ตัวอักษร)');
      return false;
    }
    if (!/^[0-9+\-\s]{9,20}$/.test(cleanPhone)) {
      setErrorMsg('กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (9–20 หลัก)');
      return false;
    }
    if (cleanEmail.length < 5 || !cleanEmail.includes('@')) {
      setErrorMsg('กรุณากรอกอีเมลที่ถูกต้อง');
      return false;
    }
    if (cleanLicense.length < 4 || cleanLicense.length > 40) {
      setErrorMsg('กรุณากรอกเลขที่ใบขับขี่หรือบัตรประชาชน (อย่างน้อย 4 ตัวอักษร)');
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const formatCardNumberInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  };

  const detectCardBrand = (digits: string) => {
    if (digits.startsWith('4')) return 'VISA';
    if (/^5[1-5]/.test(digits)) return 'Mastercard';
    if (/^35/.test(digits)) return 'JCB';
    return 'Card';
  };

  const handleConfirmPayment = async () => {
    setErrorMsg('');
    if (!user || !user.emailVerified) {
      setErrorMsg('กรุณาเข้าสู่ระบบด้วยบัญชี Google ก่อนชำระเงิน');
      return;
    }

    let cardLast4 = '';
    let paymentRef = '';
    let paymentStatus: BookingRecord['paymentStatus'] = 'paid';

    if (paymentMethod === 'credit_card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 15 || digits.length > 16) {
        setErrorMsg('กรุณากรอกหมายเลขบัตรเครดิต/เดบิตให้ครบ 15–16 หลัก');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setErrorMsg('กรุณากรอกวันหมดอายุบัตรในรูปแบบ MM/YY');
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv)) {
        setErrorMsg('กรุณากรอกรหัส CVV 3–4 หลัก');
        return;
      }
      if (cardName.trim().length < 2) {
        setErrorMsg('กรุณากรอกชื่อผู้ถือบัตรตามหน้าบัตร');
        return;
      }
      cardLast4 = digits.slice(-4);
      paymentRef = `CC-${bookingCode.slice(3)}-${cardLast4}`;
      paymentStatus = 'paid';
    } else if (paymentMethod === 'promptpay') {
      paymentRef = `PP-${bookingCode.slice(3)}-${Date.now().toString().slice(-4)}`;
      paymentStatus = 'paid';
    } else {
      const cleanRef = transferRef.trim();
      if (cleanRef.length < 4) {
        setErrorMsg('กรุณากรอกเลขที่อ้างอิงการโอนเงินหรือเวลาที่โอน (อย่างน้อย 4 ตัวอักษร)');
        return;
      }
      paymentRef = `BT-${cleanRef.slice(0, 40)}`;
      paymentStatus = 'pending_verification';
    }

    setSubmitting(true);
    const docId = `booking_${bookingCode.toLowerCase()}_${Date.now()}`;
    const bookingPayload: BookingRecord = {
      bookingCode,
      userId: user.uid,
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      vehicleCategory: vehicle.category,
      dailyRate: vehicle.dailyRate,
      pickupLocation: pickupLocation.slice(0, 120),
      returnLocation: returnLocation.slice(0, 120),
      pickupDate,
      pickupTime,
      returnDate,
      returnTime,
      rentalDays,
      addons: selectedAddons.slice(0, 4),
      addonsTotal: pricing.addonsTotal,
      promoCode: pricing.normalizedCode.slice(0, 24),
      discountAmount: pricing.discountAmount,
      baseTotal: pricing.baseTotal,
      totalAmount: pricing.totalAmount,
      renterName: renterName.trim().slice(0, 100),
      renterPhone: renterPhone.trim().slice(0, 20),
      renterEmail: renterEmail.trim().slice(0, 120),
      licenseNumber: licenseNumber.trim().slice(0, 40),
      flightNumber: flightNumber.trim().slice(0, 24),
      notes: notes.trim().slice(0, 300),
      paymentMethod,
      paymentStatus,
      paymentRef,
      cardLast4,
      status: 'confirmed',
    };

    try {
      await setDoc(doc(db, 'bookings', docId), {
        ...bookingPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      setSubmitting(false);
      handleFirestoreError(err, OperationType.CREATE, `bookings/${docId}`);
    }

    // Best-effort profile save for future bookings
    try {
      const userRef = doc(db, 'users', user.uid);
      const existingUser = await getDoc(userRef);
      if (!existingUser.exists()) {
        await setDoc(userRef, {
          userId: user.uid,
          displayName: renterName.trim().slice(0, 100),
          email: (user.email || renterEmail).slice(0, 120),
          phone: renterPhone.trim().slice(0, 20),
          licenseNumber: licenseNumber.trim().slice(0, 40),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(
          userRef,
          {
            displayName: renterName.trim().slice(0, 100),
            phone: renterPhone.trim().slice(0, 20),
            licenseNumber: licenseNumber.trim().slice(0, 40),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
    } catch (profileErr) {
      console.warn('Profile save skipped:', profileErr);
    }

    setSubmitting(false);
    const savedRecord = { ...bookingPayload, id: docId };
    setCompletedBooking(savedRecord);
    onBookingComplete(savedRecord);
    setStep(4);
  };

  const activeBank = THAI_BANKS.find((b) => b.id === selectedBank) || THAI_BANKS[0];
  const cardDigits = cardNumber.replace(/\D/g, '');

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 max-w-5xl w-full max-h-[94vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Top Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
          <div>
            <p className="text-xs font-mono text-slate-500 tabular-nums">
              รหัสอ้างอิง: {bookingCode}
            </p>
            <h2
              id="checkout-modal-title"
              className="text-lg sm:text-xl font-bold text-slate-900"
            >
              {step === 4
                ? 'ยืนยันการจองและชำระเงินสำเร็จ'
                : `จองรถออนไลน์: ${vehicle.name}`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างการจอง"
            className="w-10 h-10 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        {step < 4 && (
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 shrink-0">
            <div className="flex items-center justify-between max-w-2xl text-xs font-semibold">
              {[
                { num: 1, label: '1. วันเวลา & บริการเสริม' },
                { num: 2, label: '2. ข้อมูลผู้เช่า' },
                { num: 3, label: '3. ชำระเงินออนไลน์' },
              ].map((s) => (
                <button
                  key={s.num}
                  type="button"
                  disabled={s.num > step}
                  onClick={() => s.num < step && setStep(s.num as CheckoutStep)}
                  className={`whitespace-nowrap transition-colors ${
                    step === s.num
                      ? 'text-red-600'
                      : s.num < step
                      ? 'text-slate-900 hover:text-red-600 cursor-pointer'
                      : 'text-slate-400 cursor-default'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main Scrollable Workspace */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 4 && completedBooking ? (
            /* Step 4: Electronic Receipt & Confirmation */
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
                <CheckCircle2
                  className="w-12 h-12 text-emerald-600 mx-auto mb-3"
                  aria-hidden="true"
                />
                <h3 className="text-xl font-bold text-slate-900">
                  บันทึกการจองเรียบร้อยแล้ว
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  รหัสการจอง{' '}
                  <span className="font-mono font-bold text-slate-900">
                    {completedBooking.bookingCode}
                  </span>{' '}
                  · สถานะการชำระเงิน:{' '}
                  <strong className="text-emerald-700">
                    {completedBooking.paymentStatus === 'paid'
                      ? 'ชำระเงินเรียบร้อยแล้ว'
                      : 'รอตรวจสอบสลิปโอนเงิน'}
                  </strong>
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500">ใบเสร็จอิเล็กทรอนิกส์ (E-Receipt)</p>
                    <p className="text-base font-bold text-slate-900">
                      DrivePlus Car Rental
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">หมายเลขอ้างอิงชำระเงิน</p>
                    <p className="text-xs font-mono font-semibold text-slate-900">
                      {completedBooking.paymentRef}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">รุ่นรถยนต์</p>
                    <p className="font-semibold text-slate-900">
                      {completedBooking.vehicleName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">ผู้เช่า / ผู้ขับขี่</p>
                    <p className="font-semibold text-slate-900">
                      {completedBooking.renterName} ({completedBooking.renterPhone})
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">รับรถ</p>
                    <p className="font-medium text-slate-800">
                      {completedBooking.pickupLocation}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {formatThaiDate(completedBooking.pickupDate)} เวลา{' '}
                      {completedBooking.pickupTime} น.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">คืนรถ</p>
                    <p className="font-medium text-slate-800">
                      {completedBooking.returnLocation}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {formatThaiDate(completedBooking.returnDate)} เวลา{' '}
                      {completedBooking.returnTime} น.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>
                      ค่าเช่ารถ ({completedBooking.rentalDays} วัน ×{' '}
                      {formatTHB(completedBooking.dailyRate)})
                    </span>
                    <span className="tabular-nums">
                      {formatTHB(completedBooking.baseTotal)}
                    </span>
                  </div>
                  {completedBooking.addonsTotal > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>บริการเสริมเพิ่มเติม</span>
                      <span className="tabular-nums">
                        {formatTHB(completedBooking.addonsTotal)}
                      </span>
                    </div>
                  )}
                  {completedBooking.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>ส่วนลดโปรโมชั่น ({completedBooking.promoCode})</span>
                      <span className="tabular-nums">
                        -{formatTHB(completedBooking.discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-extrabold text-slate-900">
                    <span>ยอดชำระสุทธิ</span>
                    <span className="text-red-600 tabular-nums">
                      {formatTHB(completedBooking.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>พิมพ์ใบยืนยัน</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMyBookings();
                  }}
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
                >
                  ดูรายการจองของฉัน
                </button>
              </div>
            </div>
          ) : (
            /* Steps 1–3: 2-Column Checkout Layout */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Active Step Form */}
              <div className="lg:col-span-7 space-y-6">
                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 font-medium"
                  >
                    {errorMsg}
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 mb-4">
                        รายละเอียดสถานที่และวันเวลาเช่ารถ
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            สถานที่รับรถ
                          </label>
                          <select
                            value={pickupLocation}
                            onChange={(e) => setPickupLocation(e.target.value)}
                            className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900"
                          >
                            {BRANCH_LOCATIONS.map((b) => (
                              <option key={b.id} value={b.name}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            สถานที่คืนรถ
                          </label>
                          <select
                            value={returnLocation}
                            onChange={(e) => setReturnLocation(e.target.value)}
                            className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900"
                          >
                            {BRANCH_LOCATIONS.map((b) => (
                              <option key={b.id} value={b.name}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            วันรับรถ
                          </label>
                          <input
                            type="date"
                            value={pickupDate}
                            min={new Date().toISOString().slice(0, 10)}
                            onChange={(e) => setPickupDate(e.target.value)}
                            className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            เวลารับรถ
                          </label>
                          <select
                            value={pickupTime}
                            onChange={(e) => setPickupTime(e.target.value)}
                            className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm tabular-nums"
                          >
                            {['08:00', '09:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'].map(
                              (t) => (
                                <option key={t} value={t}>
                                  {t} น.
                                </option>
                              )
                            )}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            วันคืนรถ
                          </label>
                          <input
                            type="date"
                            value={returnDate}
                            min={pickupDate}
                            onChange={(e) => setReturnDate(e.target.value)}
                            className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            เวลาคืนรถ
                          </label>
                          <select
                            value={returnTime}
                            onChange={(e) => setReturnTime(e.target.value)}
                            className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm tabular-nums"
                          >
                            {['08:00', '09:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'].map(
                              (t) => (
                                <option key={t} value={t}>
                                  {t} น.
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Optional Add-ons */}
                    <div>
                      <h3 className="text-base font-bold text-slate-900 mb-3">
                        บริการเสริมและประกันภัยเพิ่มเติม
                      </h3>
                      <div className="space-y-2.5">
                        {ADDON_OPTIONS.map((addon) => {
                          const checked = selectedAddons.includes(addon.id);
                          return (
                            <label
                              key={addon.id}
                              className={`flex items-start justify-between gap-4 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-red-50/50 border-red-600'
                                  : 'bg-white border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleAddon(addon.id)}
                                  className="mt-1 w-4 h-4 accent-red-600 rounded"
                                />
                                <div>
                                  <span className="text-sm font-semibold text-slate-900 block">
                                    {addon.name}
                                  </span>
                                  <span className="text-xs text-slate-500">
                                    {addon.description}
                                  </span>
                                </div>
                              </div>
                              <span className="text-sm font-bold text-slate-900 whitespace-nowrap shrink-0 tabular-nums">
                                +{formatTHB(addon.dailyPrice)}/วัน
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Promo Code Input */}
                    <div>
                      <label
                        htmlFor="checkout-promo"
                        className="block text-xs font-semibold text-slate-600 mb-1.5"
                      >
                        โค้ดส่วนลดโปรโมชั่น
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="checkout-promo"
                          type="text"
                          maxLength={24}
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                          placeholder="ใส่โค้ด DRIVE20 หรือ WELCOME10"
                          className="flex-1 h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono uppercase"
                        />
                        <button
                          type="button"
                          onClick={() => setPromoInput('DRIVE20')}
                          className="px-3.5 h-10 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          ใช้โค้ด DRIVE20
                        </button>
                      </div>
                      {pricing.promoMessage && (
                        <p
                          className={`text-xs mt-1.5 font-medium ${
                            pricing.promoValid ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {pricing.promoMessage}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg('');
                          setStep(2);
                        }}
                        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        ถัดไป: กรอกข้อมูลผู้เช่า
                      </button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    {!user ? (
                      <div className="p-5 bg-slate-900 text-white rounded-xl space-y-3">
                        <h3 className="text-base font-bold">
                          เข้าสู่ระบบด้วย Google เพื่อยืนยันตัวตนและบันทึกการจอง
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          ระบบจะผูกใบจองและใบเสร็จรับเงินเข้ากับบัญชีของคุณอย่างปลอดภัย
                          เพื่อให้ตรวจสอบสถานะหรือยกเลิกการจองย้อนหลังได้ตลอด 24 ชม.
                        </p>
                        <button
                          type="button"
                          disabled={authLoading}
                          onClick={handleGoogleSignIn}
                          className="px-5 py-2.5 bg-white hover:bg-slate-100 text-slate-900 text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {authLoading ? 'กำลังเชื่อมต่อ...' : 'เข้าสู่ระบบด้วย Google'}
                        </button>
                      </div>
                    ) : (
                      <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                        <span className="text-emerald-900 font-medium">
                          เข้าสู่ระบบแล้วในนาม{' '}
                          <strong>{user.displayName || user.email}</strong>
                        </span>
                        <span className="text-emerald-700 font-semibold">พร้อมบันทึกการจอง</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          ชื่อ-นามสกุลผู้เช่า (ตามบัตรประชาชน) *
                        </label>
                        <input
                          type="text"
                          maxLength={100}
                          value={renterName}
                          onChange={(e) => setRenterName(e.target.value)}
                          placeholder="เช่น สมชาย ใจดี"
                          className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          เบอร์โทรศัพท์ติดต่อ *
                        </label>
                        <input
                          type="tel"
                          maxLength={20}
                          value={renterPhone}
                          onChange={(e) => setRenterPhone(e.target.value)}
                          placeholder="08X-XXX-XXXX"
                          className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          อีเมลสำหรับรับใบยืนยัน *
                        </label>
                        <input
                          type="email"
                          maxLength={120}
                          value={renterEmail}
                          onChange={(e) => setRenterEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          เลขที่ใบขับขี่ / เลขบัตรประชาชน *
                        </label>
                        <input
                          type="text"
                          maxLength={40}
                          value={licenseNumber}
                          onChange={(e) => setLicenseNumber(e.target.value)}
                          placeholder="เลขที่ใบขับขี่ 8 หลัก หรือเลขบัตร"
                          className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          หมายเลขเที่ยวบิน (กรณีรับรถที่สนามบิน)
                        </label>
                        <input
                          type="text"
                          maxLength={24}
                          value={flightNumber}
                          onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                          placeholder="เช่น TG102 (ไม่บังคับ)"
                          className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono uppercase"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          หมายเหตุเพิ่มเติม
                        </label>
                        <input
                          type="text"
                          maxLength={300}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="เช่น ขอรับรถบริเวณประตู 4"
                          className="w-full h-10 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg cursor-pointer"
                      >
                        ย้อนกลับ
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (validateStep2()) setStep(3);
                        }}
                        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        ถัดไป: เลือกวิธีชำระเงิน
                      </button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 mb-3">
                        เลือกช่องทางการชำระเงินออนไลน์
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('promptpay')}
                          className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            paymentMethod === 'promptpay'
                              ? 'border-red-600 bg-red-50/50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <QrCode className="w-5 h-5 text-red-600 mb-1.5" aria-hidden="true" />
                          <span className="text-sm font-bold text-slate-900 block">
                            Thai QR PromptPay
                          </span>
                          <span className="text-xs text-slate-500">สแกนจ่ายยืนยันทันที</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod('credit_card')}
                          className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            paymentMethod === 'credit_card'
                              ? 'border-red-600 bg-red-50/50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <CreditCard className="w-5 h-5 text-red-600 mb-1.5" aria-hidden="true" />
                          <span className="text-sm font-bold text-slate-900 block">
                            บัตรเครดิต / เดบิต
                          </span>
                          <span className="text-xs text-slate-500">Visa · Mastercard · JCB</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod('bank_transfer')}
                          className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            paymentMethod === 'bank_transfer'
                              ? 'border-red-600 bg-red-50/50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <Building2 className="w-5 h-5 text-red-600 mb-1.5" aria-hidden="true" />
                          <span className="text-sm font-bold text-slate-900 block">
                            โอนผ่านธนาคาร
                          </span>
                          <span className="text-xs text-slate-500">Mobile Banking ทุกธนาคาร</span>
                        </button>
                      </div>
                    </div>

                    {paymentMethod === 'promptpay' && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-center gap-6">
                        <PromptPayQrSvg
                          bookingCode={bookingCode}
                          amount={pricing.totalAmount}
                        />
                        <div className="space-y-2 text-sm text-slate-700">
                          <p className="font-bold text-slate-900">
                            บริษัท ไดรฟ์พลัส คาร์เรนทัล จำกัด
                          </p>
                          <p className="text-xs text-slate-500">
                            เปิดแอปธนาคารใดก็ได้แล้วสแกน QR Code ด้านข้างเพื่อชำระยอดสุทธิ
                          </p>
                          <div className="pt-2">
                            <span className="text-xs text-slate-500 block">ยอดที่ต้องชำระ</span>
                            <span className="text-2xl font-extrabold text-red-600 tabular-nums">
                              {formatTHB(pricing.totalAmount)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 pt-1">
                            เมื่อสแกนชำระเงินเรียบร้อยแล้ว กดปุ่ม &ldquo;ยืนยันการชำระเงิน&rdquo; ด้านล่าง
                          </p>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'credit_card' && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                            <span>การชำระเงินเข้ารหัสปลอดภัย SSL 256-bit</span>
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-700">
                            {detectCardBrand(cardDigits)}
                          </span>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            หมายเลขบัตรเครดิต / เดบิต *
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cardNumber}
                            onChange={(e) =>
                              setCardNumber(formatCardNumberInput(e.target.value))
                            }
                            placeholder="4XXX XXXX XXXX XXXX"
                            className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm font-mono tabular-nums"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            ชื่อผู้ถือบัตร (ภาษาอังกฤษตามหน้าบัตร) *
                          </label>
                          <input
                            type="text"
                            maxLength={60}
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value.toUpperCase())}
                            placeholder="SOMCHAI JAIDEE"
                            className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm uppercase"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                              วันหมดอายุ (MM/YY) *
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={cardExpiry}
                              onChange={(e) =>
                                setCardExpiry(formatExpiryInput(e.target.value))
                              }
                              placeholder="12/28"
                              className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm font-mono tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                              รหัส CVV *
                            </label>
                            <input
                              type="password"
                              inputMode="numeric"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) =>
                                setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                              }
                              placeholder="•••"
                              className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm font-mono tabular-nums"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'bank_transfer' && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            เลือกบัญชีธนาคารปลายทาง
                          </label>
                          <select
                            value={selectedBank}
                            onChange={(e) => setSelectedBank(e.target.value)}
                            className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                          >
                            {THAI_BANKS.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="p-4 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-4">
                          <div>
                            <p className="text-xs text-slate-500">{activeBank.name}</p>
                            <p className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                              {activeBank.account}
                            </p>
                            <p className="text-xs text-slate-600">
                              ชื่อบัญชี: บจก. ไดรฟ์พลัส คาร์เรนทัล
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(activeBank.account);
                              setCopiedAccount(true);
                              setTimeout(() => setCopiedAccount(false), 2000);
                            }}
                            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                          >
                            {copiedAccount ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span>คัดลอกแล้ว</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>คัดลอกเลขบัญชี</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            เลขที่อ้างอิงสลิป / เวลาที่โอนเงิน *
                          </label>
                          <input
                            type="text"
                            maxLength={40}
                            value={transferRef}
                            onChange={(e) => setTransferRef(e.target.value)}
                            placeholder="เช่น REF98412 หรือ โอน 14:35 น."
                            className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm font-mono"
                          />
                        </div>
                      </div>
                    )}

                    <div className="pt-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg cursor-pointer"
                      >
                        ย้อนกลับ
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleConfirmPayment}
                        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 tabular-nums"
                      >
                        {submitting
                          ? 'กำลังบันทึกและออกใบยืนยัน...'
                          : `ยืนยันการชำระเงิน ${formatTHB(pricing.totalAmount)}`}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Sticky Live Pricing Summary */}
              <aside className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 lg:sticky lg:top-0">
                <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-18 object-cover rounded-lg bg-slate-200 shrink-0"
                  />
                  <div>
                    <p className="text-xs font-semibold text-red-600">
                      {vehicle.categoryLabel}
                    </p>
                    <h4 className="text-base font-bold text-slate-900">
                      {vehicle.name}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {vehicle.seats} ที่นั่ง · {vehicle.transmission}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-600 pb-4 border-b border-slate-200">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">รับรถ:</span>
                    <span className="font-medium text-slate-900 text-right">
                      {formatThaiDate(pickupDate)} · {pickupTime} น.
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">คืนรถ:</span>
                    <span className="font-medium text-slate-900 text-right">
                      {formatThaiDate(returnDate)} · {returnTime} น.
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">สาขา:</span>
                    <span className="font-medium text-slate-900 text-right truncate max-w-[210px]">
                      {pickupLocation}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-slate-700">
                    <span>
                      ค่าเช่ารถ ({rentalDays} วัน × {formatTHB(vehicle.dailyRate)})
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatTHB(pricing.baseTotal)}
                    </span>
                  </div>

                  {selectedAddons.map((id) => {
                    const addon = ADDON_OPTIONS.find((a) => a.id === id);
                    if (!addon) return null;
                    return (
                      <div key={id} className="flex justify-between text-slate-600 text-xs">
                        <span>{addon.name}</span>
                        <span className="tabular-nums">
                          +{formatTHB(addon.dailyPrice * rentalDays)}
                        </span>
                      </div>
                    );
                  })}

                  {pricing.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>ส่วนลด {pricing.normalizedCode} (-{pricing.discountPercent}%)</span>
                      <span className="tabular-nums">
                        -{formatTHB(pricing.discountAmount)}
                      </span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-slate-900">
                      ยอดชำระสุทธิรวม VAT
                    </span>
                    <span className="text-2xl font-extrabold text-red-600 tabular-nums">
                      {formatTHB(pricing.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-start gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    ยกเลิกฟรีล่วงหน้า 24 ชม. ก่อนรับรถ · วงเงินมัดจำ{' '}
                    <span className="tabular-nums font-semibold text-slate-700">
                      {formatTHB(vehicle.depositAmount)}
                    </span>{' '}
                    ชำระหน้างานและคืนเต็มจำนวนเมื่อคืนรถ
                  </span>
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
