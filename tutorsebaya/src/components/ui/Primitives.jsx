/**
 * Komponen antarmuka dasar yang dipakai ulang di berbagai halaman:
 * Avatar, StatusBadge, MethodChip, StatCard, Modal, ConfirmDialog,
 * ToastContainer, EmptyState, SimulatedQRIS, dan ErrorBoundary.
 */
import React, { useEffect } from 'react';
import {
    Coffee,
    Video,
    X,
    CheckCircle2,
    AlertCircle,
    Info,
    Search,
    RefreshCw,
} from 'lucide-react';
import { getInitials, getAvatarGradient, formatRupiah } from '../../utils/helpers';

/** Penangkap error tak terduga agar layar tidak menjadi putih kosong */
export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, message: '' };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            message: error?.message || 'Terjadi kendala saat menampilkan halaman.',
        };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary menangkap error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center">
                    <AlertCircle className="h-10 w-10 text-rose-600" />
                    <h2 className="mt-4 text-lg font-extrabold text-slate-900">
                        Oops, ada kendala tampilan
                    </h2>
                    <p className="mt-1.5 max-w-md text-sm text-slate-600">{this.state.message}</p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-800"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Muat Ulang Halaman
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

/** Avatar inisial dengan warna gradasi konsisten berdasarkan nama */
export function Avatar({ name, size = 'md', className = '' }) {
    const sizes = {
        sm: 'h-9 w-9 text-xs rounded-xl',
        md: 'h-12 w-12 text-sm rounded-2xl',
        lg: 'h-16 w-16 text-lg rounded-2xl',
    };
    return (
        <div
            className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br font-bold text-white shadow-sm ${getAvatarGradient(
                name
            )} ${sizes[size] || sizes.md} ${className}`}
        >
            {getInitials(name)}
        </div>
    );
}

/** Lencana status berwarna sesuai metadata status */
export function StatusBadge({ meta, icon: Icon }) {
    if (!meta) return null;
    const BadgeIcon = Icon || meta.icon;
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.className}`}
        >
            {BadgeIcon && <BadgeIcon className="h-3.5 w-3.5" />}
            {meta.label}
        </span>
    );
}

/** Label metode belajar Warkop / Online */
export function MethodChip({ method }) {
    const isWarkop = method === 'Warkop';
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${isWarkop
                ? 'border-amber-200 bg-amber-50 text-amber-800'
                : 'border-indigo-200 bg-indigo-50 text-indigo-700'
                }`}
        >
            {isWarkop ? <Coffee className="h-3 w-3" /> : <Video className="h-3 w-3" />}
            {method}
        </span>
    );
}

/** Kartu ringkasan angka statistik */
export function StatCard({ label, value, icon: Icon, hint, tone = 'violet' }) {
    const tones = {
        violet: 'bg-violet-50 text-violet-700 border-violet-100',
        amber: 'bg-amber-50 text-amber-700 border-amber-100',
        emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    };
    return (
        <div className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-medium text-slate-500">{label}</p>
                    <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                        {value}
                    </p>
                    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
                </div>
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${tones[tone]}`}
                >
                    {Icon && <Icon className="h-5 w-5" />}
                </div>
            </div>
        </div>
    );
}

/** Dialog modal umum yang mendukung tombol Escape & klik backdrop */
export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-xl', children }) {
    useEffect(() => {
        if (!open) return;
        const handleKey = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:p-5"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            role="dialog"
            aria-modal="true"
        >
            <div
                className={`relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-2xl ${maxWidth}`}
            >
                <div className="flex items-start justify-between gap-4 border-b border-violet-100 bg-gradient-to-r from-violet-50/70 to-white px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                        aria-label="Tutup dialog"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
            </div>
        </div>
    );
}

/** Dialog konfirmasi kustom pengganti window.confirm() */
export function ConfirmDialog({ config, onClose }) {
    if (!config?.open) return null;
    const isDanger = config.variant === 'danger';
    return (
        <Modal open={config.open} onClose={onClose} title={config.title} maxWidth="max-w-md">
            <p className="text-sm leading-relaxed text-slate-600">{config.message}</p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                    Batal
                </button>
                <button
                    type="button"
                    onClick={async () => {
                        await config.onConfirm();
                        onClose();
                    }}
                    className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition ${isDanger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-violet-700 hover:bg-violet-800'
                        }`}
                >
                    {config.confirmLabel || 'Ya, Lanjutkan'}
                </button>
            </div>
        </Modal>
    );
}

/** Wadah notifikasi toast melayang di kanan bawah */
export function ToastContainer({ toasts, onDismiss }) {
    if (!toasts.length) return null;
    return (
        <div className="fixed bottom-4 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
            {toasts.map((toast) => {
                const styles = {
                    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
                    error: 'border-rose-200 bg-rose-50 text-rose-900',
                    info: 'border-violet-200 bg-violet-50 text-violet-900',
                };
                const Icon =
                    toast.type === 'success'
                        ? CheckCircle2
                        : toast.type === 'error'
                            ? AlertCircle
                            : Info;
                return (
                    <div
                        key={toast.id}
                        className={`flex items-start gap-3 rounded-2xl border p-3.5 shadow-lg transition ${styles[toast.type] || styles.info
                            }`}
                    >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                        <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
                        <button
                            type="button"
                            onClick={() => onDismiss(toast.id)}
                            className="rounded-lg p-0.5 opacity-60 transition hover:opacity-100"
                            aria-label="Tutup notifikasi"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}

/** Tampilan kosong saat daftar atau pencarian belum memiliki data */
export function EmptyState({ icon: Icon = Search, title, description, action }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-violet-200 bg-white/80 px-6 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <Icon className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>
            {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
        </div>
    );
}

/** Ilustrasi kode QRIS simulasi berbasis inline SVG (tanpa gambar eksternal) */
export function SimulatedQRIS({ amount }) {
    const cells = [];
    const size = 17;
    for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
            const inTopLeft = r < 5 && c < 5;
            const inTopRight = r < 5 && c >= size - 5;
            const inBottomLeft = r >= size - 5 && c < 5;
            const inCenterBadge = r >= 7 && r <= 9 && c >= 6 && c <= 10;

            if (inCenterBadge) continue;
            let fill = false;
            if (inTopLeft || inTopRight || inBottomLeft) {
                const lr = r >= size - 5 ? r - (size - 5) : r;
                const lc = c >= size - 5 ? c - (size - 5) : c;
                const isBorder = lr === 0 || lr === 4 || lc === 0 || lc === 4;
                const isCore = lr === 2 && lc === 2;
                fill = isBorder || isCore;
            } else {
                fill = (r * 7 + c * 11 + r * c) % 3 === 0 || (r + c * 5) % 4 === 0;
            }
            if (fill) {
                cells.push(
                    <rect
                        key={`${r}-${c}`}
                        x={10 + c * 8}
                        y={10 + r * 8}
                        width={7}
                        height={7}
                        rx={1.5}
                        fill="#1E1B4B"
                    />
                );
            }
        }
    }

    return (
        <div className="mx-auto flex max-w-xs flex-col items-center rounded-2xl border-2 border-violet-200 bg-white p-4 shadow-sm">
            <div className="mb-2 flex w-full items-center justify-between border-b border-dashed border-violet-100 pb-2">
                <span className="text-xs font-extrabold tracking-wider text-violet-800">QRIS</span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    SIMULASI DEMO
                </span>
            </div>
            <p className="mb-2 text-xs font-semibold text-slate-700">TutorSebaya • UIN Ar-Raniry</p>
            <svg viewBox="0 0 156 156" className="h-44 w-44 rounded-xl bg-violet-50/40 p-1">
                {cells}
                <rect x="52" y="64" width="52" height="28" rx="6" fill="#6D28D9" />
                <text
                    x="78"
                    y="82"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="bold"
                    fill="#FFFFFF"
                    fontFamily="sans-serif"
                >
                    DEMO
                </text>
            </svg>
            <p className="mt-2 text-xs text-slate-500">Total Tagihan Simulasi</p>
            <p className="text-lg font-extrabold text-violet-700 tabular-nums">{formatRupiah(amount)}</p>
        </div>
    );
}