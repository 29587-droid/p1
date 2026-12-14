import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { PROMO_OFFERS } from '../data/fleet';

interface PromotionsSectionProps {
  activePromoCode: string;
  onApplyPromoCode: (code: string) => void;
}

const SERVICE_GUARANTEES = [
  {
    index: '01.',
    title: 'รถใหม่ สภาพดี ตรวจเช็กทุกคัน',
    body: 'รถยนต์ทุกคันผ่านการตรวจเช็กมาตรฐาน 28 จุด ทั้งระบบเบรก ยาง แอร์ และความสะอาดก่อนส่งมอบทุกครั้ง',
  },
  {
    index: '02.',
    title: 'ราคาคุ้มค่า ไม่มีค่าใช้จ่ายแอบแฝง',
    body: 'แสดงราคาสุทธิชัดเจนก่อนชำระเงิน รวมประกันภัยชั้น 1 พื้นฐาน ไม่มีบวกเพิ่มหน้างานให้กังวลใจ',
  },
  {
    index: '03.',
    title: 'บริการตลอด 24 ชม. ฉุกเฉินพร้อมดูแล',
    body: 'ทีมงานมืออาชีพและศูนย์ช่วยเหลือฉุกเฉินทั่วไทย พร้อมส่งรถทดแทนทันทีหากเกิดเหตุไม่คาดคิด',
  },
  {
    index: '04.',
    title: 'รับ-คืนรถได้ทั่วประเทศ',
    body: 'รองรับจุดรับ-คืนรถที่สนามบินสุวรรณภูมิ ดอนเมือง เชียงใหม่ ภูเก็ต พัทยา และสาขาในเมือง',
  },
];

export function PromotionsSection({
  activePromoCode,
  onApplyPromoCode,
}: PromotionsSectionProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [posterFailed, setPosterFailed] = useState(false);

  const handleUsePromo = (code: string) => {
    onApplyPromoCode(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    const fleetEl = document.getElementById('fleet');
    if (fleetEl) {
      fleetEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="promotions" className="py-16 lg:py-20 bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Official DrivePlus Campaign Poster */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 shadow-sm">
              {!posterFailed ? (
                <img
                  src="/assets/aistudio/03ecf12e-18ea-45b0-a100-3571ff1bf0b5__1__ffb6e071.png"
                  alt="โปสเตอร์โปรโมชั่น DrivePlus Car Rental บริการเช่ารถยนต์ครบวงจรทั่วไทย รับส่วนลดสูงสุด 20%"
                  referrerPolicy="no-referrer"
                  onError={() => setPosterFailed(true)}
                  className="w-full h-auto block"
                />
              ) : (
                <div className="aspect-[3/2] flex flex-col items-center justify-center p-8 text-white">
                  <p className="text-2xl font-extrabold">DrivePlus Car Rental</p>
                  <p className="text-sm text-slate-300 mt-2">
                    จองวันนี้ รับส่วนลดพิเศษ สูงสุด 20%
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Editorial Service Guarantees & Clickable Promo Codes */}
          <div className="lg:col-span-6 space-y-8">
            <div>
              <p className="text-xs font-semibold tracking-wider text-red-600 uppercase mb-2">
                WHY DRIVEPLUS
              </p>
              <h2
                className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                DrivePlus... พร้อมพาคุณไปได้ไกลกว่า
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                ยกระดับการเดินทางด้วยมาตรฐานการดูแลรถเช่าอย่างมืออาชีพ พร้อมโปรโมชั่นจองออนไลน์รับส่วนลดสูงสุด 20%
              </p>
            </div>

            {/* Numbered Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
              {SERVICE_GUARANTEES.map((item) => (
                <div key={item.index} className="pt-3 border-t border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900">
                    <span className="text-red-600 font-mono mr-1.5">{item.index}</span>
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>

            {/* Interactive Promo Offer Cards */}
            <div className="space-y-3 pt-2">
              <p className="text-xs font-semibold text-slate-500">
                คลิกเพื่อใช้โค้ดส่วนลดทันทีในรายการรถเช่า
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROMO_OFFERS.map((offer) => {
                  const isApplied = activePromoCode === offer.code;
                  const isCopied = copiedCode === offer.code;
                  return (
                    <button
                      key={offer.code}
                      type="button"
                      onClick={() => handleUsePromo(offer.code)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        isApplied
                          ? 'bg-red-50/70 border-red-600'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {offer.code}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 whitespace-nowrap shrink-0">
                          {isCopied || isApplied ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>ใช้งานอยู่</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>ใช้โค้ดนี้</span>
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800">
                        {offer.label}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {offer.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
