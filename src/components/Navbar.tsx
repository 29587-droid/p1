import { User } from 'firebase/auth';

interface NavbarProps {
  user: User | null;
  bookingCount: number;
  onOpenBookings: () => void;
}

export function Navbar({ user, bookingCount, onOpenBookings }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded"
        >
          Drive<span className="text-red-600">Plus</span>
        </a>

        {/* Zone 2: 4 single-line text navigation links */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#fleet"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            รุ่นรถเช่า
          </a>
          <a
            href="#promotions"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            โปรโมชั่น
          </a>
          <a
            href="#branches"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            จุดรับ-คืนรถ
          </a>
          <a
            href="#contact"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            ติดต่อเรา
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBookings}
            className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
          >
            {user
              ? bookingCount > 0
                ? `การจองของฉัน (${bookingCount})`
                : 'การจองของฉัน'
              : 'การจองของฉัน'}
          </button>
        </div>
      </div>
    </header>
  );
}
