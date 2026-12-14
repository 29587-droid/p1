import { useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Ban,
  CalendarCheck,
  CheckCircle2,
  Clock,
  LogOut,
  RefreshCw,
  Shield,
  X,
} from 'lucide-react';
import {
  BookingRecord,
  BookingStatus,
  formatThaiDate,
  formatTHB,
  PaymentStatus,
} from '../data/fleet';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';

interface MyBookingsDrawerProps {
  open: boolean;
  user: User | null;
  authReady: boolean;
  onClose: () => void;
  onBookingsLoaded: (count: number) => void;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  confirmed: 'ยืนยันการจองแล้ว',
  active: 'กำลังเช่าใช้งาน',
  completed: 'คืนรถเสร็จสิ้น',
  cancelled: 'ยกเลิกแล้ว',
};

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  paid: 'ชำระเงินแล้ว',
  pending_verification: 'รอตรวจสอบยอดโอน',
  refunded: 'คืนเงินแล้ว',
};

export function MyBookingsDrawer({
  open,
  user,
  authReady,
  onClose,
  onBookingsLoaded,
}: MyBookingsDrawerProps) {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [adminBookings, setAdminBookings] = useState<BookingRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'my' | 'admin'>('my');
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  const isAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  const fetchMyBookings = async (uid: string) => {
    setLoading(true);
    setFeedback('');
    try {
      const q = query(
        collection(db, 'bookings'),
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(25)
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({
        ...(d.data() as BookingRecord),
        id: d.id,
      }));
      setBookings(list);
      onBookingsLoaded(list.filter((b) => b.status !== 'cancelled').length);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'bookings');
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminBookings = async () => {
    if (!isAdmin) return;
    setLoading(true);
    setFeedback('');
    try {
      const q = query(
        collection(db, 'bookings'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({
        ...(d.data() as BookingRecord),
        id: d.id,
      }));
      setAdminBookings(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setBookings([]);
      setAdminBookings([]);
      onBookingsLoaded(0);
      return;
    }
    fetchMyBookings(user.uid);
  }, [authReady, user?.uid]);

  useEffect(() => {
    if (open && user) {
      if (activeTab === 'admin' && isAdmin) {
        fetchAdminBookings();
      } else {
        fetchMyBookings(user.uid);
      }
    }
  }, [open, activeTab]);

  if (!open) return null;

  const handleSignIn = async () => {
    setAuthBusy(true);
    setFeedback('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setFeedback('เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      console.error(err);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCancelBooking = async (booking: BookingRecord) => {
    if (!booking.id || booking.status !== 'confirmed') return;
    setActionId(booking.id);
    try {
      await updateDoc(doc(db, 'bookings', booking.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      if (user) await fetchMyBookings(user.uid);
      setFeedback(`ยกเลิกรหัสการจอง ${booking.bookingCode} เรียบร้อยแล้ว`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${booking.id}`);
    } finally {
      setActionId(null);
    }
  };

  const handleAdminUpdate = async (
    booking: BookingRecord,
    nextStatus: BookingStatus,
    nextPayment: PaymentStatus
  ) => {
    if (!booking.id || !isAdmin) return;
    setActionId(booking.id);
    try {
      await updateDoc(doc(db, 'bookings', booking.id), {
        status: nextStatus,
        paymentStatus: nextPayment,
        updatedAt: serverTimestamp(),
      });
      await fetchAdminBookings();
      setFeedback(`อัปเดตสถานะ ${booking.bookingCode} สำเร็จ`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${booking.id}`);
    } finally {
      setActionId(null);
    }
  };

  const renderStatusIcon = (status: BookingStatus) => {
    if (status === 'cancelled') {
      return <Ban className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />;
    }
    if (status === 'completed') {
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />;
    }
    if (status === 'active') {
      return <Clock className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />;
    }
    return <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />;
  };

  const displayedList = activeTab === 'admin' && isAdmin ? adminBookings : bookings;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="my-bookings-title"
    >
      <div className="bg-white w-full max-w-xl h-full flex flex-col shadow-2xl border-l border-slate-200">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="my-bookings-title" className="text-lg font-bold text-slate-900">
              การจองของฉัน
            </h2>
            <p className="text-xs text-slate-500">
              ตรวจสอบสถานะการเช่าและใบเสร็จการชำระเงิน
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างการจองของฉัน"
            className="w-10 h-10 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Account & Tab Strip */}
        {user && (
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {user.displayName || 'สมาชิก DrivePlus'}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    activeTab === 'admin' && isAdmin
                      ? fetchAdminBookings()
                      : fetchMyBookings(user.uid)
                  }
                  aria-label="รีเฟรชรายการจอง"
                  className="p-2 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => signOut(auth)}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ออกจากระบบ</span>
                </button>
              </div>
            </div>

            {isAdmin && (
              <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveTab('my')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    activeTab === 'my'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  การจองส่วนตัว
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('admin')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === 'admin'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                  <span>จัดการทุกรายการ (Admin)</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {feedback && (
            <div className="p-3 bg-slate-100 border border-slate-200 rounded-lg text-xs font-medium text-slate-800">
              {feedback}
            </div>
          )}

          {!user ? (
            <div className="py-12 text-center space-y-4">
              <h3 className="text-lg font-bold text-slate-900">
                เข้าสู่ระบบเพื่อดูประวัติการจองของคุณ
              </h3>
              <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                เข้าสู่ระบบด้วยบัญชี Google เพื่อตรวจสอบรหัสการจอง ใบเสร็จชำระเงิน และจัดการการเดินทางทั้งหมด
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={handleSignIn}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {authBusy ? 'กำลังเชื่อมต่อ...' : 'เข้าสู่ระบบด้วย Google'}
              </button>
            </div>
          ) : loading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              กำลังโหลดข้อมูลการจอง...
            </div>
          ) : displayedList.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-base font-semibold text-slate-900">
                ยังไม่มีรายการจองในขณะนี้
              </p>
              <p className="text-sm text-slate-500">
                เลือกรถยนต์ที่ต้องการและทำการจองออนไลน์ได้ทันที
              </p>
            </div>
          ) : (
            displayedList.map((item) => (
              <div
                key={item.id || item.bookingCode}
                className="border border-slate-200 rounded-xl p-4 space-y-3 bg-white"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {item.bookingCode}
                    </span>
                    <h4 className="text-base font-bold text-slate-900">
                      {item.vehicleName}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                      {renderStatusIcon(item.status)}
                      <span>{STATUS_LABELS[item.status]}</span>
                    </span>
                    <span className="block text-xs text-slate-500 mt-0.5">
                      {PAYMENT_LABELS[item.paymentStatus]}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                  <p>
                    <strong className="text-slate-800">รับ-คืนรถ:</strong>{' '}
                    {formatThaiDate(item.pickupDate)} ({item.pickupTime}) →{' '}
                    {formatThaiDate(item.returnDate)} ({item.returnTime}) ·{' '}
                    <span className="tabular-nums">{item.rentalDays} วัน</span>
                  </p>
                  <p>
                    <strong className="text-slate-800">สาขา:</strong>{' '}
                    {item.pickupLocation}
                  </p>
                  <p>
                    <strong className="text-slate-800">ผู้เช่า:</strong>{' '}
                    {item.renterName} · {item.renterPhone}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-slate-500 block">
                      ชำระผ่าน{' '}
                      {item.paymentMethod === 'promptpay'
                        ? 'QR PromptPay'
                        : item.paymentMethod === 'credit_card'
                        ? `บัตรลงท้าย ${item.cardLast4 || '****'}`
                        : 'โอนผ่านธนาคาร'}
                    </span>
                    <span className="text-base font-extrabold text-red-600 tabular-nums">
                      {formatTHB(item.totalAmount)}
                    </span>
                  </div>

                  {activeTab === 'my' && item.status === 'confirmed' && (
                    <button
                      type="button"
                      disabled={actionId === item.id}
                      onClick={() => handleCancelBooking(item)}
                      className="px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {actionId === item.id ? 'กำลังยกเลิก...' : 'ยกเลิกการจอง'}
                    </button>
                  )}

                  {activeTab === 'admin' && isAdmin && (
                    <div className="flex flex-wrap items-center gap-2">
                      {item.paymentStatus === 'pending_verification' && (
                        <button
                          type="button"
                          disabled={actionId === item.id}
                          onClick={() =>
                            handleAdminUpdate(item, item.status, 'paid')
                          }
                          className="px-2.5 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-md cursor-pointer"
                        >
                          ยืนยันรับเงิน
                        </button>
                      )}
                      {item.status === 'confirmed' && (
                        <button
                          type="button"
                          disabled={actionId === item.id}
                          onClick={() =>
                            handleAdminUpdate(item, 'active', item.paymentStatus)
                          }
                          className="px-2.5 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-md cursor-pointer"
                        >
                          ส่งมอบรถแล้ว
                        </button>
                      )}
                      {item.status === 'active' && (
                        <button
                          type="button"
                          disabled={actionId === item.id}
                          onClick={() =>
                            handleAdminUpdate(item, 'completed', item.paymentStatus)
                          }
                          className="px-2.5 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-md cursor-pointer"
                        >
                          รับคืนรถเสร็จสิ้น
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
