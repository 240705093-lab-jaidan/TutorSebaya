/**
 * Halaman pendaftaran mentor baru & pemantauan status verifikasi Admin.
 */
import React from 'react';
import { GraduationCap, UserPlus } from 'lucide-react';
import { MENTOR_STATUS_META } from '../utils/helpers';
import { StatusBadge } from '../components/ui/Primitives';
import { MentorProfileForm } from '../components/mentor/MentorProfileForm';

export function BecomeMentorPage({
    currentUser,
    myMentorRecord,
    myMentorCourseIds,
    categories,
    courses,
    onOpenAuth,
    onSaveMentorApplication,
    onNavigate,
}) {
    if (!currentUser) {
        return (
            <div className="mx-auto max-w-2xl rounded-[2rem] border border-violet-100 bg-white p-8 text-center shadow-sm sm:p-12">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                    <GraduationCap className="h-8 w-8" />
                </div>
                <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
                    Berbagi Ilmu &amp; Dapat Penghasilan Tambahan
                </h1>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
                    Punya pemahaman kuat di mata kuliah praktikum atau laporan lab? Daftar sebagai mentor di
                    TutorSebaya. Kamu bebas tentukan tarif, jadwal luang, dan area warkop favoritmu!
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => onOpenAuth('register')}
                        className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-violet-800"
                    >
                        <UserPlus className="h-4 w-4" />
                        Daftar Akun untuk Mulai
                    </button>
                    <button
                        type="button"
                        onClick={() => onOpenAuth('login')}
                        className="rounded-xl border border-violet-200 bg-white px-6 py-3 text-sm font-bold text-violet-700 hover:bg-violet-50"
                    >
                        Sudah Punya Akun? Masuk
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {myMentorRecord ? 'Status & Profil Mentor' : 'Daftar Jadi Mentor'}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    {myMentorRecord
                        ? 'Kelola informasi bimbingan kamu di sini.'
                        : 'Isi formulir singkat berikut. Admin akan memverifikasi pendaftaranmu sebelum profil tampil di direktori.'}
                </p>
            </div>

            {myMentorRecord && (
                <div
                    className={`flex flex-col gap-3 rounded-3xl border p-5 sm:flex-row sm:items-center sm:justify-between ${myMentorRecord.status === 'approved'
                        ? 'border-emerald-200 bg-emerald-50'
                        : myMentorRecord.status === 'rejected'
                            ? 'border-rose-200 bg-rose-50'
                            : 'border-amber-200 bg-amber-50'
                        }`}
                >
                    <div className="space-y-1">
                        <StatusBadge meta={MENTOR_STATUS_META[myMentorRecord.status]} />
                        <p className="text-sm font-medium text-slate-800">
                            {myMentorRecord.status === 'approved'
                                ? 'Profil mentor kamu aktif dan sudah bisa menerima pesanan mahasiswa.'
                                : myMentorRecord.status === 'rejected'
                                    ? 'Pendaftaran belum disetujui. Perbarui profil di bawah dan hubungi Admin untuk verifikasi ulang.'
                                    : 'Pendaftaran kamu sedang menunggu persetujuan Admin. Kamu masih bisa merapikan detail profil di bawah.'}
                        </p>
                    </div>
                    {myMentorRecord.status === 'approved' && (
                        <button
                            type="button"
                            onClick={() => onNavigate('dashboard')}
                            className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                            Buka Dashboard Mentor
                        </button>
                    )}
                </div>
            )}

            <div className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:p-8">
                <MentorProfileForm
                    initialData={myMentorRecord}
                    initialCourseIds={myMentorCourseIds}
                    categories={categories}
                    courses={courses}
                    defaultName={currentUser.full_name}
                    defaultMajor={currentUser.faculty_major || ''}
                    submitLabel={myMentorRecord ? 'Simpan Perubahan Profil Mentor' : 'Kirim Pendaftaran Mentor'}
                    onSubmit={onSaveMentorApplication}
                />
            </div>
        </div>
    );
}