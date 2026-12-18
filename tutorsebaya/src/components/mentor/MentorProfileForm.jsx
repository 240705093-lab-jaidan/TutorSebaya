/**
 * Formulir serbaguna untuk pendaftaran mentor baru maupun pembaruan profil mentor.
 */
import React, { useState, useEffect } from 'react';
import { AlertCircle, Coffee, Video, Check, Loader2, CheckCircle2 } from 'lucide-react';
import { WARKOP_SUGGESTIONS, formatErrorMessage } from '../../utils/helpers';

export function MentorProfileForm({
    initialData,
    initialCourseIds,
    categories,
    courses,
    submitLabel,
    onSubmit,
    defaultName = '',
    defaultMajor = '',
}) {
    const [form, setForm] = useState({
        display_name: initialData?.display_name || defaultName,
        headline: initialData?.headline || '',
        bio: initialData?.bio || '',
        major: initialData?.major || defaultMajor,
        semester: initialData?.semester || 5,
        hourly_rate: initialData?.hourly_rate || 25000,
        methods: initialData?.methods?.length ? initialData.methods : ['Warkop', 'Online'],
        warkop_area: initialData?.warkop_area || 'Area Warkop Darussalam',
        available_schedule: initialData?.available_schedule || '',
        experience_note: initialData?.experience_note || '',
    });
    const [selectedCourseIds, setSelectedCourseIds] = useState(initialCourseIds || []);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (initialData) {
            setForm({
                display_name: initialData.display_name || '',
                headline: initialData.headline || '',
                bio: initialData.bio || '',
                major: initialData.major || '',
                semester: initialData.semester || 5,
                hourly_rate: initialData.hourly_rate || 25000,
                methods: initialData.methods?.length ? initialData.methods : ['Online'],
                warkop_area: initialData.warkop_area || '',
                available_schedule: initialData.available_schedule || '',
                experience_note: initialData.experience_note || '',
            });
        }
    }, [initialData]);

    useEffect(() => {
        setSelectedCourseIds(initialCourseIds || []);
    }, [initialCourseIds]);

    const toggleMethod = (m) => {
        setForm((prev) => {
            const exists = prev.methods.includes(m);
            const next = exists ? prev.methods.filter((item) => item !== m) : [...prev.methods, m];
            return { ...prev, methods: next };
        });
    };

    const toggleCourse = (courseId) => {
        setSelectedCourseIds((prev) =>
            prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.display_name.trim() || !form.headline.trim() || !form.major.trim()) {
            setError('Nama tampilan, headline singkat, dan jurusan wajib diisi.');
            return;
        }
        if (!form.methods.length) {
            setError('Pilih minimal satu metode bimbingan (Warkop atau Online).');
            return;
        }
        if (selectedCourseIds.length === 0) {
            setError('Pilih minimal satu mata kuliah keahlian.');
            return;
        }
        setBusy(true);
        try {
            await onSubmit(
                {
                    display_name: form.display_name.trim(),
                    headline: form.headline.trim(),
                    bio: form.bio.trim(),
                    major: form.major.trim(),
                    semester: Math.min(14, Math.max(1, Number(form.semester) || 5)),
                    hourly_rate: Math.max(0, Number(form.hourly_rate) || 0),
                    methods: form.methods,
                    warkop_area: form.methods.includes('Warkop') ? form.warkop_area.trim() : '',
                    available_schedule: form.available_schedule.trim(),
                    experience_note: form.experience_note.trim(),
                },
                selectedCourseIds
            );
        } catch (err) {
            setError(formatErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
                <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Nama Tampilan Mentor *
                    </label>
                    <input
                        type="text"
                        required
                        value={form.display_name}
                        onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                        placeholder="Contoh: Bang Rizki Pratama"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Jurusan / Prodi *</label>
                    <input
                        type="text"
                        required
                        value={form.major}
                        onChange={(e) => setForm({ ...form, major: e.target.value })}
                        placeholder="Contoh: Teknologi Informasi"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                </div>
            </div>

            <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Headline Keahlian *
                </label>
                <input
                    type="text"
                    required
                    value={form.headline}
                    onChange={(e) => setForm({ ...form, headline: e.target.value })}
                    placeholder="Contoh: Aslab Basdat — Bantu SQL & Laporan Praktikum dari Nol"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Semester Saat Ini *</label>
                    <input
                        type="number"
                        min={1}
                        max={14}
                        required
                        value={form.semester}
                        onChange={(e) => setForm({ ...form, semester: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Tarif per Jam (Rp) *
                    </label>
                    <input
                        type="number"
                        min={0}
                        step={5000}
                        required
                        value={form.hourly_rate}
                        onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                        Saran tarif mahasiswa: Rp15.000 – Rp35.000 / jam.
                    </p>
                </div>
            </div>

            <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Metode Bimbingan *
                </label>
                <div className="grid grid-cols-2 gap-3">
                    {['Warkop', 'Online'].map((m) => {
                        const active = form.methods.includes(m);
                        const Icon = m === 'Warkop' ? Coffee : Video;
                        return (
                            <button
                                key={m}
                                type="button"
                                onClick={() => toggleMethod(m)}
                                className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition ${active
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

            {form.methods.includes('Warkop') && (
                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Area Warkop / Tatap Muka Favorit
                    </label>
                    <input
                        type="text"
                        value={form.warkop_area}
                        onChange={(e) => setForm({ ...form, warkop_area: e.target.value })}
                        placeholder="Contoh: Area Warkop Darussalam"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                        {WARKOP_SUGGESTIONS.map((area) => (
                            <button
                                key={area}
                                type="button"
                                onClick={() => setForm({ ...form, warkop_area: area })}
                                className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 transition hover:bg-amber-100"
                            >
                                {area}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Jadwal Luang</label>
                <input
                    type="text"
                    value={form.available_schedule}
                    onChange={(e) => setForm({ ...form, available_schedule: e.target.value })}
                    placeholder="Contoh: Senin–Kamis 16.30–21.00, Sabtu fleksibel"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
            </div>

            <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Pengalaman / Bukti Nilai
                </label>
                <input
                    type="text"
                    value={form.experience_note}
                    onChange={(e) => setForm({ ...form, experience_note: e.target.value })}
                    placeholder="Contoh: Asisten Lab Basis Data, Nilai A Pemrograman Dasar"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
            </div>

            <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Bio Singkat</label>
                <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="Ceritakan gaya mengajar santai kamu dan materi yang paling sering kamu bantu..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
            </div>

            {/* Pilihan Mata Kuliah Keahlian */}
            <div>
                <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700">
                        Pilih Mata Kuliah Keahlian *
                    </label>
                    <span className="text-xs font-bold text-violet-700">
                        {selectedCourseIds.length} dipilih
                    </span>
                </div>
                <div className="space-y-3 rounded-2xl border border-violet-100 bg-violet-50/30 p-4">
                    {categories.map((cat) => {
                        const catCourses = courses.filter((c) => c.category_id === cat.id);
                        if (!catCourses.length) return null;
                        return (
                            <div key={cat.id}>
                                <p className="mb-1.5 text-xs font-bold text-slate-600">{cat.name}</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {catCourses.map((c) => {
                                        const checked = selectedCourseIds.includes(c.id);
                                        return (
                                            <button
                                                key={c.id}
                                                type="button"
                                                onClick={() => toggleCourse(c.id)}
                                                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${checked
                                                    ? 'border-violet-700 bg-violet-700 text-white shadow-xs'
                                                    : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                                                    }`}
                                            >
                                                {checked && <Check className="h-3 w-3" />}
                                                {c.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-700 py-3.5 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:bg-violet-800 disabled:opacity-60 sm:w-auto sm:px-8"
            >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {submitLabel}
            </button>
        </form>
    );
}