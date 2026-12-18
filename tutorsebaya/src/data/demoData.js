/**
 * Data contoh & persistensi localStorage untuk Mode Demo Lokal.
 * Modul ini hanya dipakai apabila file .env Supabase belum diisi.
 */
import { DEMO_STORAGE_KEY } from '../lib/supabase';
import { getDateISO } from '../utils/helpers';

/** Membuat dataset awal studi kasus UIN Ar-Raniry */
export const createInitialDemoState = () => {
    const categories = [
        {
            id: 'cat-ti',
            name: 'Teknologi Informasi & Pemrograman',
            slug: 'teknologi-informasi',
            description: 'Matkul koding, praktikum lab, basis data, dan jaringan komputer.',
        },
        {
            id: 'cat-sains',
            name: 'Sains & Matematika Terapan',
            slug: 'sains-matematika',
            description: 'Kalkulus, aljabar, statistika dasar, dan praktikum sains.',
        },
        {
            id: 'cat-ekonomi',
            name: 'Ekonomi, Bisnis & Analisis Data',
            slug: 'ekonomi-bisnis',
            description: 'Akuntansi, pengolahan data spreadsheet/SPSS, dan ekonomi dasar.',
        },
        {
            id: 'cat-umum',
            name: 'Mata Kuliah Umum & Akademik',
            slug: 'umum-akademik',
            description: 'Penulisan laporan praktikum, Bahasa Inggris akademik, dan metodologi riset.',
        },
    ];

    const courses = [
        { id: 'crs-1', category_id: 'cat-ti', name: 'Dasar Pemrograman', level: 'Dasar' },
        { id: 'crs-2', category_id: 'cat-ti', name: 'Algoritma & Struktur Data', level: 'Menengah' },
        { id: 'crs-3', category_id: 'cat-ti', name: 'Basis Data (SQL)', level: 'Dasar' },
        { id: 'crs-4', category_id: 'cat-ti', name: 'Pemrograman Web', level: 'Menengah' },
        { id: 'crs-5', category_id: 'cat-ti', name: 'Jaringan Komputer', level: 'Menengah' },
        { id: 'crs-6', category_id: 'cat-sains', name: 'Kalkulus Dasar', level: 'Dasar' },
        { id: 'crs-7', category_id: 'cat-sains', name: 'Matematika Diskrit', level: 'Menengah' },
        { id: 'crs-8', category_id: 'cat-sains', name: 'Statistika Dasar', level: 'Dasar' },
        { id: 'crs-9', category_id: 'cat-ekonomi', name: 'Pengantar Akuntansi', level: 'Dasar' },
        { id: 'crs-10', category_id: 'cat-ekonomi', name: 'Praktikum SPSS & Olah Data', level: 'Menengah' },
        { id: 'crs-11', category_id: 'cat-umum', name: 'Penulisan Laporan Praktikum', level: 'Dasar' },
        { id: 'crs-12', category_id: 'cat-umum', name: 'Bahasa Inggris Akademik', level: 'Dasar' },
    ];

    const profiles = [
        {
            id: 'user-admin',
            full_name: 'Admin TutorSebaya',
            email: 'admin@tutorsebaya.demo',
            nim: '210705001',
            faculty_major: 'FST - Teknologi Informasi',
            whatsapp: '081260000001',
            role: 'admin',
        },
        {
            id: 'user-mentor-1',
            full_name: 'Teuku Rizki Pratama',
            email: 'rizki@tutorsebaya.demo',
            nim: '220705042',
            faculty_major: 'FST - Teknologi Informasi',
            whatsapp: '081260000011',
            role: 'mentor',
        },
        {
            id: 'user-mentor-2',
            full_name: 'Cut Nadia Safira',
            email: 'nadia@tutorsebaya.demo',
            nim: '220702019',
            faculty_major: 'FST - Matematika',
            whatsapp: '081260000022',
            role: 'mentor',
        },
        {
            id: 'user-mentor-3',
            full_name: 'Farhan Maulidi',
            email: 'farhan@tutorsebaya.demo',
            nim: '210705088',
            faculty_major: 'FST - Teknologi Informasi',
            whatsapp: '081260000033',
            role: 'mentor',
        },
        {
            id: 'user-mentor-4',
            full_name: 'Sarah Azzahra',
            email: 'sarah@tutorsebaya.demo',
            nim: '220602055',
            faculty_major: 'FEBI - Akuntansi',
            whatsapp: '081260000044',
            role: 'mentor',
        },
        {
            id: 'user-student-1',
            full_name: 'Rafi Ramadhan',
            email: 'rafi@tutorsebaya.demo',
            nim: '250705012',
            faculty_major: 'FST - Teknologi Informasi',
            whatsapp: '085270001122',
            role: 'mahasiswa',
        },
    ];

    const mentors = [
        {
            id: 'mnt-1',
            user_id: 'user-mentor-1',
            display_name: 'Bang Rizki Pratama',
            headline: 'Aslab Basis Data & Pemrograman Dasar — Bikin SQL & Koding Nggak Bikin Pusing',
            bio: 'Mahasiswa semester 6 Teknologi Informasi UIN Ar-Raniry. Biasa bantu adik tingkat paham konsep dasar logika pemrograman, debugging tugas praktikum, sampai query SQL JOIN dan normalisasi tabel.',
            major: 'Teknologi Informasi',
            semester: 6,
            hourly_rate: 25000,
            methods: ['Warkop', 'Online'],
            warkop_area: 'Area Warkop Darussalam',
            available_schedule: 'Senin–Kamis (16.30–21.00), Sabtu fleksibel',
            experience_note: 'Asisten Lab Basis Data (2 semester), Nilai A Daspro & Basdat',
            rating: 4.9,
            status: 'approved',
            created_at: '2026-12-10T08:00:00Z',
        },
        {
            id: 'mnt-2',
            user_id: 'user-mentor-2',
            display_name: 'Kak Cut Nadia',
            headline: 'Tutor Kalkulus, Matdis & Statistika — Jelasin Pelan Sampai Benar-Benar Paham',
            bio: 'Suka ngajar dengan pendekatan latihan soal langkah demi langkah. Cocok buat persiapan UTS/UAS atau menyelesaikan laporan praktikum statistika pakai data kampus.',
            major: 'Pendidikan Matematika',
            semester: 6,
            hourly_rate: 20000,
            methods: ['Warkop', 'Online'],
            warkop_area: 'Perpustakaan / Kantin UIN Ar-Raniry',
            available_schedule: 'Selasa, Rabu, Jumat (14.00–17.30)',
            experience_note: 'Tutor bimbingan angkatan 2024–2025, IPK 3.85',
            rating: 5.0,
            status: 'approved',
            created_at: '2026-12-11T10:00:00Z',
        },
        {
            id: 'mnt-3',
            user_id: 'user-mentor-3',
            display_name: 'Bang Farhan Maulidi',
            headline: 'Bantu Praktikum Web (HTML/CSS/React), Jaringan Cisco & Laporan Lab',
            bio: 'Sering pegang project web mahasiswa dan simulasi Packet Tracer. Siap bantu bedah error kode, bikin layout responsif, atau review struktur laporan praktikum biar rapi.',
            major: 'Teknologi Informasi',
            semester: 8,
            hourly_rate: 30000,
            methods: ['Warkop', 'Online'],
            warkop_area: 'Area Warkop Kopelma',
            available_schedule: 'Setiap malam (19.30–22.00) & Minggu siang',
            experience_note: 'Aslab Jaringan Komputer, Finalis Hackathon Kampus',
            rating: 4.8,
            status: 'approved',
            created_at: '2026-12-12T12:00:00Z',
        },
        {
            id: 'mnt-4',
            user_id: 'user-mentor-4',
            display_name: 'Kak Sarah Azzahra',
            headline: 'Praktikum Akuntansi, Olah Data SPSS & Penulisan Akademik',
            bio: 'Terbiasa membantu teman-teman lintas jurusan menyelesaikan uji validitas/reliabilitas di SPSS serta menyusun jurnal umum & laporan praktikum rapi sesuai pedoman.',
            major: 'Akuntansi Syariah',
            semester: 6,
            hourly_rate: 25000,
            methods: ['Online'],
            warkop_area: '',
            available_schedule: 'Rabu–Sabtu (19.00–21.30)',
            experience_note: 'Nilai A Statistika Ekonomi & Pengantar Akuntansi',
            rating: 4.9,
            status: 'approved',
            created_at: '2026-12-13T14:00:00Z',
        },
    ];

    const mentorCourses = [
        { mentor_id: 'mnt-1', course_id: 'crs-1' },
        { mentor_id: 'mnt-1', course_id: 'crs-2' },
        { mentor_id: 'mnt-1', course_id: 'crs-3' },
        { mentor_id: 'mnt-2', course_id: 'crs-6' },
        { mentor_id: 'mnt-2', course_id: 'crs-7' },
        { mentor_id: 'mnt-2', course_id: 'crs-8' },
        { mentor_id: 'mnt-3', course_id: 'crs-4' },
        { mentor_id: 'mnt-3', course_id: 'crs-5' },
        { mentor_id: 'mnt-3', course_id: 'crs-11' },
        { mentor_id: 'mnt-4', course_id: 'crs-9' },
        { mentor_id: 'mnt-4', course_id: 'crs-10' },
        { mentor_id: 'mnt-4', course_id: 'crs-11' },
        { mentor_id: 'mnt-4', course_id: 'crs-12' },
    ];

    const bookings = [
        {
            id: 'bk-1',
            student_id: 'user-student-1',
            mentor_id: 'mnt-1',
            course_id: 'crs-3',
            session_date: getDateISO(1),
            session_time: '19:30',
            duration_hours: 2,
            method: 'Warkop',
            location_note: 'Area Warkop Darussalam (deket gerbang utama)',
            topic_notes: 'Bingung bedain INNER JOIN sama LEFT JOIN untuk tugas praktikum modul 5.',
            total_price: 50000,
            payment_method: 'QRIS (Simulasi)',
            payment_status: 'paid_simulated',
            booking_status: 'accepted',
            mentor_reply:
                'Siap! Kita ketemu di meja pojok belakang jam 19.30, jangan lupa bawa laptop yang sudah ada database tugasnya ya.',
            created_at: '2026-12-17T11:30:00Z',
        },
        {
            id: 'bk-2',
            student_id: 'user-student-1',
            mentor_id: 'mnt-2',
            course_id: 'crs-6',
            session_date: getDateISO(3),
            session_time: '16:00',
            duration_hours: 1,
            method: 'Online',
            location_note: 'Google Meet (link menyusul dari mentor)',
            topic_notes: 'Review integral substitusi sebelum kuis minggu depan.',
            total_price: 20000,
            payment_method: 'Transfer Bank (Simulasi)',
            payment_status: 'unpaid',
            booking_status: 'pending',
            mentor_reply: '',
            created_at: '2026-12-18T09:15:00Z',
        },
    ];

    return {
        categories,
        courses,
        profiles,
        mentors,
        mentorCourses,
        bookings,
        demoUserId: null,
    };
};

/** Memuat state demo dari localStorage (atau membuat data awal jika belum ada) */
export const loadDemoState = () => {
    try {
        const raw = localStorage.getItem(DEMO_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.categories && parsed?.courses) return parsed;
        }
    } catch {
        // Abaikan error localStorage jika dibatasi browser
    }
    return createInitialDemoState();
};

/** Menyimpan state demo terbaru ke localStorage */
export const saveDemoState = (state) => {
    try {
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Abaikan error kuota penyimpanan browser
    }
};