/**
 * Komponen root TutorSebaya.
 * Mengelola state global, autentikasi, komunikasi database Supabase / Mode Demo,
 * routing antar-halaman, dan seluruh dialog/toast utama.
 */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Loader2, LogIn } from 'lucide-react';
import { IS_SUPABASE_CONFIGURED, supabase } from './lib/supabase';
import { toSlug, formatErrorMessage } from './utils/helpers';
import { loadDemoState, saveDemoState } from './data/demoData';
import {
  ConfirmDialog,
  ToastContainer,
  EmptyState,
  ErrorBoundary,
} from './components/ui/Primitives';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AuthModal, MentorDetailModal, BookingModal } from './components/modals/AppModals';
import { HomePage } from './pages/HomePage';
import { DirectoryPage } from './pages/DirectoryPage';
import { BecomeMentorPage } from './pages/BecomeMentorPage';
import { DashboardPage } from './pages/DashboardPage';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [mentorCourses, setMentorCourses] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [currentUser, setCurrentUser] = useState(null);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [filters, setFilters] = useState({
    keyword: '',
    categoryId: '',
    courseId: '',
    method: 'Semua',
    maxRate: 100000,
    sortBy: 'newest',
  });

  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [detailMentor, setDetailMentor] = useState(null);
  const [bookingMentor, setBookingMentor] = useState(null);
  const [pendingBookingAfterLogin, setPendingBookingAfterLogin] = useState(null);
  const [confirmConfig, setConfirmConfig] = useState({ open: false });

  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /** Terapkan state dari penyimpanan Mode Demo Lokal */
  const applyDemoState = useCallback((demo) => {
    setCategories(demo.categories || []);
    setCourses(demo.courses || []);
    setMentors(demo.mentors || []);
    setMentorCourses(demo.mentorCourses || []);
    setProfiles(demo.profiles || []);
    setBookings(demo.bookings || []);
    const activeProfile = demo.demoUserId
      ? (demo.profiles || []).find((p) => p.id === demo.demoUserId) || null
      : null;
    setCurrentUser(activeProfile);
  }, []);

  /** Ambil seluruh data dari Supabase sesuai hak akses RLS pengguna */
  const loadSupabaseData = useCallback(async (sessionUser = null) => {
    if (!supabase) return;
    const [catRes, crsRes, mntRes, mcRes] = await Promise.all([
      supabase.from('categories').select('*').order('name'),
      supabase.from('courses').select('*').order('name'),
      supabase.from('mentors').select('*').order('created_at', { ascending: false }),
      supabase.from('mentor_courses').select('*'),
    ]);

    if (catRes.error) throw catRes.error;
    if (crsRes.error) throw crsRes.error;
    if (mntRes.error) throw mntRes.error;
    if (mcRes.error) throw mcRes.error;

    setCategories(catRes.data || []);
    setCourses(crsRes.data || []);
    setMentors(mntRes.data || []);
    setMentorCourses(mcRes.data || []);

    if (sessionUser) {
      const [profRes, bookRes] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('bookings').select('*').order('created_at', { ascending: false }),
      ]);

      if (profRes.data) {
        setProfiles(profRes.data);
        const me = profRes.data.find((p) => p.id === sessionUser.id);
        if (me) {
          setCurrentUser(me);
        } else {
          const { data: ownProfile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', sessionUser.id)
            .maybeSingle();
          setCurrentUser(
            ownProfile || {
              id: sessionUser.id,
              email: sessionUser.email,
              full_name:
                sessionUser.user_metadata?.full_name ||
                sessionUser.email?.split('@')[0] ||
                'Pengguna',
              role: 'mahasiswa',
            }
          );
        }
      }
      if (bookRes.data) setBookings(bookRes.data);
    } else {
      setProfiles([]);
      setBookings([]);
      setCurrentUser(null);
    }
  }, []);

  /** Inisialisasi awal & langganan perubahan status login Supabase */
  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        if (IS_SUPABASE_CONFIGURED && supabase) {
          const { data } = await supabase.auth.getSession();
          if (!active) return;
          await loadSupabaseData(data?.session?.user || null);
        } else {
          const demo = loadDemoState();
          if (!active) return;
          applyDemoState(demo);
        }
      } catch (err) {
        if (active) showToast(formatErrorMessage(err), 'error');
      } finally {
        if (active) setLoadingInitial(false);
      }
    };

    init();

    let subscription = null;
    if (IS_SUPABASE_CONFIGURED && supabase) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        // Ditunda 1 tick agar tidak berbenturan dengan auth lock internal Supabase v2
        setTimeout(() => {
          loadSupabaseData(session?.user || null).catch((err) => {
            showToast(formatErrorMessage(err), 'error');
          });
        }, 0);
      });
      subscription = data?.subscription || null;
    }

    return () => {
      active = false;
      if (subscription) subscription.unsubscribe();
    };
  }, [applyDemoState, loadSupabaseData, showToast]);

  /** Lanjutkan modal booking otomatis setelah user selesai login */
  useEffect(() => {
    if (currentUser && pendingBookingAfterLogin) {
      setBookingMentor(pendingBookingAfterLogin);
      setPendingBookingAfterLogin(null);
    }
  }, [currentUser, pendingBookingAfterLogin]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (IS_SUPABASE_CONFIGURED && supabase) {
        const { data } = await supabase.auth.getSession();
        await loadSupabaseData(data?.session?.user || null);
      } else {
        applyDemoState(loadDemoState());
      }
      showToast('Data berhasil diperbarui.', 'info');
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
    } finally {
      setRefreshing(false);
    }
  }, [applyDemoState, loadSupabaseData, showToast]);

  const handleNavigate = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Lookup map turunan
  const approvedMentors = useMemo(
    () => mentors.filter((m) => m.status === 'approved'),
    [mentors]
  );

  const mentorCourseMap = useMemo(() => {
    const courseById = new Map(courses.map((c) => [c.id, c]));
    const map = new Map();
    mentorCourses.forEach((rel) => {
      const course = courseById.get(rel.course_id);
      if (!course) return;
      if (!map.has(rel.mentor_id)) map.set(rel.mentor_id, []);
      map.get(rel.mentor_id).push(course);
    });
    return map;
  }, [courses, mentorCourses]);

  const profilesMap = useMemo(() => new Map(profiles.map((p) => [p.id, p])), [profiles]);

  const myMentorRecord = useMemo(
    () => (currentUser ? mentors.find((m) => m.user_id === currentUser.id) || null : null),
    [mentors, currentUser]
  );

  const myMentorCourseIds = useMemo(
    () =>
      myMentorRecord
        ? mentorCourses.filter((rel) => rel.mentor_id === myMentorRecord.id).map((r) => r.course_id)
        : [],
    [mentorCourses, myMentorRecord]
  );

  const pendingMentorCountForBadge =
    currentUser?.role === 'admin' ? mentors.filter((m) => m.status === 'pending').length : 0;

  const pendingBookingCountForBadge = myMentorRecord
    ? bookings.filter((b) => b.mentor_id === myMentorRecord.id && b.booking_status === 'pending')
      .length
    : 0;

  /* ---------------- AKSI AUTENTIKASI ---------------- */

  const handleLogin = async (email, password) => {
    if (IS_SUPABASE_CONFIGURED && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await loadSupabaseData(data.user);
      showToast('Berhasil masuk! Selamat belajar.');
    } else {
      const demo = loadDemoState();
      const found = demo.profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
      if (!found) {
        throw new Error('Akun tidak ditemukan. Gunakan tombol pintasan demo atau daftar akun baru.');
      }
      demo.demoUserId = found.id;
      saveDemoState(demo);
      applyDemoState(demo);
      showToast(`Masuk sebagai ${found.full_name} (Mode Demo).`);
    }
  };

  const handleRegister = async (form) => {
    if (IS_SUPABASE_CONFIGURED && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.full_name.trim(),
            nim: form.nim.trim(),
            faculty_major: form.faculty_major.trim(),
            whatsapp: form.whatsapp.trim(),
          },
        },
      });
      if (error) throw error;
      if (!data.session) {
        showToast(
          'Akun dibuat! Jika diminta verifikasi email, matikan opsi Confirm Email di Supabase.',
          'info'
        );
        return;
      }
      await new Promise((res) => setTimeout(res, 350));
      await loadSupabaseData(data.user);
      showToast('Akun berhasil dibuat! Selamat datang di TutorSebaya.');
    } else {
      const demo = loadDemoState();
      if (demo.profiles.some((p) => p.email.toLowerCase() === form.email.toLowerCase())) {
        throw new Error('Email ini sudah terdaftar di mode demo.');
      }
      const newProfile = {
        id: `user-${Date.now()}`,
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        nim: form.nim.trim() || null,
        faculty_major: form.faculty_major.trim() || null,
        whatsapp: form.whatsapp.trim() || null,
        role: 'mahasiswa',
      };
      demo.profiles.push(newProfile);
      demo.demoUserId = newProfile.id;
      saveDemoState(demo);
      applyDemoState(demo);
      showToast('Akun demo berhasil dibuat!');
    }
  };

  const handleDemoQuickLogin = (userId) => {
    const demo = loadDemoState();
    demo.demoUserId = userId;
    saveDemoState(demo);
    applyDemoState(demo);
    const user = demo.profiles.find((p) => p.id === userId);
    if (user) showToast(`Masuk sebagai ${user.full_name} (${user.role}).`);
  };

  const handleLogout = async () => {
    try {
      if (IS_SUPABASE_CONFIGURED && supabase) {
        await supabase.auth.signOut();
        await loadSupabaseData(null);
      } else {
        const demo = loadDemoState();
        demo.demoUserId = null;
        saveDemoState(demo);
        applyDemoState(demo);
      }
      setActivePage('home');
      showToast('Kamu sudah keluar dari akun.', 'info');
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
    }
  };

  /* ---------------- AKSI BOOKING & SIMULASI BAYAR ---------------- */

  const handleRequestBookMentor = (mentor) => {
    if (!currentUser) {
      setPendingBookingAfterLogin(mentor);
      setAuthModal({ open: true, mode: 'login' });
      showToast('Masuk atau daftar akun dulu untuk memesan sesi belajar.', 'info');
      return;
    }
    if (myMentorRecord?.id === mentor.id) {
      showToast('Kamu tidak bisa memesan sesi ke profil mentor milikmu sendiri.', 'info');
      return;
    }
    setBookingMentor(mentor);
  };

  const handleSubmitBooking = async (payload) => {
    if (!currentUser) throw new Error('Silakan masuk terlebih dahulu.');

    if (IS_SUPABASE_CONFIGURED && supabase) {
      const { error } = await supabase.from('bookings').insert({
        student_id: currentUser.id,
        mentor_id: payload.mentor_id,
        course_id: payload.course_id,
        session_date: payload.session_date,
        session_time: payload.session_time,
        duration_hours: payload.duration_hours,
        method: payload.method,
        location_note: payload.location_note || null,
        topic_notes: payload.topic_notes || null,
        total_price: payload.total_price,
        payment_method: payload.payment_method,
        payment_status: payload.payment_status,
        booking_status: 'pending',
      });
      if (error) throw error;
      await loadSupabaseData(currentUser);
    } else {
      const demo = loadDemoState();
      demo.bookings.unshift({
        id: `bk-${Date.now()}`,
        student_id: currentUser.id,
        ...payload,
        booking_status: 'pending',
        mentor_reply: '',
        created_at: new Date().toISOString(),
      });
      saveDemoState(demo);
      applyDemoState(demo);
    }

    setActivePage('dashboard');
    showToast(
      payload.payment_status === 'paid_simulated'
        ? 'Pesanan & pembayaran simulasi berhasil dikirim! Menunggu konfirmasi mentor.'
        : 'Pesanan berhasil dikirim! Menunggu konfirmasi mentor.'
    );
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      if (IS_SUPABASE_CONFIGURED && supabase) {
        const { error } = await supabase
          .from('bookings')
          .update({ booking_status: 'cancelled' })
          .eq('id', bookingId);
        if (error) throw error;
        await loadSupabaseData(currentUser);
      } else {
        const demo = loadDemoState();
        demo.bookings = demo.bookings.map((b) =>
          b.id === bookingId ? { ...b, booking_status: 'cancelled' } : b
        );
        saveDemoState(demo);
        applyDemoState(demo);
      }
      showToast('Pesanan berhasil dibatalkan.', 'info');
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
    }
  };

  const handleSimulatePayBooking = async (bookingId) => {
    try {
      if (IS_SUPABASE_CONFIGURED && supabase) {
        const { error } = await supabase
          .from('bookings')
          .update({ payment_status: 'paid_simulated' })
          .eq('id', bookingId);
        if (error) throw error;
        await loadSupabaseData(currentUser);
      } else {
        const demo = loadDemoState();
        demo.bookings = demo.bookings.map((b) =>
          b.id === bookingId ? { ...b, payment_status: 'paid_simulated' } : b
        );
        saveDemoState(demo);
        applyDemoState(demo);
      }
      showToast('Pembayaran simulasi tercatat sebagai Lunas (Simulasi)!');
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
    }
  };

  const handleUpdateBookingByMentor = async (bookingId, targetStatus, mentorReply) => {
    try {
      if (IS_SUPABASE_CONFIGURED && supabase) {
        const { error } = await supabase
          .from('bookings')
          .update({ booking_status: targetStatus, mentor_reply: mentorReply || null })
          .eq('id', bookingId);
        if (error) throw error;
        await loadSupabaseData(currentUser);
      } else {
        const demo = loadDemoState();
        demo.bookings = demo.bookings.map((b) =>
          b.id === bookingId
            ? { ...b, booking_status: targetStatus, mentor_reply: mentorReply }
            : b
        );
        saveDemoState(demo);
        applyDemoState(demo);
      }
      showToast(
        targetStatus === 'accepted'
          ? 'Pesanan diterima dan balasan terkirim ke mahasiswa.'
          : targetStatus === 'completed'
            ? 'Sesi ditandai selesai. Terima kasih sudah membimbing!'
            : 'Pesanan ditolak dengan catatan balasan.'
      );
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
    }
  };

  /* ---------------- AKSI PENDAFTARAN & EDIT MENTOR ---------------- */

  const handleSaveMentorApplication = async (formData, selectedCourseIds) => {
    if (!currentUser) throw new Error('Silakan masuk terlebih dahulu.');

    if (IS_SUPABASE_CONFIGURED && supabase) {
      let mentorId = myMentorRecord?.id;
      if (mentorId) {
        const { error: updErr } = await supabase
          .from('mentors')
          .update({
            display_name: formData.display_name,
            headline: formData.headline,
            bio: formData.bio || null,
            major: formData.major,
            semester: formData.semester,
            hourly_rate: formData.hourly_rate,
            methods: formData.methods,
            warkop_area: formData.warkop_area || null,
            available_schedule: formData.available_schedule || null,
            experience_note: formData.experience_note || null,
          })
          .eq('id', mentorId);
        if (updErr) throw updErr;
      } else {
        const { data: inserted, error: insErr } = await supabase
          .from('mentors')
          .insert({
            user_id: currentUser.id,
            display_name: formData.display_name,
            headline: formData.headline,
            bio: formData.bio || null,
            major: formData.major,
            semester: formData.semester,
            hourly_rate: formData.hourly_rate,
            methods: formData.methods,
            warkop_area: formData.warkop_area || null,
            available_schedule: formData.available_schedule || null,
            experience_note: formData.experience_note || null,
            status: 'pending',
          })
          .select()
          .single();
        if (insErr) throw insErr;
        mentorId = inserted.id;
      }

      const { error: delErr } = await supabase
        .from('mentor_courses')
        .delete()
        .eq('mentor_id', mentorId);
      if (delErr) throw delErr;

      if (selectedCourseIds.length > 0) {
        const rows = selectedCourseIds.map((course_id) => ({ mentor_id: mentorId, course_id }));
        const { error: mcErr } = await supabase.from('mentor_courses').insert(rows);
        if (mcErr) throw mcErr;
      }

      await loadSupabaseData(currentUser);
    } else {
      const demo = loadDemoState();
      let mentorId = myMentorRecord?.id;
      if (mentorId) {
        demo.mentors = demo.mentors.map((m) => (m.id === mentorId ? { ...m, ...formData } : m));
      } else {
        mentorId = `mnt-${Date.now()}`;
        demo.mentors.unshift({
          id: mentorId,
          user_id: currentUser.id,
          ...formData,
          rating: 5.0,
          status: 'pending',
          created_at: new Date().toISOString(),
        });
      }
      demo.mentorCourses = demo.mentorCourses.filter((rel) => rel.mentor_id !== mentorId);
      selectedCourseIds.forEach((course_id) => {
        demo.mentorCourses.push({ mentor_id: mentorId, course_id });
      });
      saveDemoState(demo);
      applyDemoState(demo);
    }

    showToast(
      myMentorRecord
        ? 'Profil mentor berhasil diperbarui!'
        : 'Pendaftaran mentor terkirim! Menunggu verifikasi Admin.'
    );
  };

  /* ---------------- AKSI ADMIN ---------------- */

  const handleAdminUpdateMentorStatus = async (mentorId, nextStatus) => {
    try {
      if (IS_SUPABASE_CONFIGURED && supabase) {
        const { error } = await supabase
          .from('mentors')
          .update({ status: nextStatus })
          .eq('id', mentorId);
        if (error) throw error;
        await loadSupabaseData(currentUser);
      } else {
        const demo = loadDemoState();
        let targetUserId = null;
        demo.mentors = demo.mentors.map((m) => {
          if (m.id === mentorId) {
            targetUserId = m.user_id;
            return { ...m, status: nextStatus };
          }
          return m;
        });
        if (nextStatus === 'approved' && targetUserId) {
          demo.profiles = demo.profiles.map((p) =>
            p.id === targetUserId && p.role !== 'admin' ? { ...p, role: 'mentor' } : p
          );
        }
        saveDemoState(demo);
        applyDemoState(demo);
      }
      showToast(`Status mentor diubah menjadi ${nextStatus}.`);
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
    }
  };

  const handleAdminDeleteMentor = async (mentorId) => {
    try {
      if (IS_SUPABASE_CONFIGURED && supabase) {
        const { error } = await supabase.from('mentors').delete().eq('id', mentorId);
        if (error) throw error;
        await loadSupabaseData(currentUser);
      } else {
        const demo = loadDemoState();
        demo.mentors = demo.mentors.filter((m) => m.id !== mentorId);
        demo.mentorCourses = demo.mentorCourses.filter((rel) => rel.mentor_id !== mentorId);
        demo.bookings = demo.bookings.filter((b) => b.mentor_id !== mentorId);
        saveDemoState(demo);
        applyDemoState(demo);
      }
      showToast('Data mentor berhasil dihapus.', 'info');
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
    }
  };

  const handleAdminAddCategory = async ({ name, description }) => {
    try {
      const slug = toSlug(name);
      if (IS_SUPABASE_CONFIGURED && supabase) {
        const { error } = await supabase
          .from('categories')
          .insert({ name: name.trim(), slug, description: description.trim() || null });
        if (error) throw error;
        await loadSupabaseData(currentUser);
      } else {
        const demo = loadDemoState();
        if (demo.categories.some((c) => c.slug === slug)) {
          throw new Error('Kategori tersebut sudah ada.');
        }
        demo.categories.push({
          id: `cat-${Date.now()}`,
          name: name.trim(),
          slug,
          description: description.trim(),
        });
        saveDemoState(demo);
        applyDemoState(demo);
      }
      showToast('Kategori baru berhasil ditambahkan.');
      return true;
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
      return false;
    }
  };

  const handleAdminDeleteCategory = async (categoryId) => {
    try {
      if (IS_SUPABASE_CONFIGURED && supabase) {
        const { error } = await supabase.from('categories').delete().eq('id', categoryId);
        if (error) throw error;
        await loadSupabaseData(currentUser);
      } else {
        const demo = loadDemoState();
        demo.categories = demo.categories.filter((c) => c.id !== categoryId);
        demo.courses = demo.courses.filter((c) => c.category_id !== categoryId);
        saveDemoState(demo);
        applyDemoState(demo);
      }
      showToast('Kategori dihapus.', 'info');
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
    }
  };

  const handleAdminAddCourse = async ({ category_id, name, level }) => {
    try {
      if (IS_SUPABASE_CONFIGURED && supabase) {
        const { error } = await supabase
          .from('courses')
          .insert({ category_id, name: name.trim(), level });
        if (error) throw error;
        await loadSupabaseData(currentUser);
      } else {
        const demo = loadDemoState();
        const duplicate = demo.courses.some(
          (c) => c.category_id === category_id && c.name.toLowerCase() === name.trim().toLowerCase()
        );
        if (duplicate) throw new Error('Mata kuliah tersebut sudah ada di kategori ini.');
        demo.courses.push({
          id: `crs-${Date.now()}`,
          category_id,
          name: name.trim(),
          level,
        });
        saveDemoState(demo);
        applyDemoState(demo);
      }
      showToast('Mata kuliah baru berhasil ditambahkan.');
      return true;
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
      return false;
    }
  };

  const handleAdminDeleteCourse = async (courseId) => {
    try {
      if (IS_SUPABASE_CONFIGURED && supabase) {
        const { error } = await supabase.from('courses').delete().eq('id', courseId);
        if (error) throw error;
        await loadSupabaseData(currentUser);
      } else {
        const demo = loadDemoState();
        if (demo.bookings.some((b) => b.course_id === courseId)) {
          throw new Error(
            'Mata kuliah ini tidak bisa dihapus karena masih terhubung dengan riwayat booking.'
          );
        }
        demo.courses = demo.courses.filter((c) => c.id !== courseId);
        demo.mentorCourses = demo.mentorCourses.filter((rel) => rel.course_id !== courseId);
        saveDemoState(demo);
        applyDemoState(demo);
      }
      showToast('Mata kuliah dihapus.', 'info');
    } catch (err) {
      showToast(formatErrorMessage(err), 'error');
    }
  };

  /* ---------------- RENDER HALAMAN BERDASARKAN STATE ---------------- */

  const renderPage = () => {
    if (loadingInitial) {
      return (
        <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-violet-700">
          <Loader2 className="h-9 w-9 animate-spin" />
          <p className="text-sm font-semibold text-slate-600">Memuat data TutorSebaya...</p>
        </div>
      );
    }

    switch (activePage) {
      case 'directory':
        return (
          <DirectoryPage
            categories={categories}
            courses={courses}
            approvedMentors={approvedMentors}
            mentorCourseMap={mentorCourseMap}
            filters={filters}
            setFilters={setFilters}
            onResetFilters={() =>
              setFilters({
                keyword: '',
                categoryId: '',
                courseId: '',
                method: 'Semua',
                maxRate: 100000,
                sortBy: 'newest',
              })
            }
            onViewMentor={(m) => setDetailMentor(m)}
            onBookMentor={handleRequestBookMentor}
            onNavigate={handleNavigate}
          />
        );

      case 'become-mentor':
        return (
          <BecomeMentorPage
            currentUser={currentUser}
            myMentorRecord={myMentorRecord}
            myMentorCourseIds={myMentorCourseIds}
            categories={categories}
            courses={courses}
            onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
            onSaveMentorApplication={handleSaveMentorApplication}
            onNavigate={handleNavigate}
          />
        );

      case 'dashboard':
        if (!currentUser) {
          return (
            <EmptyState
              icon={LogIn}
              title="Masuk untuk membuka Dashboard"
              description="Silakan login atau buat akun baru untuk melihat riwayat pesanan sesi belajar, mengelola pesanan mentor, atau membuka Panel Admin."
              action={
                <button
                  type="button"
                  onClick={() => setAuthModal({ open: true, mode: 'login' })}
                  className="rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-800"
                >
                  Masuk Sekarang
                </button>
              }
            />
          );
        }
        return (
          <DashboardPage
            currentUser={currentUser}
            categories={categories}
            courses={courses}
            mentors={mentors}
            myMentorRecord={myMentorRecord}
            myMentorCourseIds={myMentorCourseIds}
            mentorCourseMap={mentorCourseMap}
            profilesMap={profilesMap}
            bookings={bookings}
            onRefresh={handleRefresh}
            refreshing={refreshing}
            onCancelBooking={handleCancelBooking}
            onSimulatePayBooking={handleSimulatePayBooking}
            onUpdateBookingByMentor={handleUpdateBookingByMentor}
            onSaveMentorApplication={handleSaveMentorApplication}
            onAdminUpdateMentorStatus={handleAdminUpdateMentorStatus}
            onAdminDeleteMentor={handleAdminDeleteMentor}
            onAdminAddCategory={handleAdminAddCategory}
            onAdminDeleteCategory={handleAdminDeleteCategory}
            onAdminAddCourse={handleAdminAddCourse}
            onAdminDeleteCourse={handleAdminDeleteCourse}
            onOpenConfirm={(cfg) => setConfirmConfig({ ...cfg, open: true })}
            onNavigate={handleNavigate}
          />
        );

      case 'home':
      default:
        return (
          <HomePage
            categories={categories}
            courses={courses}
            approvedMentors={approvedMentors}
            mentorCourseMap={mentorCourseMap}
            totalBookingsCount={bookings.length}
            onQuickSearch={(keyword, method) => {
              setFilters({
                keyword,
                categoryId: '',
                courseId: '',
                method,
                maxRate: 100000,
                sortBy: 'newest',
              });
              handleNavigate('directory');
            }}
            onSelectCategory={(categoryId) => {
              setFilters({
                keyword: '',
                categoryId,
                courseId: '',
                method: 'Semua',
                maxRate: 100000,
                sortBy: 'newest',
              });
              handleNavigate('directory');
            }}
            onSelectCourse={(categoryId, courseId) => {
              setFilters({
                keyword: '',
                categoryId,
                courseId,
                method: 'Semua',
                maxRate: 100000,
                sortBy: 'newest',
              });
              handleNavigate('directory');
            }}
            onNavigate={handleNavigate}
            onViewMentor={(m) => setDetailMentor(m)}
            onBookMentor={handleRequestBookMentor}
          />
        );
    }
  };

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-[#FAF9FF] text-slate-900 antialiased">
        <Navbar
          activePage={activePage}
          onNavigate={handleNavigate}
          currentUser={currentUser}
          onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
          onLogout={handleLogout}
          pendingMentorCount={pendingMentorCountForBadge}
          pendingBookingCount={pendingBookingCountForBadge}
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
          {renderPage()}
        </main>

        <Footer onNavigate={handleNavigate} />

        <AuthModal
          open={authModal.open}
          mode={authModal.mode}
          onChangeMode={(mode) => setAuthModal((prev) => ({ ...prev, mode }))}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onLogin={handleLogin}
          onRegister={handleRegister}
          onDemoQuickLogin={handleDemoQuickLogin}
        />

        <MentorDetailModal
          mentor={detailMentor}
          courses={detailMentor ? mentorCourseMap.get(detailMentor.id) || [] : []}
          categories={categories}
          onClose={() => setDetailMentor(null)}
          onBook={handleRequestBookMentor}
        />

        {bookingMentor && (
          <BookingModal
            mentor={bookingMentor}
            mentorCourses={mentorCourseMap.get(bookingMentor.id) || []}
            allCourses={courses}
            onClose={() => setBookingMentor(null)}
            onSubmitBooking={handleSubmitBooking}
          />
        )}

        <ConfirmDialog
          config={confirmConfig}
          onClose={() => setConfirmConfig({ open: false })}
        />

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </ErrorBoundary>
  );
}