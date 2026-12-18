/**
- Bilah navigasi atas responsif (desktop + hamburger menu mobile),
- termasuk banner penanda apabila aplikasi sedang berjalan di Mode Demo Lokal.
 */
import React from 'react';
import {
    Home,
    Search,
    GraduationCap,
    LayoutDashboard,
    Database,
    BookOpen,
    LogOut,
    UserPlus,
    X,
    Menu,
} from 'lucide-react';
import { IS_SUPABASE_CONFIGURED } from '../../lib/supabase';
import { Avatar } from '../ui/Primitives';

export function Navbar({
    activePage,
    onNavigate,
    currentUser,
    onOpenAuth,
    onLogout,
    pendingMentorCount,
    pendingBookingCount,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
}) {
    const isAdmin = currentUser?.role === 'admin';

    const navItems = [
        { id: 'home', label: 'Beranda', icon: Home },
        { id: 'directory', label: 'Cari Tutor', icon: Search },
        ...(!isAdmin
            ? [{ id: 'become-mentor', label: 'Jadi Mentor', icon: GraduationCap }]
            : []),
    ];

    if (currentUser) {
        navItems.push({
            id: 'dashboard',
            label: 'Dashboard',
            icon: LayoutDashboard,
            badge: pendingMentorCount + pendingBookingCount,
        });
    }

    return (
        <header className="sticky top-0 z-40 border-b border-violet-100 bg-white/85 backdrop-blur-md">
            {!IS_SUPABASE_CONFIGURED && (
                <div className="bg-gradient-to-r from-violet-700 via-purple-700 to-indigo-700 px-4 py-1.5 text-center text-xs font-medium text-white">
                    <span className="inline-flex items-center gap-1.5">
                        <Database className="h-3.5 w-3.5" />
                        Mode Demo Lokal aktif — isi <code className="rounded bg-white/20 px-1">VITE_SUPABASE_URL</code>{' '}
                        &amp; <code className="rounded bg-white/20 px-1">VITE_SUPABASE_ANON_KEY</code> di file{' '}
                        <code className="rounded bg-white/20 px-1">.env</code> untuk tersambung ke Supabase.
                    </span>
                </div>
            )}

            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                {/* Logo Brand */}
                <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="flex items-center gap-2.5 text-left transition hover:opacity-90"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-purple-800 text-white shadow-md shadow-violet-200">
                        <BookOpen className="h-5 w-5" />
                    </div>
                    <div className="leading-tight">
                        <p className="text-base font-extrabold tracking-tight text-slate-900">
                            Tutor<span className="text-violet-700">Sebaya</span>
                        </p>
                        <p className="text-[11px] font-medium text-slate-500">UIN Ar-Raniry</p>
                    </div>
                </button>

                {/* Navigasi Desktop */}
                <nav className="hidden items-center gap-1 md:flex">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = activePage === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => onNavigate(item.id)}
                                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${active
                                    ? 'bg-violet-50 text-violet-700'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                            >
                                <Icon className="h-4 w-4" />
                                {item.label}
                                {item.badge > 0 && (
                                    <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-700 px-1.5 text-[11px] font-bold text-white">
                                        {item.badge}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Tombol Akun Desktop */}
                <div className="hidden items-center gap-2 md:flex">
                    {currentUser ? (
                        <>
                            <button
                                type="button"
                                onClick={() => onNavigate('dashboard')}
                                className="flex items-center gap-2.5 rounded-2xl border border-violet-100 bg-violet-50/50 py-1.5 pl-1.5 pr-3 text-left transition hover:border-violet-200 hover:bg-violet-50"
                            >
                                <Avatar name={currentUser.full_name} size="sm" />
                                <div className="max-w-[140px] leading-tight">
                                    <p className="truncate text-xs font-bold text-slate-900">{currentUser.full_name}</p>
                                    <p className="text-[10px] font-semibold uppercase tracking-wide text-violet-700">
                                        {currentUser.role}
                                    </p>
                                </div>
                            </button>
                            <button
                                type="button"
                                onClick={onLogout}
                                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                                title="Keluar"
                                aria-label="Keluar"
                            >
                                <LogOut className="h-4 w-4" />
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={() => onOpenAuth('login')}
                                className="rounded-xl border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
                            >
                                Masuk
                            </button>
                            <button
                                type="button"
                                onClick={() => onOpenAuth('register')}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-800"
                            >
                                <UserPlus className="h-4 w-4" />
                                Daftar
                            </button>
                        </>
                    )}
                </div>

                {/* Tombol Hamburger Mobile */}
                <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-violet-100 bg-white text-slate-700 md:hidden"
                    aria-label="Buka menu navigasi"
                >
                    {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            {/* Menu Mobile */}
            {isMobileMenuOpen && (
                <div className="border-t border-violet-100 bg-white px-4 pb-4 pt-3 md:hidden">
                    <div className="flex flex-col gap-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const active = activePage === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                        onNavigate(item.id);
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${active ? 'bg-violet-50 text-violet-700' : 'text-slate-700 hover:bg-slate-50'
                                        }`}
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Icon className="h-4 w-4" />
                                        {item.label}
                                    </span>
                                    {item.badge > 0 && (
                                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-700 px-1.5 text-[11px] font-bold text-white">
                                            {item.badge}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-3 border-t border-violet-100 pt-3">
                        {currentUser ? (
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <Avatar name={currentUser.full_name} size="sm" />
                                    <div className="leading-tight">
                                        <p className="text-sm font-bold text-slate-900">{currentUser.full_name}</p>
                                        <p className="text-xs font-semibold uppercase text-violet-700">
                                            {currentUser.role}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onLogout();
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                >
                                    <LogOut className="h-3.5 w-3.5" />
                                    Keluar
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        onOpenAuth('login');
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className="rounded-xl border border-violet-200 bg-white py-2.5 text-sm font-semibold text-violet-700"
                                >
                                    Masuk
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onOpenAuth('register');
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className="rounded-xl bg-violet-700 py-2.5 text-sm font-semibold text-white"
                                >
                                    Daftar
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}