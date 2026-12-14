import { useState } from 'react';
import { CarFront, Check, ShieldCheck, X } from 'lucide-react';
import { formatTHB, Vehicle } from '../data/fleet';

interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  rentalDays: number;
  onClose: () => void;
  onBookNow: (vehicle: Vehicle) => void;
}

export function VehicleDetailModal({
  vehicle,
  rentalDays,
  onClose,
  onBookNow,
}: VehicleDetailModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!vehicle) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-detail-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div>
            <p className="text-xs font-semibold text-red-600">
              {vehicle.categoryLabel} · {vehicle.kicker}
            </p>
            <h3
              id="vehicle-detail-title"
              className="text-xl font-bold text-slate-900"
            >
              {vehicle.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างรายละเอียดรถ"
            className="w-10 h-10 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="aspect-[16/9] w-full bg-slate-100 rounded-xl overflow-hidden">
            {!imgFailed ? (
              <img
                src={vehicle.image}
                alt={vehicle.name}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500">
                <CarFront className="w-12 h-12 mb-2" />
                <span className="text-sm font-medium">{vehicle.name}</span>
              </div>
            )}
          </div>

          {/* Clean Spec Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200">
            <div>
              <span className="text-xs text-slate-500 block">จำนวนที่นั่ง</span>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {vehicle.seats} ที่นั่ง
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">สัมภาระ</span>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {vehicle.luggage} ใบมาตรฐาน
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">ระบบเกียร์</span>
              <span className="text-sm font-bold text-slate-900">
                {vehicle.transmission}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">อัตราประหยัดน้ำมัน</span>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {vehicle.fuelEfficiency}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-2">
              รายละเอียดและจุดเด่น
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {vehicle.description}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {vehicle.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2 text-sm text-slate-700"
                >
                  <Check
                    className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
            <ShieldCheck
              className="w-5 h-5 text-slate-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900 block mb-0.5">
                เงื่อนไขการรับรถและมัดจำโปร่งใส
              </strong>
              วงเงินประกันความเสียหาย (มัดจำคืนเต็มจำนวนเมื่อคืนรถสภาพปกติ):{' '}
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatTHB(vehicle.depositAmount)}
              </span>{' '}
              ชำระ ณ วันรับรถ หรือเลือกซื้อประกัน SCDW เพิ่มเพื่อคุ้มครองไม่มีค่าเสียหายส่วนแรก
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-xs text-slate-500 block">
              อัตราเช่าสำหรับ {rentalDays} วัน (ก่อนหักส่วนลดโปรโมชั่น)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {formatTHB(vehicle.dailyRate * rentalDays)}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                ({formatTHB(vehicle.dailyRate)} / วัน)
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onBookNow(vehicle)}
            className="w-full sm:w-auto px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            ดำเนินการจองคันนี้
          </button>
        </div>
      </div>
    </div>
  );
}
