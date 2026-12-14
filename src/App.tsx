import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { BranchesAndFooter } from './components/BranchesAndFooter';
import { BookingCheckoutModal } from './components/BookingCheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FleetSection } from './components/FleetSection';
import { HeroSection, SearchCriteria } from './components/HeroSection';
import { MyBookingsDrawer } from './components/MyBookingsDrawer';
import { Navbar } from './components/Navbar';
import { PromotionsSection } from './components/PromotionsSection';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import {
  BRANCH_LOCATIONS,
  calculateRentalDays,
  Vehicle,
} from './data/fleet';
import { auth } from './firebase';

function getDefaultDates() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const returnDay = new Date(tomorrow);
  returnDay.setDate(returnDay.getDate() + 3);
  return {
    pickupDate: tomorrow.toISOString().slice(0, 10),
    returnDate: returnDay.toISOString().slice(0, 10),
  };
}

export default function App() {
  const defaults = getDefaultDates();

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeBookingCount, setActiveBookingCount] = useState(0);

  const [criteria, setCriteria] = useState<SearchCriteria>({
    pickupLocation: BRANCH_LOCATIONS[0].name,
    returnLocation: BRANCH_LOCATIONS[0].name,
    pickupDate: defaults.pickupDate,
    pickupTime: '10:00',
    returnDate: defaults.returnDate,
    returnTime: '10:00',
    promoCode: 'DRIVE20',
  });

  const [inspectedVehicle, setInspectedVehicle] = useState<Vehicle | null>(null);
  const [checkoutVehicle, setCheckoutVehicle] = useState<Vehicle | null>(null);
  const [bookingsDrawerOpen, setBookingsDrawerOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const rentalDays = calculateRentalDays(criteria.pickupDate, criteria.returnDate);

  const handleScrollToFleet = () => {
    document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar
          user={user}
          bookingCount={activeBookingCount}
          onOpenBookings={() => setBookingsDrawerOpen(true)}
        />

        <main className="flex-1">
          <HeroSection
            criteria={criteria}
            onChangeCriteria={setCriteria}
            onSearchSubmit={handleScrollToFleet}
          />

          <FleetSection
            criteria={criteria}
            onInspectVehicle={(car) => setInspectedVehicle(car)}
            onSelectVehicle={(car) => setCheckoutVehicle(car)}
          />

          <PromotionsSection
            activePromoCode={criteria.promoCode}
            onApplyPromoCode={(code) =>
              setCriteria((prev) => ({ ...prev, promoCode: code }))
            }
          />

          <BranchesAndFooter
            onSelectBranch={(branchName) =>
              setCriteria((prev) => ({
                ...prev,
                pickupLocation: branchName,
                returnLocation: branchName,
              }))
            }
          />
        </main>

        {/* Vehicle Details Modal */}
        <VehicleDetailModal
          vehicle={inspectedVehicle}
          rentalDays={rentalDays}
          onClose={() => setInspectedVehicle(null)}
          onBookNow={(car) => {
            setInspectedVehicle(null);
            setCheckoutVehicle(car);
          }}
        />

        {/* Contiguous Online Booking & Payment Modal */}
        {checkoutVehicle && (
          <BookingCheckoutModal
            vehicle={checkoutVehicle}
            criteria={criteria}
            user={user}
            onClose={() => setCheckoutVehicle(null)}
            onBookingComplete={() => {
              setActiveBookingCount((prev) => prev + 1);
            }}
            onOpenMyBookings={() => setBookingsDrawerOpen(true)}
          />
        )}

        {/* My Bookings & Admin Drawer */}
        <MyBookingsDrawer
          open={bookingsDrawerOpen}
          user={user}
          authReady={authReady}
          onClose={() => setBookingsDrawerOpen(false)}
          onBookingsLoaded={setActiveBookingCount}
        />
      </div>
    </ErrorBoundary>
  );
}
