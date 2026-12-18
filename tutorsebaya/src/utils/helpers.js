/**
 * Konstanta domain aplikasi TutorSebaya & kumpulan fungsi bantuan (formatter).
 */
import {
    Wallet,
    CreditCard,
    QrCode,
    Clock,
    CheckCircle2,
    Award,
    XCircle,
    Ban,
} from "lucide-react";

/** Saran area tatap muka sekitar UIN Ar-Raniry */
export const WARKOP_SUGGESTIONS = [
    "Area Warkop Darussalam",
    "Area Warkop Kopelma",
    "Sekitar Rukoh",
    "Area Tungkop",
    "Perpustakaan / Kantin UIN Ar-Raniry",
];

/** Pilihan slot jam mulai sesi belajar */
export const TIME_SLOTS = [
    "08:30",
    "10:00",
    "14:00",
    "16:00",
    "19:30",
    "20:30",
];

/** Opsi metode pembayaran (QRIS & Transfer Bank bersifat simulasi demo) */
export const PAYMENT_METHODS = [
    {
        id: "Tunai di Warkop",
        label: "Tunai di Warkop",
        desc: "Bayar langsung ke mentor saat sesi tatap muka.",
        icon: Wallet,
    },
    {
        id: "Transfer Bank (Simulasi)",
        label: "Transfer Bank (Simulasi)",
        desc: "Tampilan formalitas rekening contoh untuk demo.",
        icon: CreditCard,
    },
    {
        id: "QRIS (Simulasi)",
        label: "QRIS (Simulasi)",
        desc: "Tampilan formalitas kode QR contoh untuk demo.",
        icon: QrCode,
    },
];

/** Metadata tampilan badge status pemesanan (booking) */
export const BOOKING_STATUS_META = {
    pending: {
        label: "Menunggu Konfirmasi",
        className: "bg-amber-50 text-amber-700 border-amber-200",
        icon: Clock,
    },
    accepted: {
        label: "Diterima",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
        icon: CheckCircle2,
    },
    completed: {
        label: "Selesai",
        className: "bg-violet-50 text-violet-700 border-violet-200",
        icon: Award,
    },
    rejected: {
        label: "Ditolak",
        className: "bg-rose-50 text-rose-700 border-rose-200",
        icon: XCircle,
    },
    cancelled: {
        label: "Dibatalkan",
        className: "bg-slate-100 text-slate-600 border-slate-200",
        icon: Ban,
    },
};

/** Metadata tampilan badge status verifikasi mentor */
export const MENTOR_STATUS_META = {
    pending: {
        label: "Menunggu Verifikasi",
        className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    approved: {
        label: "Terverifikasi",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    rejected: {
        label: "Perlu Perbaikan / Ditolak",
        className: "bg-rose-50 text-rose-700 border-rose-200",
    },
};

/** Metadata tampilan badge status pembayaran */
export const PAYMENT_STATUS_META = {
    paid_simulated: {
        label: "Lunas (Simulasi)",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    unpaid: {
        label: "Belum Dibayar",
        className: "bg-amber-50 text-amber-700 border-amber-200",
    },
};

/** Pilihan warna gradasi keunguan untuk avatar inisial */
export const AVATAR_GRADIENTS = [
    "from-violet-600 to-purple-700",
    "from-purple-600 to-indigo-700",
    "from-fuchsia-600 to-violet-700",
    "from-indigo-600 to-violet-600",
    "from-violet-700 to-fuchsia-600",
];

/** Format angka ke Rupiah tanpa desimal (contoh: Rp25.000) */
export const formatRupiah = (amount) => {
    const numeric = Number(amount) || 0;
    return "Rp" + numeric.toLocaleString("id-ID");
};

/** Format tanggal YYYY-MM-DD ke bahasa Indonesia tanpa bug timezone UTC */
export const formatTanggal = (dateStr) => {
    if (!dateStr) return "-";
    const parts = String(dateStr).split("-");
    if (parts.length !== 3) return dateStr;
    const date = new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2]),
    );
    if (Number.isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

/** Mengambil string tanggal lokal dalam format YYYY-MM-DD */
export const getDateISO = (offsetDays = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

/** Mengubah teks nama kategori menjadi slug URL yang rapi */
export const toSlug = (text) =>
    String(text || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

/** Mengambil maksimal 2 huruf inisial dari nama lengkap */
export const getInitials = (name) => {
    if (!name) return "TS";
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
};

/** Memilih gradasi warna avatar secara konsisten berdasarkan teks nama */
export const getAvatarGradient = (seed = "") => {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
        hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
};

/** Menerjemahkan pesan error Supabase ke bahasa Indonesia yang ramah pengguna */
export const formatErrorMessage = (error) => {
    const msg = error?.message || String(error || "Terjadi kesalahan.");
    if (error?.code === "23505" || msg.includes("duplicate key")) {
        return "Data tersebut sudah terdaftar. Coba gunakan nama atau nilai lain.";
    }
    if (error?.code === "23503" || msg.includes("foreign key")) {
        return "Data ini tidak bisa dihapus karena masih terhubung dengan pesanan atau data lain.";
    }
    if (msg.includes("Invalid login credentials")) {
        return "Email atau password tidak sesuai. Silakan periksa kembali.";
    }
    if (msg.includes("User already registered")) {
        return "Email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.";
    }
    if (msg.includes("Password should be at least")) {
        return "Password minimal 6 karakter.";
    }
    if (msg.includes("Email not confirmed")) {
        return "Email belum dikonfirmasi. Pastikan opsi Confirm Email di Supabase sudah dimatikan.";
    }
    return msg;
};
