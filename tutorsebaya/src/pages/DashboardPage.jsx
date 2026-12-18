/**
- Dashboard terpadu untuk 3 peran:
- 1. Mahasiswa (riwayat booking, bayar simulasi, batalkan)
- 2. Mentor (pesanan masuk, terima/tolak/selesai + balasan, edit profil)
- 3. Admin (verifikasi mentor, kelola kategori & mata kuliah, pantau booking)
 */
import React, { useState, useEffect, useMemo } from 'react';
import {
    RefreshCw,
    ClipboardList,
    GraduationCap,
    ShieldCheck,
    Clock,
    CheckCircle2,
    Award,
    Calendar,
    Search,
    MapPin,
    Wallet,
    MessageSquare,
    QrCode,
    XCircle,
    Users,
    Trash2,
    BookOpen,
    Plus,
} from 'lucide-react';
import {
    BOOKING_STATUS_META,
    MENTOR_STATUS_META,
    PAYMENT_STATUS_META,
    formatRupiah,
    formatTanggal,
} from '../utils/helpers';
import {
    Avatar,
    StatusBadge,
    MethodChip,
    StatCard,
    Modal,
    EmptyState,
} from '../components/ui/Primitives';
import { MentorProfileForm } from '../components/mentor/MentorProfileForm';
import { MentorReplyModal, PaymentSimPanel } from '../components/modals/AppModals';

export function DashboardPage({
    currentUser,
    categories,
    courses,
    mentors,
    myMentorRecord,
    myMentorCourseIds,
    mentorCourseMap,
    profilesMap,
    bookings,
    onRefresh,
    refreshing,
    onCancelBooking,
    onSimulatePayBooking,
    onUpdateBookingByMentor,
    onSaveMentorApplication,
    onAdminUpdateMentorStatus,
    onAdminDeleteMentor,
    onAdminAddCategory,
    onAdminDeleteCategory,
    onAdminAddCourse,
    onAdminDeleteCourse,
    onOpenConfirm,
    onNavigate,
}) {
    const isAdmin = currentUser?.role === 'admin';
    const isApprovedMentor = myMentorRecord?.status === 'approved';

    const [activeTab, setActiveTab] = useState(isAdmin ? 'admin' : 'student');
    const [studentFilter, setStudentFilter] = useState('all');
    const [mentorSubTab, setMentorSubTab] = useState('incoming');
    const [adminSubTab, setAdminSubTab] = useState('mentors');
    const [adminMentorFilter, setAdminMentorFilter] = useState('all');

    const [replyModal, setReplyModal] = useState({ open: false, booking: null, targetStatus: null });
    const [payLaterBooking, setPayLaterBooking] = useState(null);
    const [payBusy, setPayBusy] = useState(false);

    const [newCategory, setNewCategory] = useState({ name: '', description: '' });
    const [newCourse, setNewCourse] = useState({
        category_id: categories[0]?.id || '',
        name: '',
        level: 'Dasar',
    });

    useEffect(() => {
        if (!newCourse.category_id && categories[0]?.id) {
            setNewCourse((prev) => ({ ...prev, category_id: categories[0].id }));
        }
    }, [categories, newCourse.category_id]);

    // Arahkan Admin langsung ke Panel Admin & jaga sinkronisasi tab saat role berubah
    useEffect(() => {
        if (isAdmin) {
            if (activeTab !== 'admin') setActiveTab('admin');
            return;
        }
        if (activeTab === 'mentor' && !isApprovedMentor) setActiveTab('student');
        if (activeTab === 'admin') setActiveTab('student');
    }, [isApprovedMentor, isAdmin, activeTab]);

    // Peta lookup cepat
    const mentorMap = useMemo(() => {
        const m = new Map();
        mentors.forEach((item) => m.set(item.id, item));
        return m;
    }, [mentors]);

    const courseMap = useMemo(() => {
        const m = new Map();
        courses.forEach((item) => m.set(item.id, item));
        return m;
    }, [courses]);

    const categoryMap = useMemo(() => {
        const m = new Map();
        categories.forEach((item) => m.set(item.id, item));
        return m;
    }, [categories]);

    const myStudentBookings = useMemo(
        () =>
            bookings
                .filter((b) => b.student_id === currentUser.id)
                .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))),
        [bookings, currentUser.id]
    );

    const filteredStudentBookings = useMemo(() => {
        if (studentFilter === 'all') return myStudentBookings;
        if (studentFilter === 'closed') {
            return myStudentBookings.filter((b) => ['rejected', 'cancelled'].includes(b.booking_status));
        }
        return myStudentBookings.filter((b) => b.booking_status === studentFilter);
    }, [myStudentBookings, studentFilter]);

    const myIncomingBookings = useMemo(() => {
        if (!myMentorRecord) return [];
        return bookings
            .filter((b) => b.mentor_id === myMentorRecord.id)
            .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    }, [bookings, myMentorRecord]);

    const mentorEstimatedIncome = useMemo(
        () =>
            myIncomingBookings
                .filter((b) => ['accepted', 'completed'].includes(b.booking_status))
                .reduce((sum, b) => sum + Number(b.total_price || 0), 0),
        [myIncomingBookings]
    );

    const adminPendingMentorCount = mentors.filter((m) => m.status === 'pending').length;
    const adminFilteredMentors = useMemo(() => {
        const sorted = [...mentors].sort((a, b) => {
            if (a.status === 'pending' && b.status !== 'pending') return -1;
            if (a.status !== 'pending' && b.status === 'pending') return 1;
            return String(b.created_at || '').localeCompare(String(a.created_at || ''));
        });
        if (adminMentorFilter === 'all') return sorted;
        return sorted.filter((m) => m.status === adminMentorFilter);
    }, [mentors, adminMentorFilter]);

    const pendingIncomingCount = myIncomingBookings.filter(
        (b) => b.booking_status === 'pending'
    ).length;

    const tabs = isAdmin
        ? [
            {
                id: 'admin',
                label: 'Panel Admin',
                icon: ShieldCheck,
                badge: adminPendingMentorCount,
            },
        ]
        : [
            {
                id: 'student',
                label: 'Pesanan Saya',
                icon: ClipboardList,
                badge: 0,
            },
            ...(isApprovedMentor
                ? [
                    {
                        id: 'mentor',
                        label: 'Dashboard Mentor',
                        icon: GraduationCap,
                        badge: pendingIncomingCount,
                    },
                ]
                : []),
        ];

    return (
        <div className="space-y-6">
            {/* Header Dashboard */}
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
                <div className="flex items-center gap-4">
                    <Avatar name={currentUser.full_name} size="lg" />
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                                Halo, {currentUser.full_name}
                            </h1>
                            <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-violet-800">
                                {currentUser.role}
                            </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                            {currentUser.email}
                            {currentUser.nim ? ` • NIM ${currentUser.nim}` : ''}
                            {currentUser.faculty_major ? ` • ${currentUser.faculty_major}` : ''}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={refreshing}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50/70 px-4 py-2.5 text-xs font-bold text-violet-700 transition hover:bg-violet-100 disabled:opacity-60"
                >
                    <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                    Segarkan Data
                </button>
            </div>

            {/* Info jika pendaftaran mentor masih pending (non-admin) */}
            {!isAdmin && myMentorRecord && myMentorRecord.status === 'pending' && (
                <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs font-medium text-amber-900 sm:text-sm">
                        Pendaftaran mentor kamu atas nama <strong>{myMentorRecord.display_name}</strong> sedang
                        menunggu verifikasi Admin. Tab <strong>Dashboard Mentor</strong> akan otomatis aktif
                        begitu disetujui.
                    </p>
                    <button
                        type="button"
                        onClick={() => onNavigate('become-mentor')}
                        className="shrink-0 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                    >
                        Lihat Status
                    </button>
                </div>
            )}

            {/* Switcher Tab Utama (hanya muncul bila ada lebih dari 1 tab) */}
            {tabs.length > 1 && (
                <div className="flex flex-wrap gap-2 rounded-2xl border border-violet-100 bg-white p-1.5 shadow-sm">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${active
                                    ? 'bg-violet-700 text-white shadow-sm'
                                    : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                                    }`}
                            >
                                <Icon className="h-4 w-4" />
                                {tab.label}
                                {tab.badge > 0 && (
                                    <span
                                        className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${active ? 'bg-white text-violet-700' : 'bg-violet-700 text-white'
                                            }`}
                                    >
                                        {tab.badge}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* ================= TAB 1: PESANAN SAYA (MAHASISWA) ================= */}
            {activeTab === 'student' && !isAdmin && (
                <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        <StatCard
                            label="Menunggu"
                            value={myStudentBookings.filter((b) => b.booking_status === 'pending').length}
                            icon={Clock}
                            tone="amber"
                        />
                        <StatCard
                            label="Diterima"
                            value={myStudentBookings.filter((b) => b.booking_status === 'accepted').length}
                            icon={CheckCircle2}
                            tone="emerald"
                        />
                        <StatCard
                            label="Selesai"
                            value={myStudentBookings.filter((b) => b.booking_status === 'completed').length}
                            icon={Award}
                            tone="violet"
                        />
                        <StatCard
                            label="Total Pesanan"
                            value={myStudentBookings.length}
                            icon={ClipboardList}
                            tone="indigo"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {[
                            { id: 'all', label: 'Semua' },
                            { id: 'pending', label: 'Menunggu' },
                            { id: 'accepted', label: 'Diterima' },
                            { id: 'completed', label: 'Selesai' },
                            { id: 'closed', label: 'Ditolak / Dibatalkan' },
                        ].map((f) => (
                            <button
                                key={f.id}
                                type="button"
                                onClick={() => setStudentFilter(f.id)}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${studentFilter === f.id
                                    ? 'border-violet-700 bg-violet-700 text-white'
                                    : 'border-slate-200 bg-white text-slate-600 hover:border-violet-200'
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    {filteredStudentBookings.length === 0 ? (
                        <EmptyState
                            icon={Calendar}
                            title="Belum ada pesanan sesi belajar"
                            description="Cari mentor mata kuliah praktikum yang cocok di direktori dan pesan sesi pertamamu sekarang."
                            action={
                                <button
                                    type="button"
                                    onClick={() => onNavigate('directory')}
                                    className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-800"
                                >
                                    <Search className="h-4 w-4" />
                                    Cari Tutor Sekarang
                                </button>
                            }
                        />
                    ) : (
                        <div className="space-y-4">
                            {filteredStudentBookings.map((b) => {
                                const mentor = mentorMap.get(b.mentor_id);
                                const course = courseMap.get(b.course_id);
                                const canPayNow =
                                    b.payment_status === 'unpaid' &&
                                    b.payment_method !== 'Tunai di Warkop' &&
                                    !['rejected', 'cancelled'].includes(b.booking_status);
                                const canCancel = b.booking_status === 'pending';

                                return (
                                    <div
                                        key={b.id}
                                        className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm"
                                    >
                                        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-3.5 sm:flex-row sm:items-start">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="text-base font-bold text-slate-900">
                                                        {course?.name || 'Mata Kuliah'}
                                                    </h3>
                                                    <MethodChip method={b.method} />
                                                </div>
                                                <p className="mt-1 text-xs font-medium text-slate-500">
                                                    Mentor:{' '}
                                                    <strong className="text-slate-700">
                                                        {mentor?.display_name || 'Mentor'}
                                                    </strong>
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <StatusBadge meta={PAYMENT_STATUS_META[b.payment_status]} />
                                                <StatusBadge meta={BOOKING_STATUS_META[b.booking_status]} />
                                            </div>
                                        </div>

                                        <div className="mt-3.5 grid grid-cols-1 gap-3 text-xs text-slate-600 sm:grid-cols-3">
                                            <p className="flex items-center gap-1.5">
                                                <Calendar className="h-3.5 w-3.5 text-violet-600" />
                                                {formatTanggal(b.session_date)} • {b.session_time} ({b.duration_hours} jam)
                                            </p>
                                            <p className="flex items-center gap-1.5">
                                                <MapPin className="h-3.5 w-3.5 text-amber-600" />
                                                <span className="truncate">{b.location_note || b.method}</span>
                                            </p>
                                            <p className="flex items-center gap-1.5 font-bold text-violet-800">
                                                <Wallet className="h-3.5 w-3.5" />
                                                {formatRupiah(b.total_price)} • {b.payment_method}
                                            </p>
                                        </div>

                                        {b.topic_notes && (
                                            <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
                                                <span className="font-bold text-slate-700">Catatan kamu: </span>
                                                {b.topic_notes}
                                            </div>
                                        )}

                                        {b.mentor_reply && (
                                            <div className="mt-2.5 flex items-start gap-2 rounded-2xl border border-violet-200 bg-violet-50/70 p-3 text-xs text-violet-900">
                                                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-violet-700" />
                                                <div>
                                                    <span className="font-bold">Balasan Mentor: </span>
                                                    {b.mentor_reply}
                                                </div>
                                            </div>
                                        )}

                                        {(canPayNow || canCancel) && (
                                            <div className="mt-4 flex flex-wrap justify-end gap-2">
                                                {canPayNow && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setPayLaterBooking(b)}
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                                                    >
                                                        <QrCode className="h-3.5 w-3.5" />
                                                        Bayar Sekarang (Simulasi)
                                                    </button>
                                                )}
                                                {canCancel && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onOpenConfirm({
                                                                title: 'Batalkan Pesanan Sesi?',
                                                                message:
                                                                    'Pesanan yang dibatalkan tidak bisa diaktifkan kembali. Yakin ingin membatalkan?',
                                                                confirmLabel: 'Ya, Batalkan',
                                                                variant: 'danger',
                                                                onConfirm: () => onCancelBooking(b.id),
                                                            })
                                                        }
                                                        className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                                                    >
                                                        Batalkan Pesanan
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* ================= TAB 2: DASHBOARD MENTOR ================= */}
            {activeTab === 'mentor' && isApprovedMentor && !isAdmin && (
                <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        <StatCard
                            label="Menunggu Konfirmasi"
                            value={pendingIncomingCount}
                            icon={Clock}
                            tone="amber"
                        />
                        <StatCard
                            label="Sesi Diterima"
                            value={myIncomingBookings.filter((b) => b.booking_status === 'accepted').length}
                            icon={CheckCircle2}
                            tone="emerald"
                        />
                        <StatCard
                            label="Sesi Selesai"
                            value={myIncomingBookings.filter((b) => b.booking_status === 'completed').length}
                            icon={Award}
                            tone="violet"
                        />
                        <StatCard
                            label="Estimasi Pendapatan"
                            value={formatRupiah(mentorEstimatedIncome)}
                            icon={Wallet}
                            tone="indigo"
                        />
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setMentorSubTab('incoming')}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${mentorSubTab === 'incoming'
                                ? 'bg-violet-100 text-violet-800'
                                : 'bg-white text-slate-600 hover:bg-slate-50'
                                }`}
                        >
                            Pesanan Masuk ({myIncomingBookings.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setMentorSubTab('profile')}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${mentorSubTab === 'profile'
                                ? 'bg-violet-100 text-violet-800'
                                : 'bg-white text-slate-600 hover:bg-slate-50'
                                }`}
                        >
                            Edit Profil &amp; Jadwal
                        </button>
                    </div>

                    {mentorSubTab === 'incoming' ? (
                        myIncomingBookings.length === 0 ? (
                            <EmptyState
                                icon={ClipboardList}
                                title="Belum ada pesanan masuk"
                                description="Pastikan profil, tarif, dan jadwal luang kamu sudah menarik supaya mahasiswa mudah menemukanmu."
                            />
                        ) : (
                            <div className="space-y-4">
                                {myIncomingBookings.map((b) => {
                                    const student = profilesMap.get(b.student_id);
                                    const course = courseMap.get(b.course_id);
                                    return (
                                        <div
                                            key={b.id}
                                            className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm"
                                        >
                                            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-3.5 sm:flex-row sm:items-start">
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="text-base font-bold text-slate-900">
                                                            {student?.full_name || 'Mahasiswa'}
                                                        </h3>
                                                        <MethodChip method={b.method} />
                                                    </div>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        Matkul:{' '}
                                                        <strong className="text-violet-700">{course?.name || '-'}</strong>
                                                        {student?.faculty_major ? ` • ${student.faculty_major}` : ''}
                                                        {student?.whatsapp ? ` • WA: ${student.whatsapp}` : ''}
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <StatusBadge meta={PAYMENT_STATUS_META[b.payment_status]} />
                                                    <StatusBadge meta={BOOKING_STATUS_META[b.booking_status]} />
                                                </div>
                                            </div>

                                            <div className="mt-3.5 grid grid-cols-1 gap-3 text-xs text-slate-600 sm:grid-cols-3">
                                                <p className="flex items-center gap-1.5">
                                                    <Calendar className="h-3.5 w-3.5 text-violet-600" />
                                                    {formatTanggal(b.session_date)} • {b.session_time} ({b.duration_hours}{' '}
                                                    jam)
                                                </p>
                                                <p className="flex items-center gap-1.5">
                                                    <MapPin className="h-3.5 w-3.5 text-amber-600" />
                                                    <span>{b.location_note || b.method}</span>
                                                </p>
                                                <p className="flex items-center gap-1.5 font-bold text-violet-800">
                                                    <Wallet className="h-3.5 w-3.5" />
                                                    {formatRupiah(b.total_price)} ({b.payment_method})
                                                </p>
                                            </div>

                                            {b.topic_notes && (
                                                <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
                                                    <span className="font-bold text-slate-700">Kendala Mahasiswa: </span>
                                                    {b.topic_notes}
                                                </div>
                                            )}

                                            {b.mentor_reply && (
                                                <div className="mt-2.5 rounded-2xl border border-violet-200 bg-violet-50/70 p-3 text-xs text-violet-900">
                                                    <span className="font-bold">Balasanmu: </span>
                                                    {b.mentor_reply}
                                                </div>
                                            )}

                                            <div className="mt-4 flex flex-wrap justify-end gap-2">
                                                {b.booking_status === 'pending' && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setReplyModal({
                                                                    open: true,
                                                                    booking: b,
                                                                    targetStatus: 'rejected',
                                                                    studentName: student?.full_name,
                                                                })
                                                            }
                                                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                                                        >
                                                            <XCircle className="h-3.5 w-3.5" />
                                                            Tolak
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setReplyModal({
                                                                    open: true,
                                                                    booking: b,
                                                                    targetStatus: 'accepted',
                                                                    studentName: student?.full_name,
                                                                })
                                                            }
                                                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                                                        >
                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                            Terima Sesi
                                                        </button>
                                                    </>
                                                )}
                                                {b.booking_status === 'accepted' && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setReplyModal({
                                                                open: true,
                                                                booking: b,
                                                                targetStatus: 'completed',
                                                                studentName: student?.full_name,
                                                            })
                                                        }
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-4 py-2 text-xs font-bold text-white hover:bg-violet-800"
                                                    >
                                                        <Award className="h-3.5 w-3.5" />
                                                        Tandai Selesai
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )
                    ) : (
                        <div className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
                            <MentorProfileForm
                                initialData={myMentorRecord}
                                initialCourseIds={myMentorCourseIds}
                                categories={categories}
                                courses={courses}
                                submitLabel="Simpan Pembaruan Profil"
                                onSubmit={onSaveMentorApplication}
                            />
                        </div>
                    )}
                </div>
            )}

            {/* ================= TAB 3: PANEL ADMIN ================= */}
            {activeTab === 'admin' && isAdmin && (
                <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        <StatCard
                            label="Mentor Aktif"
                            value={mentors.filter((m) => m.status === 'approved').length}
                            icon={ShieldCheck}
                            tone="emerald"
                        />
                        <StatCard
                            label="Pending Verifikasi"
                            value={adminPendingMentorCount}
                            icon={Clock}
                            tone="amber"
                        />
                        <StatCard
                            label="Total Mata Kuliah"
                            value={courses.length}
                            icon={BookOpen}
                            tone="violet"
                        />
                        <StatCard
                            label="Seluruh Booking"
                            value={bookings.length}
                            icon={ClipboardList}
                            tone="indigo"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {[
                            { id: 'mentors', label: `Verifikasi Mentor (${mentors.length})` },
                            { id: 'catalog', label: 'Kategori & Mata Kuliah' },
                            { id: 'bookings', label: `Pantau Booking (${bookings.length})` },
                        ].map((st) => (
                            <button
                                key={st.id}
                                type="button"
                                onClick={() => setAdminSubTab(st.id)}
                                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${adminSubTab === st.id
                                    ? 'bg-violet-100 text-violet-800'
                                    : 'bg-white text-slate-600 hover:bg-slate-50'
                                    }`}
                            >
                                {st.label}
                            </button>
                        ))}
                    </div>

                    {adminSubTab === 'mentors' && (
                        <div className="space-y-4">
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { id: 'all', label: 'Semua' },
                                    { id: 'pending', label: 'Pending' },
                                    { id: 'approved', label: 'Disetujui' },
                                    { id: 'rejected', label: 'Ditolak' },
                                ].map((f) => (
                                    <button
                                        key={f.id}
                                        type="button"
                                        onClick={() => setAdminMentorFilter(f.id)}
                                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${adminMentorFilter === f.id
                                            ? 'border-violet-700 bg-violet-700 text-white'
                                            : 'border-slate-200 bg-white text-slate-600 hover:border-violet-200'
                                            }`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>

                            {adminFilteredMentors.length === 0 ? (
                                <EmptyState
                                    icon={Users}
                                    title="Belum ada data mentor pada filter ini"
                                    description="Pendaftaran mentor baru dari mahasiswa akan muncul di halaman ini untuk kamu verifikasi."
                                />
                            ) : (
                                <div className="space-y-4">
                                    {adminFilteredMentors.map((m) => {
                                        const mCourses = mentorCourseMap.get(m.id) || [];
                                        const owner = profilesMap.get(m.user_id);
                                        return (
                                            <div
                                                key={m.id}
                                                className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm"
                                            >
                                                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-3.5 sm:flex-row sm:items-start">
                                                    <div className="flex items-start gap-3">
                                                        <Avatar name={m.display_name} size="md" />
                                                        <div>
                                                            <h3 className="text-base font-bold text-slate-900">
                                                                {m.display_name}
                                                            </h3>
                                                            <p className="text-xs text-slate-500">
                                                                {m.major} • Smt {m.semester} •{' '}
                                                                <strong className="text-violet-700">
                                                                    {formatRupiah(m.hourly_rate)}/jam
                                                                </strong>
                                                            </p>
                                                            {owner && (
                                                                <p className="mt-0.5 text-[11px] text-slate-400">
                                                                    Akun: {owner.email}
                                                                    {owner.whatsapp ? ` • WA: ${owner.whatsapp}` : ''}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <StatusBadge meta={MENTOR_STATUS_META[m.status]} />
                                                </div>

                                                <p className="mt-3 text-sm font-semibold text-slate-800">{m.headline}</p>
                                                {m.bio && <p className="mt-1 text-xs text-slate-600">{m.bio}</p>}
                                                {m.experience_note && (
                                                    <p className="mt-2 text-xs text-slate-500">
                                                        <strong>Pengalaman:</strong> {m.experience_note}
                                                    </p>
                                                )}

                                                <div className="mt-3 flex flex-wrap gap-1.5">
                                                    {(m.methods || []).map((method) => (
                                                        <MethodChip key={method} method={method} />
                                                    ))}
                                                    {mCourses.map((c) => (
                                                        <span
                                                            key={c.id}
                                                            className="rounded-lg bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700"
                                                        >
                                                            {c.name}
                                                        </span>
                                                    ))}
                                                </div>

                                                <div className="mt-4 flex flex-wrap justify-end gap-2">
                                                    {m.status !== 'approved' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => onAdminUpdateMentorStatus(m.id, 'approved')}
                                                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                                                        >
                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                            Setujui Mentor
                                                        </button>
                                                    )}
                                                    {m.status !== 'rejected' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => onAdminUpdateMentorStatus(m.id, 'rejected')}
                                                            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                                                        >
                                                            <XCircle className="h-3.5 w-3.5" />
                                                            Tolak
                                                        </button>
                                                    )}
                                                    {m.status !== 'pending' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => onAdminUpdateMentorStatus(m.id, 'pending')}
                                                            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                                        >
                                                            Set Pending
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onOpenConfirm({
                                                                title: 'Hapus Data Mentor?',
                                                                message: `Profil mentor "${m.display_name}" beserta seluruh booking terkaitnya akan dihapus.`,
                                                                confirmLabel: 'Ya, Hapus',
                                                                variant: 'danger',
                                                                onConfirm: () => onAdminDeleteMentor(m.id),
                                                            })
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        Hapus
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {adminSubTab === 'catalog' && (
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                            <div className="space-y-4 rounded-3xl border border-violet-100 bg-white p-5 shadow-sm">
                                <h3 className="text-base font-bold text-slate-900">Kelola Kategori Jurusan</h3>
                                <form
                                    onSubmit={async (e) => {
                                        e.preventDefault();
                                        if (!newCategory.name.trim()) return;
                                        const ok = await onAdminAddCategory(newCategory);
                                        if (ok) setNewCategory({ name: '', description: '' });
                                    }}
                                    className="space-y-2.5 rounded-2xl bg-violet-50/50 p-4"
                                >
                                    <input
                                        type="text"
                                        required
                                        value={newCategory.name}
                                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                                        placeholder="Nama kategori baru (misal: Hukum & Syariah)"
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                                    />
                                    <input
                                        type="text"
                                        value={newCategory.description}
                                        onChange={(e) =>
                                            setNewCategory({ ...newCategory, description: e.target.value })
                                        }
                                        placeholder="Deskripsi singkat kategori..."
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                                    />
                                    <button
                                        type="submit"
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-4 py-2 text-xs font-bold text-white hover:bg-violet-800"
                                    >
                                        <Plus className="h-4 w-4" />
                                        Tambah Kategori
                                    </button>
                                </form>

                                <div className="space-y-2">
                                    {categories.map((cat) => (
                                        <div
                                            key={cat.id}
                                            className="flex items-start justify-between gap-3 rounded-2xl border border-slate-100 p-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-slate-900">{cat.name}</p>
                                                <p className="text-xs text-slate-500">{cat.description || cat.slug}</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onOpenConfirm({
                                                        title: 'Hapus Kategori?',
                                                        message: `Menghapus "${cat.name}" juga akan menghapus mata kuliah di dalamnya (selama belum dipakai pada booking).`,
                                                        confirmLabel: 'Hapus',
                                                        variant: 'danger',
                                                        onConfirm: () => onAdminDeleteCategory(cat.id),
                                                    })
                                                }
                                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                                aria-label={`Hapus ${cat.name}`}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4 rounded-3xl border border-violet-100 bg-white p-5 shadow-sm">
                                <h3 className="text-base font-bold text-slate-900">Kelola Mata Kuliah</h3>
                                <form
                                    onSubmit={async (e) => {
                                        e.preventDefault();
                                        if (!newCourse.category_id || !newCourse.name.trim()) return;
                                        const ok = await onAdminAddCourse(newCourse);
                                        if (ok) setNewCourse((prev) => ({ ...prev, name: '' }));
                                    }}
                                    className="space-y-2.5 rounded-2xl bg-violet-50/50 p-4"
                                >
                                    <select
                                        value={newCourse.category_id}
                                        onChange={(e) => setNewCourse({ ...newCourse, category_id: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                                    >
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                        <input
                                            type="text"
                                            required
                                            value={newCourse.name}
                                            onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                                            placeholder="Nama mata kuliah"
                                            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-violet-500 sm:col-span-2"
                                        />
                                        <select
                                            value={newCourse.level}
                                            onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value })}
                                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500"
                                        >
                                            <option value="Dasar">Dasar</option>
                                            <option value="Menengah">Menengah</option>
                                            <option value="Lanjut">Lanjut</option>
                                        </select>
                                    </div>
                                    <button
                                        type="submit"
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-4 py-2 text-xs font-bold text-white hover:bg-violet-800"
                                    >
                                        <Plus className="h-4 w-4" />
                                        Tambah Mata Kuliah
                                    </button>
                                </form>

                                <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                                    {courses.map((c) => (
                                        <div
                                            key={c.id}
                                            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 px-3.5 py-2.5"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-900">{c.name}</p>
                                                <p className="text-[11px] text-slate-500">
                                                    {categoryMap.get(c.category_id)?.name || '-'} • {c.level}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onOpenConfirm({
                                                        title: 'Hapus Mata Kuliah?',
                                                        message: `Hapus "${c.name}" dari daftar mata kuliah?`,
                                                        confirmLabel: 'Hapus',
                                                        variant: 'danger',
                                                        onConfirm: () => onAdminDeleteCourse(c.id),
                                                    })
                                                }
                                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                                aria-label={`Hapus ${c.name}`}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {adminSubTab === 'bookings' && (
                        <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm">
                            {bookings.length === 0 ? (
                                <div className="p-8 text-center text-sm text-slate-500">
                                    Belum ada transaksi pemesanan yang tercatat.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[760px] text-left text-xs">
                                        <thead className="border-b border-violet-100 bg-violet-50/70 text-[11px] font-bold uppercase tracking-wide text-violet-900">
                                            <tr>
                                                <th className="px-4 py-3">Mahasiswa</th>
                                                <th className="px-4 py-3">Mentor</th>
                                                <th className="px-4 py-3">Mata Kuliah</th>
                                                <th className="px-4 py-3">Jadwal &amp; Metode</th>
                                                <th className="px-4 py-3">Total &amp; Bayar</th>
                                                <th className="px-4 py-3">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {bookings.map((b) => {
                                                const student = profilesMap.get(b.student_id);
                                                const mentor = mentorMap.get(b.mentor_id);
                                                const course = courseMap.get(b.course_id);
                                                return (
                                                    <tr key={b.id} className="hover:bg-violet-50/20">
                                                        <td className="px-4 py-3 font-semibold text-slate-900">
                                                            {student?.full_name || 'Mahasiswa'}
                                                        </td>
                                                        <td className="px-4 py-3 text-slate-700">
                                                            {mentor?.display_name || 'Mentor'}
                                                        </td>
                                                        <td className="px-4 py-3 text-slate-700">{course?.name || '-'}</td>
                                                        <td className="px-4 py-3 text-slate-600">
                                                            {formatTanggal(b.session_date)}, {b.session_time}
                                                            <div className="mt-1">
                                                                <MethodChip method={b.method} />
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <p className="font-bold text-violet-800 tabular-nums">
                                                                {formatRupiah(b.total_price)}
                                                            </p>
                                                            <p className="mt-0.5 text-[11px] text-slate-500">
                                                                {b.payment_method}
                                                            </p>
                                                            <div className="mt-1">
                                                                <StatusBadge meta={PAYMENT_STATUS_META[b.payment_status]} />
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <StatusBadge meta={BOOKING_STATUS_META[b.booking_status]} />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Modal Balasan Mentor */}
            <MentorReplyModal
                actionState={replyModal}
                onClose={() => setReplyModal({ open: false, booking: null, targetStatus: null })}
                onConfirm={onUpdateBookingByMentor}
            />

            {/* Modal Lanjutkan Pembayaran Simulasi */}
            <Modal
                open={Boolean(payLaterBooking)}
                onClose={() => setPayLaterBooking(null)}
                title="Selesaikan Simulasi Pembayaran"
                subtitle={
                    payLaterBooking
                        ? `${courseMap.get(payLaterBooking.course_id)?.name || 'Sesi Belajar'} • ${payLaterBooking.payment_method
                        }`
                        : ''
                }
                maxWidth="max-w-md"
            >
                {payLaterBooking && (
                    <PaymentSimPanel
                        paymentMethod={payLaterBooking.payment_method}
                        totalPrice={payLaterBooking.total_price}
                        busy={payBusy}
                        onConfirmPaid={async () => {
                            setPayBusy(true);
                            try {
                                await onSimulatePayBooking(payLaterBooking.id);
                                setPayLaterBooking(null);
                            } finally {
                                setPayBusy(false);
                            }
                        }}
                    />
                )}
            </Modal>
        </div>
    );
}