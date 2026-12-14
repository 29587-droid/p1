import { useMemo, useState } from 'react';
import { CarFront } from 'lucide-react';
import {
  calculatePricingBreakdown,
  calculateRentalDays,
  formatTHB,
  Vehicle,
  VehicleCategory,
  VEHICLES,
} from '../data/fleet';
import type { SearchCriteria } from './HeroSection';

interface FleetSectionProps {
  criteria: SearchCriteria;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onInspectVehicle: (vehicle: Vehicle) => void;
}

type FilterOption = 'all' | VehicleCategory;
type SortOption = 'popular' | 'price_asc' | 'price_desc';

const CATEGORY_TABS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'eco', label: 'รถประหยัดน้ำมัน' },
  { id: 'sedan', label: 'รถเก๋ง' },
  { id: 'suv', label: 'รถครอบครัว SUV' },
  { id: 'van', label: 'รถตู้ VIP' },
];

export function FleetSection({
  criteria,
  onSelectVehicle,
  onInspectVehicle,
}: FleetSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FilterOption>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const rentalDays = calculateRentalDays(criteria.pickupDate, criteria.returnDate);

  const filteredVehicles = useMemo(() => {
    const base =
      activeCategory === 'all'
        ? VEHICLES
        : VEHICLES.filter((v) => v.category === activeCategory);

    if (sortBy === 'price_asc') {
      return [...base].sort((a, b) => a.dailyRate - b.dailyRate);
    }
    if (sortBy === 'price_desc') {
      return [...base].sort((a, b) => b.dailyRate - a.dailyRate);
    }
    return [...base].sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)));
  }, [activeCategory, sortBy]);

  return (
    <section id="fleet" className="py-16 lg:py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-wider text-red-600 uppercase mb-2">
              DRIVEPLUS FLEET
            </p>
            <h2
              className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              แนะนำรถยอดนิยม พร้อมให้บริการทันที
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              แสดงราคาคำนวณสำหรับเช่า{' '}
              <span className="font-semibold text-slate-900 tabular-nums">
                {rentalDays} วัน
              </span>{' '}
              ณ {criteria.pickupLocation}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Interactive Filter Segmented Control */}
            <div
              role="tablist"
              aria-label="ประเภทรถยนต์"
              className="flex items-center flex-wrap gap-1 p-1 bg-slate-200/75 rounded-lg"
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <select
              aria-label="เรียงลำดับรถเช่า"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-9 px-3 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              <option value="popular">เรียงตาม: รุ่นยอดนิยม</option>
              <option value="price_asc">ราคา: ต่ำไปสูง</option>
              <option value="price_desc">ราคา: สูงไปต่ำ</option>
            </select>
          </div>
        </div>

        {/* 3-Column Vehicle Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVehicles.map((car) => {
            const pricing = calculatePricingBreakdown({
              dailyRate: car.dailyRate,
              rentalDays,
              selectedAddons: [],
              promoCode: criteria.promoCode,
            });
            const isBroken = failedImages[car.id];

            return (
              <article
                key={car.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                {/* 4:3 Studio Photo Area */}
                <button
                  type="button"
                  onClick={() => onInspectVehicle(car)}
                  className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  {!isBroken ? (
                    <img
                      src={car.image}
                      alt={`${car.name} — ${car.subtitle}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [car.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-6">
                      <CarFront className="w-10 h-10 mb-2" aria-hidden="true" />
                      <span className="text-sm font-semibold text-slate-700">
                        {car.name}
                      </span>
                    </div>
                  )}
                </button>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Single subtle text kicker (zero pill clusters) */}
                    <p className="text-xs font-semibold text-red-600 mb-1">
                      {car.categoryLabel} · {car.kicker}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900 leading-snug">
                      {car.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {car.seats} ที่นั่ง · {car.transmission} · {car.engine}{' '}
                      {car.fuelType}
                    </p>
                    <p className="text-sm text-slate-600 mt-3 leading-relaxed line-clamp-2">
                      {car.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <div className="flex items-baseline justify-between gap-2 mb-4">
                      <div>
                        <span className="text-xs text-slate-500 line-through mr-2 tabular-nums">
                          {formatTHB(car.originalRate)}
                        </span>
                        <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                          {formatTHB(car.dailyRate)}
                        </span>
                        <span className="text-xs text-slate-500"> / วัน</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-slate-500 block">
                          รวม {rentalDays} วัน
                          {pricing.discountPercent > 0
                            ? ` (-${pricing.discountPercent}%)`
                            : ''}
                        </span>
                        <span className="text-sm font-bold text-red-600 tabular-nums">
                          {formatTHB(pricing.totalAmount)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onInspectVehicle(car)}
                        className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        ดูรายละเอียด
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectVehicle(car)}
                        className="px-4 py-2.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        จองคันนี้
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
