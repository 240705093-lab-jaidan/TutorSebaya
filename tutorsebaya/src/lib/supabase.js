/**
 * Konfigurasi klien Supabase & deteksi environment Vite.
 * Jika VITE_SUPABASE_URL atau VITE_SUPABASE_ANON_KEY belum diisi di .env,
 * aplikasi otomatis berjalan pada Mode Demo Lokal menggunakan localStorage.
 */
import { createClient } from '@supabase/supabase-js';

/** Membaca variabel environment Vite dengan aman */
const readEnv = (key) => {
try {
    return (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) || '';
} catch {
    return '';
}
};

const SUPABASE_URL = readEnv('VITE_SUPABASE_URL').trim();
const SUPABASE_ANON_KEY = readEnv('VITE_SUPABASE_ANON_KEY').trim();

/** Penanda apakah kredensial Supabase valid sudah dipasang di file .env */
export const IS_SUPABASE_CONFIGURED = Boolean(
SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL.startsWith('http') &&
    !SUPABASE_URL.includes('xxxxxxxxxxxx') &&
    !SUPABASE_ANON_KEY.includes('isi_anon')
);

/** Instance klien Supabase (null saat berada di Mode Demo Lokal) */
export const supabase = IS_SUPABASE_CONFIGURED
? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
: null;

/** Kunci penyimpanan localStorage khusus Mode Demo Lokal */
export const DEMO_STORAGE_KEY = 'tutorsebaya_uin_demo_v1';