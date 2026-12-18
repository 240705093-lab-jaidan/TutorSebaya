/**
 * Footer ringkas dengan keterangan studi kasus UIN Ar-Raniry & tautan cepat.
 */
import React from 'react';
import { BookOpen } from 'lucide-react';

export function Footer({ onNavigate }) {
    return (
        <footer className="mt-16 border-t border-violet-100 bg-white">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                <div>
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-700 text-white">
                            <BookOpen className="h-4 w-4" />
                        </div>
                        <span className="text-base font-extrabold text-slate-900">
                            Tutor<span className="text-violet-700">Sebaya</span>
                        </span>
                    </div>
                    <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-500">
                        Direktori teman belajar &amp; mentor mata kuliah praktikum untuk mahasiswa.
                        Studi kasus: <strong>UIN Ar-Raniry Banda Aceh</strong>. Fitur pembayaran QRIS &amp;
                        Transfer Bank bersifat <strong>simulasi/formalitas demo tugas</strong>.
                    </p>
                </div>

                <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
                    <button type="button" onClick={() => onNavigate('home')} className="hover:text-violet-700">
                        Beranda
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigate('directory')}
                        className="hover:text-violet-700"
                    >
                        Cari Tutor
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigate('become-mentor')}
                        className="hover:text-violet-700"
                    >
                        Daftar Jadi Mentor
                    </button>
                </div>
            </div>
        </footer>
    );
}