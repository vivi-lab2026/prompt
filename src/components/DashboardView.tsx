import React from 'react';
import { 
  Sparkles, 
  PlusCircle, 
  History, 
  BookTemplate, 
  TableProperties, 
  Settings, 
  GraduationCap, 
  UserCheck, 
  PiggyBank, 
  Mail, 
  Package, 
  BookOpen, 
  Briefcase, 
  Building2, 
  ShoppingBag, 
  Layers, 
  HelpCircle,
  ArrowRight,
  Database,
  ShieldCheck,
  CheckCircle2,
  Clock,
  User,
  Users
} from 'lucide-react';
import { AppPrompt, AppUser } from '../types';
import { ActiveTab } from './Navbar';
import { getUsers } from '../utils/storage';
import { formatIndonesianDate, calculateRemainingDays } from '../utils/dateUtils';

interface DashboardViewProps {
  prompts: AppPrompt[];
  currentUser: AppUser | null;
  onNavigate: (tab: ActiveTab) => void;
  onSelectCategory: (category: string) => void;
  onOpenPrompt: (prompt: AppPrompt) => void;
  onOpenMigration?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  prompts,
  currentUser,
  onNavigate,
  onSelectCategory,
  onOpenPrompt,
  onOpenMigration
}) => {
  const isAdmin = currentUser?.role === 'ADMIN';
  const totalPromptsCreated = prompts.length;
  const myPromptsCount = currentUser ? prompts.filter(p => p.authorId === currentUser.id).length : 0;
  const uniqueCategories = new Set(prompts.map(p => p.category)).size;
  const totalUsersCount = getUsers().length;
  const lastPrompt = prompts.length > 0 ? prompts[0] : null;

  const categories = [
    { title: 'Administrasi Sekolah', icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100', desc: 'Data induk, kelas, guru, dan jadwal' },
    { title: 'Absensi', icon: UserCheck, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-100', desc: 'Presensi QR code, rekap, & bukti izin' },
    { title: 'Tabungan dan Keuangan', icon: PiggyBank, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100', desc: 'Setoran, penarikan, saldo & kwitansi' },
    { title: 'Surat Menyurat', icon: Mail, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100', desc: 'Agenda surat masuk/keluar & disposisi' },
    { title: 'Inventaris', icon: Package, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100', desc: 'Sarpras aset, mutasi, barcode barang' },
    { title: 'Perpustakaan', icon: BookOpen, color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100', desc: 'Katalog buku, sirkulasi & denda' },
    { title: 'Koperasi', icon: Briefcase, color: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-100', desc: 'Simpanan, pinjaman, angsuran & SHU' },
    { title: 'Desa/RT/RW', icon: Building2, color: 'text-cyan-600', bg: 'bg-cyan-50', border: 'border-cyan-100', desc: 'Data warga KK, iuran kas, pengantar' },
    { title: 'Pendidikan', icon: GraduationCap, color: 'text-violet-600', bg: 'bg-violet-50', border: 'border-violet-100', desc: 'PPDB, e-rapor, penilaian kurikulum' },
    { title: 'Penjualan dan Kasir', icon: ShoppingBag, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-100', desc: 'POS toko kasir, struk nota & stok' },
    { title: 'Sistem Informasi', icon: Layers, color: 'text-blue-700', bg: 'bg-sky-50', border: 'border-sky-100', desc: 'Aplikasi operasional dinamis kantor' },
    { title: 'Kategori Lainnya', icon: HelpCircle, color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200', desc: 'Sesuaikan dengan ide kreatif Anda' },
  ];

  const isCustomer = currentUser?.role === 'CUSTOMER';
  const customerData = currentUser?.customerData;
  const remainingDays = customerData ? calculateRemainingDays(customerData.endDate) : 0;

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Customer Subscription Active Banner */}
      {isCustomer && customerData && (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border border-emerald-500/40 p-4 sm:p-5 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-extrabold text-sm sm:text-base text-white">
                  Masa Berlangganan Aktif: Paket {customerData.package}
                </h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  remainingDays <= 7
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                    : 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/40'
                }`}>
                  {remainingDays <= 7 ? `⚠️ Akan Berakhir: Sisa ${remainingDays} Hari` : `✓ Sisa ${remainingDays} Hari Akses`}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Berlaku dari <strong className="text-white">{formatIndonesianDate(customerData.startDate)}</strong> sampai dengan <strong className="text-emerald-300">{formatIndonesianDate(customerData.endDate)}</strong> (Pukul 23:59:59 WIB).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] text-slate-400">WhatsApp Terdaftar</div>
              <div className="text-xs font-mono font-bold text-slate-200">{customerData.phoneNumber}</div>
            </div>
          </div>
        </div>
      )}

      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white p-6 sm:p-8 shadow-md">
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-blue-100 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Selamat Datang, {currentUser?.name || 'Pengguna'}!</span>
            </span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
              isAdmin 
                ? 'bg-amber-400 text-slate-950' 
                : isCustomer
                ? 'bg-emerald-400 text-slate-950'
                : 'bg-blue-300 text-slate-950'
            }`}>
              {isAdmin 
                ? '👑 Administrator (Full Akses)' 
                : isCustomer
                ? `⭐ Customer (${customerData?.package || 'Berlangganan'})`
                : '👤 User Umum (Akses Standar)'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2 text-white">
            Portal Kolaborasi Generator Prompt Google Apps Script
          </h1>
          <p className="text-sm sm:text-base text-blue-100 leading-relaxed mb-6 max-w-2xl">
            Buat prompt spesifikasi aplikasi GAS profesional, rancang Google Spreadsheet otomatis, dan pelajari kumpulan prompt yang telah dibuat oleh seluruh pengguna terdaftar pada sistem.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('create')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-white text-blue-700 hover:bg-blue-50 shadow-sm transition-all hover:scale-[1.02] active:scale-95"
            >
              <PlusCircle className="w-4 h-4 text-blue-600" />
              <span>Buat Prompt Baru Sekarang</span>
            </button>
            <button
              onClick={() => onNavigate('templates')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-colors border border-white/20"
            >
              <BookTemplate className="w-4 h-4 text-blue-200" />
              <span>Pilih Dari 16 Template</span>
            </button>
            <button
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-colors border border-white/20"
            >
              <History className="w-4 h-4 text-purple-200" />
              <span>Prompt Semua User ({totalPromptsCreated})</span>
            </button>
            {onOpenMigration && (
              <button
                onClick={onOpenMigration}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-200 border border-emerald-400/50 backdrop-blur-sm transition-all hover:scale-[1.02] active:scale-95 cursor-pointer shadow-sm"
              >
                <Database className="w-4 h-4 text-emerald-300" />
                <span>Clone PHP 8.4 &amp; MySQL 8.0 (PIN: 654321)</span>
              </button>
            )}
          </div>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-1/4 -top-12 w-48 h-48 bg-purple-400/10 rounded-full blur-xl pointer-events-none" />
      </div>

      {/* Metrics & Quick Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Total Prompt Semua User</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{totalPromptsCreated}</div>
          <div className="text-[11px] text-slate-600 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            <span>Koleksi komunitas terdaftar</span>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Prompt Milik Saya</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <User className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{myPromptsCount}</div>
          <div className="text-[11px] text-slate-600 mt-1">Dibuat oleh akun Anda</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Kategori Digunakan</span>
            <div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{uniqueCategories || 2}</div>
          <div className="text-[11px] text-slate-600 mt-1">Skenario instansi & usaha</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Pengguna Terdaftar</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">{totalUsersCount} User</div>
          <div className="text-[11px] text-slate-600 mt-1">Admin & User Umum Aktif</div>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 mb-3 tracking-wide flex items-center justify-between">
          <span>Akses Cepat Fitur Aplikasi</span>
          <span className="text-[11px] font-normal text-slate-500">
            {isAdmin ? 'Mode Administrator Aktif' : 'Mode Akses User Umum'}
          </span>
        </h2>
        <div className={`grid gap-3 ${isAdmin ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-3'}`}>
          <button
            onClick={() => onNavigate('create')}
            className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 group-hover:scale-105 transition-transform">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-900 group-hover:text-blue-700">Buat Prompt Baru</div>
              <div className="text-[10px] text-slate-600">Mulai dari ide teks</div>
            </div>
          </button>

          <button
            onClick={() => onNavigate('templates')}
            className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700 group-hover:scale-105 transition-transform">
              <BookTemplate className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-900 group-hover:text-purple-700">Template Prompt</div>
              <div className="text-[10px] text-slate-600">16 template pilihan</div>
            </div>
          </button>

          <button
            onClick={() => onNavigate('history')}
            className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 group-hover:scale-105 transition-transform">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-900 group-hover:text-indigo-700">Prompt Semua User</div>
              <div className="text-[10px] text-slate-600">Lihat & salin hasil</div>
            </div>
          </button>

          {isAdmin && (
            <>
              <button
                onClick={() => onNavigate('spreadsheet')}
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-all text-left group"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 group-hover:scale-105 transition-transform">
                  <TableProperties className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 group-hover:text-emerald-700">Gen Spreadsheet</div>
                  <div className="text-[10px] text-slate-600">Admin database</div>
                </div>
              </button>

              <button
                onClick={() => onNavigate('settings')}
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-amber-300 hover:bg-amber-50/50 transition-all text-left group"
              >
                <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 group-hover:scale-105 transition-transform">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 group-hover:text-amber-700">Pengaturan Admin</div>
                  <div className="text-[10px] text-slate-600">Logo, bg, user</div>
                </div>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Last Prompt Highlight Section */}
      {lastPrompt && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Prompt Terakhir Dibuat (Komunitas)</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {lastPrompt.category}
              </span>
              {lastPrompt.authorName && (
                <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                  👤 {lastPrompt.authorName}
                </span>
              )}
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm mb-1">{lastPrompt.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-2 max-w-2xl">{lastPrompt.description}</p>
                <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500">
                  <span>Versi {lastPrompt.version}</span>
                  <span>·</span>
                  <span>{lastPrompt.databaseSchema.length} Sheet Google Spreadsheet</span>
                  <span>·</span>
                  <span>{new Date(lastPrompt.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
              <button
                onClick={() => onOpenPrompt(lastPrompt)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors shrink-0"
              >
                <span>Buka Detail Prompt</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Shortcuts Grid */}
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Pilih Kategori Inspirasi Aplikasi</h2>
          <p className="text-xs text-slate-600">Klik salah satu kategori di bawah untuk langsung membuka formulir pembuatan dengan template bidang terkait</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.title}
                onClick={() => onSelectCategory(cat.title)}
                className="cursor-pointer bg-white p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-sm transition-all duration-150 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className={`w-8 h-8 rounded-lg ${cat.bg} ${cat.border} border flex items-center justify-center ${cat.color} group-hover:scale-105 transition-transform`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-tight mb-1">
                    {cat.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-tight">
                    {cat.desc}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-semibold text-blue-600 opacity-90 group-hover:opacity-100">
                  <span>Pilih Kategori</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
