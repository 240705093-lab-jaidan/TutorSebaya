/**
 * Kartu ringkasan profil mentor pada Beranda & halaman Direktori.
 */
import React from 'react';
import { Star, GraduationCap, MapPin, Clock } from 'lucide-react';
import { formatRupiah } from '../../utils/helpers';
import { Avatar, MethodChip } from '../ui/Primitives';

export function MentorCard({ mentor, courses, onViewDetail, onBook }) {
    const visibleCourses = courses.slice(0, 3);
    const extraCount = Math.max(0, courses.length - 3);

    return (
        <div className="group flex h-full flex-col rounded-3xl border border-violet-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/70">
            <div className="flex items-start gap-3.5">
                <Avatar name={mentor.display_name} size="md" />
                <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-base font-bold text-slate-900">
                            {mentor.display_name}
                        </h3>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {Number(mentor.rating || 5).toFixed(1)}
                        </span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                        <GraduationCap className="h-3.5 w-3.5 shrink-0 text-violet-600" />
                        <span className="truncate">
                            {mentor.major} • Smt {mentor.semester}
                        </span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                        {(mentor.methods || []).map((m) => (
                            <MethodChip key={m} method={m} />
                        ))}
                    </div>
                </div>
            </div>

            <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                {mentor.headline}
            </p>

            {/* Daftar Mata Kuliah Keahlian */}
            <div className="mt-3.5 flex flex-wrap gap-1.5">
                {visibleCourses.map((c) => (
                    <span
                        key={c.id}
                        className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700"
                    >
                        {c.name}
                    </span>
                ))}
                {extraCount > 0 && (
                    <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                        +{extraCount} lagi
                    </span>
                )}
            </div>

            {/* Info Area & Jadwal */}
            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                {mentor.methods?.includes('Warkop') && mentor.warkop_area && (
                    <p className="flex items-center gap-1.5 truncate">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span className="truncate">{mentor.warkop_area}</span>
                    </p>
                )}
                {mentor.available_schedule && (
                    <p className="flex items-center gap-1.5 truncate">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-violet-600" />
                        <span className="truncate">{mentor.available_schedule}</span>
                    </p>
                )}
            </div>

            {/* Tarif & Tombol Aksi */}
            <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                <div>
                    <p className="text-[11px] font-medium text-slate-400">Tarif belajar</p>
                    <p className="text-base font-extrabold text-violet-700 tabular-nums">
                        {formatRupiah(mentor.hourly_rate)}
                        <span className="text-xs font-medium text-slate-500">/jam</span>
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onViewDetail(mentor)}
                        className="rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50"
                    >
                        Detail
                    </button>
                    <button
                        type="button"
                        onClick={() => onBook(mentor)}
                        className="rounded-xl bg-violet-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-800"
                    >
                        Pesan Sesi
                    </button>
                </div>
            </div>
        </div>
    );
}