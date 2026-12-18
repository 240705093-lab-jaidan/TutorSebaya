/**
 * Halaman Beranda utama: hero pencarian cepat, ringkasan statistik,
 * kategori & mata kuliah populer, mentor unggulan, serta cara kerja.
 */
import React, { useState } from 'react';
import {
    Sparkles,
    Search,
    ArrowRight,
    GraduationCap,
    ShieldCheck,
    BookOpen,
    Layers,
    Calendar,
    ChevronRight,
    Coffee,
} from 'lucide-react';
import { StatCard, EmptyState } from '../components/ui/Primitives';
import { MentorCard } from '../components/mentor/MentorCard';

export function HomePage({
    categories,
    courses,
    approvedMentors,
    mentorCourseMap,
    totalBookingsCount,
    onQuickSearch,
    onSelectCategory,
    onSelectCourse,
    onNavigate,
    onViewMentor,
    onBookMentor,
}) {
    const [keyword, setKeyword] = useState('');
    const [method, setMethod] = useState('Semua');

    const handleSubmitSearch = (e) => {
        e.preventDefault();
        onQuickSearch(keyword, method);
    };

    return (
        <div className="space-y-16">
            {/* HERO SECTION */}
            <section className="relative overflow-hidden rounded-[2rem] border border-violet-100 bg-gradient-to-br from-violet-900 via-purple-800 to-indigo-900 px-5 py-12 text-white shadow-xl shadow-violet-200/70 sm:px-10 sm:py-16 lg:px-14">
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-400/25 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-12 h-72 w-72 rounded-full bg-violet-400/25 blur-3xl" />

                <div className="relative mx-auto max-w-4xl text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-violet-100 backdrop-blur-sm">
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                        Khusus Mahasiswa • Studi Kasus UIN Ar-Raniry
                    </span>

                    <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                        Belajar Koding &amp; Praktikum Lebih Santai Bareng{' '}
                        <span className="bg-gradient-to-r from-violet-200 via-fuchsia-200 to-amber-200 bg-clip-text text-transparent">
                            Tutor Sebaya
                        </span>
                    </h1>

                    <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-violet-100/90 sm:text-base">
                        Temukan kakak tingkat atau teman yang siap membimbing Dasar Pemrograman, Basis Data,
                        Kalkulus, sampai laporan praktikum. Pilih belajar langsung di{' '}
                        <strong className="text-white">Warkop sekitar kampus</strong> atau{' '}
                        <strong className="text-white">Online</strong> dengan tarif mahasiswa.
                    </p>

                    {/* Bar Pencarian Cepat */}
                    <form
                        onSubmit={handleSubmitSearch}
                        className="mx-auto mt-8 flex max-w-2xl flex-col gap-2.5 rounded-2xl bg-white p-2.5 text-slate-900 shadow-2xl sm:flex-row sm:items-center"
                    >
                        <div className="flex flex-1 items-center gap-2 px-2">
                            <Search className="h-5 w-5 shrink-0 text-violet-600" />
                            <input
                                type="text"
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                placeholder="Cari mata kuliah, topik, atau nama tutor..."
                                className="w-full py-2 text-sm outline-none placeholder:text-slate-400"
                            />
                        </div>
                        <select
                            value={method}
                            onChange={(e) => setMethod(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-violet-500"
                        >
                            <option value="Semua">Semua Metode</option>
                            <option value="Warkop">Warkop</option>
                            <option value="Online">Online</option>
                        </select>
                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-violet-800"
                        >
                            Cari Tutor
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </form>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
                        <button
                            type="button"
                            onClick={() => onNavigate('directory')}
                            className="rounded-xl bg-white/15 px-4 py-2 text-white backdrop-blur-sm transition hover:bg-white/25"
                        >
                            Jelajahi Semua Tutor
                        </button>
                        <button
                            type="button"
                            onClick={() => onNavigate('become-mentor')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2 text-violet-100 transition hover:bg-white/10 hover:text-white"
                        >
                            <GraduationCap className="h-4 w-4" />
                            Punya Nilai Bagus? Daftar Jadi Mentor
                        </button>
                    </div>
                </div>
            </section>

            {/* RINGKASAN STATISTIK */}
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard
                    label="Mentor Terverifikasi"
                    value={approvedMentors.length}
                    icon={ShieldCheck}
                    tone="violet"
                />
                <StatCard label="Mata Kuliah" value={courses.length} icon={BookOpen} tone="indigo" />
                <StatCard label="Kategori Jurusan" value={categories.length} icon={Layers} tone="emerald" />
                <StatCard
                    label="Total Sesi Dipesan"
                    value={totalBookingsCount}
                    icon={Calendar}
                    tone="amber"
                />
            </section>

            {/* KATEGORI & MATA KULIAH POPULER */}
            <section>
                <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                            Kategori &amp; Mata Kuliah
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Pilih kelompok jurusan atau langsung klik mata kuliah yang lagi bikin pusing.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => onNavigate('directory')}
                        className="inline-flex items-center gap-1 text-sm font-bold text-violet-700 hover:underline"
                    >
                        Lihat direktori lengkap
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {categories.map((cat) => {
                        const catCourses = courses.filter((c) => c.category_id === cat.id);
                        return (
                            <div
                                key={cat.id}
                                className="flex flex-col rounded-3xl border border-violet-100 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <button
                                            type="button"
                                            onClick={() => onSelectCategory(cat.id)}
                                            className="text-left text-base font-bold text-slate-900 transition hover:text-violet-700"
                                        >
                                            {cat.name}
                                        </button>
                                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                            {cat.description || 'Daftar mata kuliah praktikum dan teori terkait.'}
                                        </p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700">
                                        {catCourses.length} matkul
                                    </span>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-1.5">
                                    {catCourses.map((c) => (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() => onSelectCourse(cat.id, c.id)}
                                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                                        >
                                            {c.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* MENTOR UNGGULAN */}
            <section>
                <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                            Mentor Siap Membimbing
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Kakak tingkat terverifikasi dengan jadwal fleksibel dan tarif ramah kantong.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => onNavigate('directory')}
                        className="inline-flex items-center gap-1 text-sm font-bold text-violet-700 hover:underline"
                    >
                        Semua mentor ({approvedMentors.length})
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>

                {approvedMentors.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {approvedMentors.slice(0, 3).map((mentor) => (
                            <MentorCard
                                key={mentor.id}
                                mentor={mentor}
                                courses={mentorCourseMap.get(mentor.id) || []}
                                onViewDetail={onViewMentor}
                                onBook={onBookMentor}
                            />
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={GraduationCap}
                        title="Belum ada mentor yang disetujui di database"
                        description="Jika baru saja menghubungkan Supabase, silakan daftar 1 akun mentor lewat menu Jadi Mentor lalu setujui lewat Panel Admin."
                        action={
                            <button
                                type="button"
                                onClick={() => onNavigate('become-mentor')}
                                className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-800"
                            >
                                <GraduationCap className="h-4 w-4" />
                                Daftar Jadi Mentor Pertama
                            </button>
                        }
                    />
                )}
            </section>

            {/* CARA KERJA */}
            <section className="rounded-[2rem] border border-violet-100 bg-white p-6 shadow-sm sm:p-10">
                <div className="text-center">
                    <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                        Cara Kerja TutorSebaya
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Cukup 3 langkah mudah dari bingung tugas sampai paham konsep.
                    </p>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                    {[
                        {
                            step: '01',
                            title: 'Cari Mentor & Matkul',
                            desc: 'Filter berdasarkan mata kuliah praktikum, tarif per jam, atau metode Warkop / Online.',
                            icon: Search,
                        },
                        {
                            step: '02',
                            title: 'Pesan & Simulasi Bayar',
                            desc: 'Pilih tanggal, jam, tulis kendala koding/laporan, lalu selesaikan pembayaran simulasi.',
                            icon: Calendar,
                        },
                        {
                            step: '03',
                            title: 'Diterima & Mulai Belajar',
                            desc: 'Mentor mengonfirmasi lewat Dashboard beserta lokasi meja warkop atau link kelas daring.',
                            icon: Coffee,
                        },
                    ].map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.step}
                                className="relative rounded-2xl border border-violet-100 bg-violet-50/40 p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-700 text-white shadow-sm">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <span className="text-2xl font-black text-violet-200">{item.step}</span>
                                </div>
                                <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}