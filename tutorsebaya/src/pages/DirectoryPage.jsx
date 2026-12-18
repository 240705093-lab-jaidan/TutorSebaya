/**
 * Halaman Direktori Mentor dengan pencarian kata kunci, filter kategori,
 * mata kuliah, metode (Warkop/Online), batas tarif, serta pengurutan.
 */
import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, Search, X, RotateCcw, GraduationCap } from 'lucide-react';
import { formatRupiah } from '../utils/helpers';
import { EmptyState } from '../components/ui/Primitives';
import { MentorCard } from '../components/mentor/MentorCard';

export function DirectoryPage({
    categories,
    courses,
    approvedMentors,
    mentorCourseMap,
    filters,
    setFilters,
    onResetFilters,
    onViewMentor,
    onBookMentor,
    onNavigate,
}) {
    const [showFiltersMobile, setShowFiltersMobile] = useState(false);

    const filteredCourseOptions = useMemo(() => {
        if (!filters.categoryId) return courses;
        return courses.filter((c) => c.category_id === filters.categoryId);
    }, [courses, filters.categoryId]);

    const filteredMentors = useMemo(() => {
        const kw = filters.keyword.trim().toLowerCase();

        const list = approvedMentors.filter((mentor) => {
            const mCourses = mentorCourseMap.get(mentor.id) || [];

            if (filters.categoryId) {
                const hasCat = mCourses.some((c) => c.category_id === filters.categoryId);
                if (!hasCat) return false;
            }

            if (filters.courseId) {
                const hasCourse = mCourses.some((c) => c.id === filters.courseId);
                if (!hasCourse) return false;
            }

            if (filters.method !== 'Semua') {
                if (!mentor.methods?.includes(filters.method)) return false;
            }

            if (Number(filters.maxRate) > 0 && Number(mentor.hourly_rate) > Number(filters.maxRate)) {
                return false;
            }

            if (kw) {
                const courseText = mCourses.map((c) => c.name).join(' ');
                const haystack = `${mentor.display_name} ${mentor.headline} ${mentor.bio || ''} ${mentor.major
                    } ${mentor.warkop_area || ''} ${courseText}`.toLowerCase();
                if (!haystack.includes(kw)) return false;
            }

            return true;
        });

        const sorted = [...list];
        if (filters.sortBy === 'price_asc') {
            sorted.sort((a, b) => Number(a.hourly_rate) - Number(b.hourly_rate));
        } else if (filters.sortBy === 'rating_desc') {
            sorted.sort((a, b) => Number(b.rating || 5) - Number(a.rating || 5));
        } else {
            sorted.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
        }
        return sorted;
    }, [approvedMentors, mentorCourseMap, filters]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        Direktori Tutor Sebaya
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Menampilkan <strong className="text-violet-700">{filteredMentors.length}</strong> dari{' '}
                        {approvedMentors.length} mentor terverifikasi.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowFiltersMobile((v) => !v)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-semibold text-violet-700 lg:hidden"
                >
                    <SlidersHorizontal className="h-4 w-4" />
                    {showFiltersMobile ? 'Sembunyikan Filter' : 'Tampilkan Filter'}
                </button>
            </div>

            {/* Bar Pencarian + Pengurutan */}
            <div className="flex flex-col gap-3 rounded-2xl border border-violet-100 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                    <Search className="h-4 w-4 shrink-0 text-violet-600" />
                    <input
                        type="text"
                        value={filters.keyword}
                        onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                        placeholder="Cari nama mentor, mata kuliah, jurusan, atau area warkop..."
                        className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                    />
                    {filters.keyword && (
                        <button
                            type="button"
                            onClick={() => setFilters({ ...filters, keyword: '' })}
                            className="text-slate-400 hover:text-slate-700"
                            aria-label="Hapus kata kunci"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">Urutkan:</span>
                    <select
                        value={filters.sortBy}
                        onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-violet-500"
                    >
                        <option value="newest">Terbaru</option>
                        <option value="price_asc">Tarif Termurah</option>
                        <option value="rating_desc">Rating Tertinggi</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_1fr]">
                {/* Sidebar Filter */}
                <aside
                    className={`${showFiltersMobile ? 'block' : 'hidden'
                        } h-fit space-y-5 rounded-3xl border border-violet-100 bg-white p-5 shadow-sm lg:block`}
                >
                    <div className="flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                            <SlidersHorizontal className="h-4 w-4 text-violet-700" />
                            Filter Pencarian
                        </h2>
                        <button
                            type="button"
                            onClick={onResetFilters}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline"
                        >
                            <RotateCcw className="h-3 w-3" />
                            Reset
                        </button>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Kategori Jurusan
                        </label>
                        <select
                            value={filters.categoryId}
                            onChange={(e) =>
                                setFilters({ ...filters, categoryId: e.target.value, courseId: '' })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                        >
                            <option value="">Semua Kategori</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Mata Kuliah
                        </label>
                        <select
                            value={filters.courseId}
                            onChange={(e) => setFilters({ ...filters, courseId: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                        >
                            <option value="">Semua Mata Kuliah</option>
                            {filteredCourseOptions.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Metode Bimbingan
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                            {['Semua', 'Warkop', 'Online'].map((m) => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => setFilters({ ...filters, method: m })}
                                    className={`rounded-xl border py-2 text-xs font-semibold transition ${filters.method === m
                                        ? 'border-violet-700 bg-violet-700 text-white'
                                        : 'border-slate-200 bg-white text-slate-600 hover:border-violet-200'
                                        }`}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                            <label className="font-semibold text-slate-700">Tarif Maksimal / jam</label>
                            <span className="font-bold text-violet-700 tabular-nums">
                                {filters.maxRate >= 100000 ? 'Semua' : formatRupiah(filters.maxRate)}
                            </span>
                        </div>
                        <input
                            type="range"
                            min={15000}
                            max={100000}
                            step={5000}
                            value={filters.maxRate}
                            onChange={(e) => setFilters({ ...filters, maxRate: Number(e.target.value) })}
                            className="w-full accent-violet-700"
                        />
                        <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                            <span>Rp15rb</span>
                            <span>Rp50rb</span>
                            <span>Rp100rb+</span>
                        </div>
                    </div>
                </aside>

                {/* Grid Hasil Mentor */}
                <div>
                    {filteredMentors.length > 0 ? (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {filteredMentors.map((mentor) => (
                                <MentorCard
                                    key={mentor.id}
                                    mentor={mentor}
                                    courses={mentorCourseMap.get(mentor.id) || []}
                                    onViewDetail={onViewMentor}
                                    onBook={onBookMentor}
                                />
                            ))}
                        </div>
                    ) : approvedMentors.length === 0 ? (
                        <EmptyState
                            icon={GraduationCap}
                            title="Belum ada mentor aktif"
                            description="Saat ini belum ada mentor yang disetujui oleh Admin di database. Kamu bisa daftar jadi mentor pertama sekarang!"
                            action={
                                <button
                                    type="button"
                                    onClick={() => onNavigate('become-mentor')}
                                    className="rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-800"
                                >
                                    Daftar Jadi Mentor
                                </button>
                            }
                        />
                    ) : (
                        <EmptyState
                            icon={Search}
                            title="Tidak ada mentor yang cocok dengan filter"
                            description="Coba ubah kata kunci pencarian, perluas batas tarif maksimal, atau pilih metode Semua."
                            action={
                                <button
                                    type="button"
                                    onClick={onResetFilters}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-800"
                                >
                                    <RotateCcw className="h-4 w-4" />
                                    Reset Semua Filter
                                </button>
                            }
                        />
                    )}
                </div>
            </div>
        </div>
    );
}