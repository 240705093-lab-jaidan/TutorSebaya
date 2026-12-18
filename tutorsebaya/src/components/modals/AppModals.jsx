/**
 * Kumpulan modal & panel interaktif utama:
 * AuthModal, MentorDetailModal, PaymentSimPanel, BookingModal, MentorReplyModal.
 */
import React, { useState, useEffect } from 'react';
import {
    AlertCircle,
    Loader2,
    LogIn,
    UserPlus,
    ShieldCheck,
    Star,
    Clock,
    MapPin,
    Award,
    ArrowRight,
    ArrowLeft,
    Info,
    Check,
    Copy,
    CheckCircle2,
    Coffee,
    Video,
    Send,
} from 'lucide-react';
import { IS_SUPABASE_CONFIGURED } from '../../lib/supabase';
import {
    TIME_SLOTS,
    PAYMENT_METHODS,
    formatRupiah,
    getDateISO,
    formatErrorMessage,
} from '../../utils/helpers';
import { Modal, Avatar, MethodChip, SimulatedQRIS } from '../ui/Primitives';

/** Modal masuk & daftar akun */
export function AuthModal({
    open,
    mode,
    onChangeMode,
    onClose,
    onLogin,
    onRegister,
    onDemoQuickLogin,
}) {
    const [form, setForm] = useState({
        full_name: '',
        email: '',
        password: '',
        nim: '',
        faculty_major: '',
        whatsapp: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setError('');
    }, [mode, open]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (mode === 'login') {
                await onLogin(form.email.trim(), form.password);
            } else {
                if (!form.full_name.trim()) throw new Error('Nama lengkap wajib diisi.');
                if (form.password.length < 6) throw new Error('Password minimal 6 karakter.');
                await onRegister(form);
            }
            onClose();
        } catch (err) {
            setError(formatErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={mode === 'login' ? 'Masuk ke TutorSebaya' : 'Buat Akun Baru'}
            subtitle="Akses fitur pesan sesi belajar, daftar mentor, dan dashboard."
            maxWidth="max-w-md"
        >
            {/* Switcher Tab */}
            <div className="mb-5 grid grid-cols-2 rounded-2xl bg-violet-50 p-1">
                <button
                    type="button"
                    onClick={() => onChangeMode('login')}
                    className={`rounded-xl py-2 text-sm font-semibold transition ${mode === 'login' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600'
                        }`}
                >
                    Masuk
                </button>
                <button
                    type="button"
                    onClick={() => onChangeMode('register')}
                    className={`rounded-xl py-2 text-sm font-semibold transition ${mode === 'register' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600'
                        }`}
                >
                    Daftar Akun
                </button>
            </div>

            {error && (
                <div className="mb-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'register' && (
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Nama Lengkap *
                        </label>
                        <input
                            type="text"
                            required
                            value={form.full_name}
                            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                            placeholder="Contoh: Rafi Ramadhan"
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                        />
                    </div>
                )}

                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
                    <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="nama@student.ar-raniry.ac.id"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Password *</label>
                    <input
                        type="password"
                        required
                        minLength={6}
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Minimal 6 karakter"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                </div>

                {mode === 'register' && (
                    <>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    NIM <span className="font-normal text-slate-400">(opsional)</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.nim}
                                    onChange={(e) => setForm({ ...form, nim: e.target.value })}
                                    placeholder="250705xxx"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    No. WhatsApp <span className="font-normal text-slate-400">(opsional)</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.whatsapp}
                                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                                    placeholder="0852xxxxxxxx"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Fakultas / Jurusan <span className="font-normal text-slate-400">(opsional)</span>
                            </label>
                            <input
                                type="text"
                                value={form.faculty_major}
                                onChange={(e) => setForm({ ...form, faculty_major: e.target.value })}
                                placeholder="Contoh: FST - Teknologi Informasi"
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                            />
                        </div>
                    </>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 py-3 text-sm font-bold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-800 disabled:opacity-60"
                >
                    {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : mode === 'login' ? (
                        <LogIn className="h-4 w-4" />
                    ) : (
                        <UserPlus className="h-4 w-4" />
                    )}
                    {mode === 'login' ? 'Masuk Sekarang' : 'Daftar & Masuk'}
                </button>
            </form>

            {/* Pintasan login khusus Mode Demo Lokal */}
            {!IS_SUPABASE_CONFIGURED && (
                <div className="mt-5 rounded-2xl border border-violet-100 bg-violet-50/60 p-3.5">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-violet-700">
                        Pintasan Uji Coba (Mode Demo)
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { id: 'user-student-1', label: 'Mahasiswa' },
                            { id: 'user-mentor-1', label: 'Mentor' },
                            { id: 'user-admin', label: 'Admin' },
                        ].map((demo) => (
                            <button
                                key={demo.id}
                                type="button"
                                onClick={() => {
                                    onDemoQuickLogin(demo.id);
                                    onClose();
                                }}
                                className="rounded-xl border border-violet-200 bg-white px-2 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                            >
                                {demo.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </Modal>
    );
}

/** Modal rincian lengkap profil mentor */
export function MentorDetailModal({ mentor, courses, categories, onClose, onBook }) {
    if (!mentor) return null;

    const groupedCourses = courses.reduce((acc, course) => {
        const cat = categories.find((c) => c.id === course.category_id);
        const catName = cat?.name || 'Lainnya';
        if (!acc[catName]) acc[catName] = [];
        acc[catName].push(course);
        return acc;
    }, {});

    return (
        <Modal
            open={Boolean(mentor)}
            onClose={onClose}
            title="Profil Mentor"
            subtitle="Detail keahlian, pengalaman, dan jadwal belajar"
            maxWidth="max-w-2xl"
        >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <Avatar name={mentor.display_name} size="lg" />
                <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-xl font-extrabold text-slate-900">{mentor.display_name}</h4>
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Terverifikasi
                        </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-500">
                        {mentor.major} • Semester {mentor.semester}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {Number(mentor.rating || 5).toFixed(1)}
                        </span>
                        {(mentor.methods || []).map((m) => (
                            <MethodChip key={m} method={m} />
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-5 rounded-2xl bg-violet-50/70 p-4">
                <p className="text-sm font-semibold text-violet-900">{mentor.headline}</p>
                {mentor.bio && <p className="mt-2 text-sm leading-relaxed text-slate-600">{mentor.bio}</p>}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <Clock className="h-3.5 w-3.5 text-violet-600" />
                        Jadwal Luang
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                        {mentor.available_schedule || 'Fleksibel sesuai kesepakatan.'}
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <MapPin className="h-3.5 w-3.5 text-amber-600" />
                        Area Tatap Muka (Warkop)
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                        {mentor.methods?.includes('Warkop')
                            ? mentor.warkop_area || 'Sekitar Kampus UIN Ar-Raniry'
                            : 'Hanya melayani sesi Online'}
                    </p>
                </div>
            </div>

            {mentor.experience_note && (
                <div className="mt-3 rounded-2xl border border-violet-100 bg-white p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <Award className="h-3.5 w-3.5 text-violet-600" />
                        Pengalaman &amp; Capaian Akademik
                    </p>
                    <p className="mt-1 text-sm text-slate-600">{mentor.experience_note}</p>
                </div>
            )}

            <div className="mt-5">
                <h5 className="mb-2.5 text-sm font-bold text-slate-900">Keahlian Mata Kuliah</h5>
                <div className="space-y-3">
                    {Object.entries(groupedCourses).map(([catName, catCourses]) => (
                        <div key={catName}>
                            <p className="mb-1.5 text-xs font-semibold text-slate-500">{catName}</p>
                            <div className="flex flex-wrap gap-2">
                                {catCourses.map((c) => (
                                    <span
                                        key={c.id}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-800"
                                    >
                                        {c.name}
                                        <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] text-slate-500">
                                            {c.level}
                                        </span>
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-6 flex flex-col items-stretch justify-between gap-3 border-t border-violet-100 pt-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-medium text-slate-500">Tarif per jam</p>
                    <p className="text-2xl font-extrabold text-violet-700 tabular-nums">
                        {formatRupiah(mentor.hourly_rate)}
                        <span className="text-sm font-medium text-slate-500">/jam</span>
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        onClose();
                        onBook(mentor);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-700 px-6 py-3 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:bg-violet-800"
                >
                    Pesan Sesi Belajar
                    <ArrowRight className="h-4 w-4" />
                </button>
            </div>
        </Modal>
    );
}

/** Panel simulasi pembayaran QRIS / Transfer Bank */
export function PaymentSimPanel({ paymentMethod, totalPrice, onConfirmPaid, onPayLater, busy }) {
    const [copied, setCopied] = useState(false);
    const demoAccountNo = '71234567890';

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(demoAccountNo);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard tidak tersedia di konteks tertentu
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <p className="leading-relaxed">
                    <strong>Mode Formalitas / Simulasi Demo:</strong> Pembayaran ini hanya untuk keperluan
                    presentasi proyek. <strong>Jangan melakukan transfer uang sungguhan.</strong>
                </p>
            </div>

            {paymentMethod === 'QRIS (Simulasi)' ? (
                <SimulatedQRIS amount={totalPrice} />
            ) : (
                <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-5">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-violet-700">
                            Transfer Bank (Simulasi)
                        </span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            REKENING CONTOH
                        </span>
                    </div>
                    <p className="mt-3 text-sm font-bold text-slate-900">Bank Syariah Indonesia (BSI - Demo)</p>
                    <div className="mt-2 flex items-center justify-between rounded-xl border border-violet-100 bg-white px-3.5 py-2.5">
                        <span className="font-mono text-lg font-extrabold tracking-wider text-slate-900">
                            7123-456-7890
                        </span>
                        <button
                            type="button"
                            onClick={handleCopy}
                            className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                        >
                            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                            {copied ? 'Disalin' : 'Salin'}
                        </button>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">a.n. TutorSebaya UIN Ar-Raniry (Dummy)</p>
                    <div className="mt-4 flex items-center justify-between border-t border-violet-100 pt-3">
                        <span className="text-xs font-medium text-slate-600">Nominal Pembayaran</span>
                        <span className="text-xl font-extrabold text-violet-700 tabular-nums">
                            {formatRupiah(totalPrice)}
                        </span>
                    </div>
                </div>
            )}

            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                <button
                    type="button"
                    disabled={busy}
                    onClick={onConfirmPaid}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                >
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                    Saya Sudah Bayar (Simulasi)
                </button>
                {onPayLater && (
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onPayLater}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                    >
                        Bayar Nanti
                    </button>
                )}
            </div>
        </div>
    );
}

/** Modal form pemesanan sesi belajar + langkah simulasi pembayaran */
export function BookingModal({ mentor, mentorCourses, allCourses, onClose, onSubmitBooking }) {
    const availableCourses = mentorCourses.length > 0 ? mentorCourses : allCourses;
    const supportedMethods = mentor?.methods?.length ? mentor.methods : ['Online'];

    const [step, setStep] = useState('form');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        course_id: availableCourses[0]?.id || '',
        session_date: getDateISO(1),
        session_time: '16:00',
        duration_hours: 1,
        method: supportedMethods[0],
        location_note:
            supportedMethods[0] === 'Warkop'
                ? mentor?.warkop_area || 'Area Warkop Darussalam'
                : 'Link Google Meet / Zoom akan dikirim mentor setelah diterima',
        topic_notes: '',
        payment_method:
            supportedMethods[0] === 'Warkop' ? 'Tunai di Warkop' : 'QRIS (Simulasi)',
    });

    if (!mentor) return null;

    const totalPrice = Number(mentor.hourly_rate || 0) * Number(form.duration_hours || 1);

    const handleMethodChange = (method) => {
        setForm((prev) => ({
            ...prev,
            method,
            location_note:
                method === 'Warkop'
                    ? mentor.warkop_area || 'Area Warkop Darussalam'
                    : 'Link Google Meet / Zoom akan dikirim mentor setelah diterima',
            payment_method:
                method === 'Online' && prev.payment_method === 'Tunai di Warkop'
                    ? 'QRIS (Simulasi)'
                    : prev.payment_method,
        }));
    };

    const handleNextOrSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.course_id) {
            setError('Pilih mata kuliah terlebih dahulu.');
            return;
        }
        if (!form.session_date || !form.session_time) {
            setError('Tanggal dan jam sesi wajib diisi.');
            return;
        }
        if (form.payment_method === 'Tunai di Warkop') {
            await finalizeBooking('unpaid');
        } else {
            setStep('payment');
        }
    };

    const finalizeBooking = async (paymentStatus) => {
        setBusy(true);
        setError('');
        try {
            await onSubmitBooking({
                mentor_id: mentor.id,
                course_id: form.course_id,
                session_date: form.session_date,
                session_time: form.session_time,
                duration_hours: Number(form.duration_hours),
                method: form.method,
                location_note: form.location_note.trim(),
                topic_notes: form.topic_notes.trim(),
                total_price: totalPrice,
                payment_method: form.payment_method,
                payment_status: paymentStatus,
            });
            onClose();
        } catch (err) {
            setError(formatErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <Modal
            open={Boolean(mentor)}
            onClose={onClose}
            title={step === 'form' ? 'Pesan Sesi Belajar' : 'Simulasi Pembayaran'}
            subtitle={`Mentor: ${mentor.display_name} • ${formatRupiah(mentor.hourly_rate)}/jam`}
            maxWidth="max-w-xl"
        >
            {error && (
                <div className="mb-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {step === 'payment' ? (
                <div>
                    <button
                        type="button"
                        onClick={() => setStep('form')}
                        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:underline"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Ubah detail pemesanan
                    </button>
                    <PaymentSimPanel
                        paymentMethod={form.payment_method}
                        totalPrice={totalPrice}
                        busy={busy}
                        onConfirmPaid={() => finalizeBooking('paid_simulated')}
                        onPayLater={() => finalizeBooking('unpaid')}
                    />
                </div>
            ) : (
                <form onSubmit={handleNextOrSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Mata Kuliah yang Ingin Dipelajari *
                        </label>
                        <select
                            value={form.course_id}
                            onChange={(e) => setForm({ ...form, course_id: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                        >
                            {availableCourses.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name} ({c.level})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Tanggal Sesi *
                            </label>
                            <input
                                type="date"
                                required
                                min={getDateISO(0)}
                                value={form.session_date}
                                onChange={(e) => setForm({ ...form, session_date: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Durasi Belajar *
                            </label>
                            <select
                                value={form.duration_hours}
                                onChange={(e) => setForm({ ...form, duration_hours: Number(e.target.value) })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                            >
                                {[1, 2, 3, 4, 5].map((h) => (
                                    <option key={h} value={h}>
                                        {h} Jam ({formatRupiah(h * mentor.hourly_rate)})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Pilih Jam Mulai *
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                            {TIME_SLOTS.map((slot) => (
                                <button
                                    key={slot}
                                    type="button"
                                    onClick={() => setForm({ ...form, session_time: slot })}
                                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${form.session_time === slot
                                        ? 'border-violet-700 bg-violet-700 text-white'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                                        }`}
                                >
                                    {slot}
                                </button>
                            ))}
                            <input
                                type="time"
                                value={form.session_time}
                                onChange={(e) => setForm({ ...form, session_time: e.target.value })}
                                className="rounded-xl border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-violet-500"
                                aria-label="Jam kustom"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Metode Bimbingan *
                        </label>
                        <div className="grid grid-cols-2 gap-2.5">
                            {supportedMethods.map((m) => {
                                const isSelected = form.method === m;
                                const Icon = m === 'Warkop' ? Coffee : Video;
                                return (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => handleMethodChange(m)}
                                        className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition ${isSelected
                                            ? 'border-violet-700 bg-violet-50 text-violet-800'
                                            : 'border-slate-200 bg-white text-slate-600 hover:border-violet-200'
                                            }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {m}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                            {form.method === 'Warkop' ? 'Usulan Area / Lokasi Warkop' : 'Catatan Platform Online'}
                        </label>
                        <input
                            type="text"
                            value={form.location_note}
                            onChange={(e) => setForm({ ...form, location_note: e.target.value })}
                            placeholder={
                                form.method === 'Warkop'
                                    ? 'Contoh: Area Warkop Darussalam'
                                    : 'Google Meet / Zoom / Discord'
                            }
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Materi / Kendala Praktikum yang Mau Dibahas
                        </label>
                        <textarea
                            rows={3}
                            value={form.topic_notes}
                            onChange={(e) => setForm({ ...form, topic_notes: e.target.value })}
                            placeholder="Contoh: Mau belajar perulangan for/while dan bantu debugging tugas praktikum modul 3..."
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Metode Pembayaran (Formalitas Demo)
                        </label>
                        <div className="space-y-2">
                            {PAYMENT_METHODS.map((pm) => {
                                const Icon = pm.icon;
                                const active = form.payment_method === pm.id;
                                const disabled = form.method === 'Online' && pm.id === 'Tunai di Warkop';
                                return (
                                    <button
                                        key={pm.id}
                                        type="button"
                                        disabled={disabled}
                                        onClick={() => setForm({ ...form, payment_method: pm.id })}
                                        className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${active
                                            ? 'border-violet-600 bg-violet-50/70'
                                            : 'border-slate-200 bg-white hover:border-violet-200'
                                            } ${disabled ? 'cursor-not-allowed opacity-45' : ''}`}
                                    >
                                        <div
                                            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${active ? 'bg-violet-700 text-white' : 'bg-slate-100 text-slate-600'
                                                }`}
                                        >
                                            <Icon className="h-4 w-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-slate-900">{pm.label}</p>
                                            <p className="text-[11px] text-slate-500">{pm.desc}</p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-purple-50 p-4">
                        <div>
                            <p className="text-xs font-medium text-slate-600">
                                Total ({formatRupiah(mentor.hourly_rate)} × {form.duration_hours} jam)
                            </p>
                            <p className="text-xl font-extrabold text-violet-800 tabular-nums">
                                {formatRupiah(totalPrice)}
                            </p>
                        </div>
                        <button
                            type="submit"
                            disabled={busy}
                            className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-violet-800 disabled:opacity-60"
                        >
                            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            {form.payment_method === 'Tunai di Warkop'
                                ? 'Kirim Pesanan'
                                : 'Lanjut Simulasi Bayar'}
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                </form>
            )}
        </Modal>
    );
}

/** Modal balasan mentor saat menerima, menolak, atau menyelesaikan sesi */
export function MentorReplyModal({ actionState, onClose, onConfirm }) {
    const [reply, setReply] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        setReply(actionState?.booking?.mentor_reply || '');
    }, [actionState]);

    if (!actionState?.open) return null;

    const titles = {
        accepted: 'Terima Pesanan Sesi',
        rejected: 'Tolak Pesanan Sesi',
        completed: 'Tandai Sesi Selesai',
    };
    const placeholders = {
        accepted:
            'Contoh: Siap! Ketemu di Warkop Darussalam meja pojok belakang, atau link Google Meet: https://meet.google.com/...',
        rejected:
            'Contoh: Maaf, jadwal malam itu bentrok dengan praktikum. Bisa geser ke hari berikutnya?',
        completed: 'Contoh: Terima kasih sudah belajar bareng! Semoga tugas praktikumnya lancar.',
    };

    return (
        <Modal
            open={actionState.open}
            onClose={onClose}
            title={titles[actionState.targetStatus] || 'Perbarui Pesanan'}
            subtitle={`Mahasiswa: ${actionState.studentName || '-'}`}
            maxWidth="max-w-md"
        >
            <div className="space-y-4">
                <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Pesan / Catatan Balasan untuk Mahasiswa
                    </label>
                    <textarea
                        rows={4}
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        placeholder={placeholders[actionState.targetStatus] || 'Tulis pesan...'}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                </div>

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                            setBusy(true);
                            try {
                                await onConfirm(actionState.booking.id, actionState.targetStatus, reply.trim());
                                onClose();
                            } finally {
                                setBusy(false);
                            }
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition disabled:opacity-60 ${actionState.targetStatus === 'rejected'
                            ? 'bg-rose-600 hover:bg-rose-700'
                            : actionState.targetStatus === 'accepted'
                                ? 'bg-emerald-600 hover:bg-emerald-700'
                                : 'bg-violet-700 hover:bg-violet-800'
                            }`}
                    >
                        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        Konfirmasi
                    </button>
                </div>
            </div>
        </Modal>
    );
}