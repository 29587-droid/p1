import { useState } from 'react';
import { Calendar, MapPin, PhoneCall, Search, Tag } from 'lucide-react';
import { BRANCH_LOCATIONS, calculateRentalDays } from '../data/fleet';

export interface SearchCriteria {
  pickupLocation: string;
  returnLocation: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  promoCode: string;
}

interface HeroSectionProps {
  criteria: SearchCriteria;
  onChangeCriteria: (next: SearchCriteria) => void;
  onSearchSubmit: () => void;
}

export function HeroSection({
  criteria,
  onChangeCriteria,
  onSearchSubmit,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const rentalDays = calculateRentalDays(criteria.pickupDate, criteria.returnDate);

  const handlePickupDateChange = (newPickup: string) => {
    const start = new Date(`${newPickup}T00:00:00`);
    const end = new Date(`${criteria.returnDate}T00:00:00`);
    let nextReturn = criteria.returnDate;
    if (!Number.isNaN(start.getTime()) && (Number.isNaN(end.getTime()) || end <= start)) {
      const adjusted = new Date(start);
      adjusted.setDate(adjusted.getDate() + 1);
      nextReturn = adjusted.toISOString().slice(0, 10);
    }
    onChangeCriteria({
      ...criteria,
      pickupDate: newPickup,
      returnDate: nextReturn,
    });
  };

  return (
    <section id="top" className="bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* 2-Column Hero Split with balanced height */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-semibold tracking-wider text-red-400 mb-3">
                DRIVEPLUS CAR RENTAL · บริการทั่วไทย 24 ชม.
              </p>
              <h1
                className="font-extrabold tracking-tight text-white leading-[1.15] mb-5"
                style={{
                  fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)',
                  textWrap: 'balance',
                }}
              >
                เช่ารถง่าย ขับสบาย ทุกการเดินทางทั่วไทย
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
                บริการเช่ารถยนต์ครบวงจร รถใหม่ตรวจเช็กสภาพทุกคัน ราคาคุ้มค่าเริ่มต้น 950 บาท/วัน
                ไม่มีค่าใช้จ่ายแอบแฝง พร้อมระบบจองออนไลน์และชำระเงินยืนยันทันที
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#fleet"
                  onClick={(e) => {
                    e.preventDefault();
                    onSearchSubmit();
                  }}
                  className="px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  ค้นหาและจองรถเลย
                </a>
                <a
                  href="tel:0987654321"
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-medium text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums"
                >
                  <PhoneCall className="w-4 h-4 text-red-400" aria-hidden="true" />
                  <span>สายด่วน 098-765-4321</span>
                </a>
              </div>
            </div>

            {/* Clean unboxed trust strip */}
            <div className="mt-10 pt-6 border-t border-slate-800 grid grid-cols-3 gap-4">
              <div>
                <p className="text-xl sm:text-2xl font-bold text-white tabular-nums">
                  100%
                </p>
                <p className="text-xs text-slate-400 mt-1">ตรวจเช็กสภาพก่อนส่งมอบ</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-white tabular-nums">
                  24 ชม.
                </p>
                <p className="text-xs text-slate-400 mt-1">ทีมช่วยเหลือฉุกเฉินทั่วไทย</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-red-400 tabular-nums">
                  สูงสุด 20%
                </p>
                <p className="text-xs text-slate-400 mt-1">ส่วนลดจองออนไลน์วันนี้</p>
              </div>
            </div>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 min-h-[260px] lg:min-h-[380px]">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/hero_driveplus_highway_1797213730817.jpg"
                alt="รถยนต์เช่า DrivePlus วิ่งบนทางด่วนกรุงเทพมหานคร"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 to-slate-800 text-center">
                <span className="text-2xl font-bold text-white">DrivePlus Fleet</span>
                <span className="text-sm text-slate-400 mt-2">
                  บริการเช่ารถยนต์ครบวงจร ทั่วไทย
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-200">
              <span>รับ-คืนรถได้ทั้งสนามบินและสาขาทั่วประเทศ</span>
              <span className="font-mono tabular-nums text-white font-semibold">
                DRIVE20 · ลดสูงสุด 20%
              </span>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Booking Search Strip below Hero split */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          className="mt-8 bg-white text-slate-900 rounded-xl border border-slate-200 p-4 sm:p-5 shadow-lg"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-3">
              <label
                htmlFor="pickup-location"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                <span>สถานที่รับรถ</span>
              </label>
              <select
                id="pickup-location"
                value={criteria.pickupLocation}
                onChange={(e) =>
                  onChangeCriteria({
                    ...criteria,
                    pickupLocation: e.target.value,
                    returnLocation: e.target.value,
                  })
                }
                className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                {BRANCH_LOCATIONS.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="pickup-date"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                <span>วันรับรถ</span>
              </label>
              <input
                id="pickup-date"
                type="date"
                value={criteria.pickupDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => handlePickupDateChange(e.target.value)}
                className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="return-date"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>วันคืนรถ ({rentalDays} วัน)</span>
              </label>
              <input
                id="return-date"
                type="date"
                value={criteria.returnDate}
                min={criteria.pickupDate}
                onChange={(e) =>
                  onChangeCriteria({ ...criteria, returnDate: e.target.value })
                }
                className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="promo-code-bar"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5"
              >
                <Tag className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                <span>โค้ดส่วนลด (เช่น DRIVE20)</span>
              </label>
              <input
                id="promo-code-bar"
                type="text"
                maxLength={24}
                placeholder="ใส่โค้ด DRIVE20 ลดสูงสุด 20%"
                value={criteria.promoCode}
                onChange={(e) =>
                  onChangeCriteria({
                    ...criteria,
                    promoCode: e.target.value.toUpperCase(),
                  })
                }
                className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono uppercase text-slate-900 placeholder:normal-case placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full h-11 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>เช็คราคาว่าง</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
