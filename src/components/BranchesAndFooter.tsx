import { MapPin, MessageCircle, PhoneCall } from 'lucide-react';
import { BRANCH_LOCATIONS } from '../data/fleet';

interface BranchesAndFooterProps {
  onSelectBranch: (branchName: string) => void;
}

export function BranchesAndFooter({ onSelectBranch }: BranchesAndFooterProps) {
  return (
    <>
      <section id="branches" className="py-16 lg:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-wider text-red-600 uppercase mb-2">
              NATIONWIDE PICKUP POINTS
            </p>
            <h2
              className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              จุดรับ-คืนรถครอบคลุมสนามบินและหัวเมืองหลัก
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              เลือกสาขาที่สะดวกเพื่ออัปเดตจุดรับรถในระบบจองทันที พร้อมบริการส่งมอบรถตรงเวลา
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {BRANCH_LOCATIONS.map((branch) => (
              <div
                key={branch.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-red-600 mb-1">
                    {branch.region}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 flex items-start gap-2">
                    <MapPin
                      className="w-4 h-4 text-slate-400 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{branch.name}</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-2">{branch.hours}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectBranch(branch.name);
                    document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-4 pt-3 border-t border-slate-100 text-left text-xs font-semibold text-slate-900 hover:text-red-600 transition-colors cursor-pointer"
                >
                  เลือกรับรถที่สาขานี้ →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Quiet Footer */}
      <footer id="contact" className="bg-slate-950 text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
            <div className="md:col-span-5">
              <p className="text-2xl font-extrabold tracking-tight text-white">
                Drive<span className="text-red-500">Plus</span>
              </p>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed max-w-md">
                บริษัท ไดรฟ์พลัส คาร์เรนทัล จำกัด — เช่ารถง่าย ขับสบาย ทุกการเดินทาง
                บริการเช่ารถยนต์ครบวงจรทั่วไทย พร้อมระบบจองและชำระเงินออนไลน์ตลอด 24 ชั่วโมง
              </p>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-sm font-bold text-white">ติดต่อฝ่ายบริการลูกค้า</h3>
              <div className="space-y-2 text-sm">
                <a
                  href="tel:0987654321"
                  className="flex items-center gap-2 text-slate-200 hover:text-white tabular-nums"
                >
                  <PhoneCall className="w-4 h-4 text-red-500" aria-hidden="true" />
                  <span>098-765-4321 (สายด่วน 24 ชม.)</span>
                </a>
                <p className="flex items-center gap-2 text-slate-300">
                  <MessageCircle className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>LINE Official: @driveplus</span>
                </p>
                <p className="text-xs text-slate-400">
                  สำนักงานใหญ่: อาคารอาร์เอส ทาวเวอร์ ถ.รัชดาภิเษก / พระราม 9 กรุงเทพฯ
                </p>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm">
              <h3 className="text-sm font-bold text-white">ลิงก์ด่วน</h3>
              <ul className="space-y-1.5 text-slate-400">
                <li>
                  <a href="#fleet" className="hover:text-white transition-colors">
                    รุ่นรถและอัตราค่าเช่า
                  </a>
                </li>
                <li>
                  <a href="#promotions" className="hover:text-white transition-colors">
                    โปรโมชั่นส่วนลด 20%
                  </a>
                </li>
                <li>
                  <a href="#branches" className="hover:text-white transition-colors">
                    จุดรับ-คืนรถทั่วประเทศ
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© 2026 DrivePlus Car Rental. สงวนลิขสิทธิ์.</p>
            <div className="flex flex-wrap items-center gap-4">
              <span>เอกสารใช้ประกอบการรับรถ: บัตรประชาชนตัวจริง และใบขับขี่ที่ไม่หมดอายุ</span>
              <a
                href="/driveplus-car-rental.zip"
                download="driveplus-car-rental.zip"
                className="text-slate-300 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                ดาวน์โหลดซอร์สโค้ด (.zip)
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
