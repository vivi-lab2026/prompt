import React, { useState } from 'react';
import { 
  Copy, 
  Download, 
  BookmarkCheck, 
  Edit3, 
  RefreshCw, 
  Trash2, 
  GitBranch, 
  Check, 
  FileText, 
  Database, 
  Code2, 
  Layout, 
  Server, 
  ShieldCheck, 
  Printer, 
  KeyRound, 
  ListTree, 
  FileCode, 
  Layers,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Terminal,
  Table,
  Columns,
  Palette,
  Monitor,
  Eye,
  Sparkles,
  Phone,
  Mail,
  Award
} from 'lucide-react';
import { AppPrompt, SheetSchema } from '../types';
import { resolveHarmoniousColors } from '../utils/promptSynthesizer';

interface PromptResultViewProps {
  prompt: AppPrompt;
  onCopyText: (text: string, label: string) => void;
  onDownloadFile: (filename: string, content: string, format: 'txt' | 'md') => void;
  onSaveToHistory: (prompt: AppPrompt) => void;
  onOpenEditModal: () => void;
  onOpenRevisionModal: () => void;
  onRegenerate: () => void;
  onDelete: () => void;
}

export const PromptResultView: React.FC<PromptResultViewProps> = ({
  prompt,
  onCopyText,
  onDownloadFile,
  onSaveToHistory,
  onOpenEditModal,
  onOpenRevisionModal,
  onRegenerate,
  onDelete
}) => {
  const [activeTab, setActiveTab] = useState<number>(1);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [selectedSheetIndex, setSelectedSheetIndex] = useState<number>(0);

  const palette = resolveHarmoniousColors(prompt.description, prompt.colorTheme);

  const extractHex = (colorStr: string, fallback: string): string => {
    const match = (colorStr || '').match(/#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}/);
    return match ? match[0] : fallback;
  };

  const sidebarBg = extractHex(palette.sidebarColor, '#0f172a');
  const mainPageBg = extractHex(palette.mainPageColor, '#f8fafc');
  const cardBg = extractHex(palette.cardColor, '#ffffff');
  const accentBg = extractHex(palette.accentColor, '#2563eb');

  const handleCopy = (text: string, label: string, key: string) => {
    onCopyText(text, label);
    setCopiedSection(key);
    setTimeout(() => setCopiedSection(null), 2500);
  };

  const getDatabaseStructureText = (): string => {
    return prompt.databaseSchema.map(s => {
      return `SHEET: ${s.name}\nFungsi: ${s.description}\nPrimary Key: ${s.primaryKey}\nRelasi: ${s.relations}\nKolom: ${s.headers.map(h => h.name).join(', ')}\n`;
    }).join('\n----------------------------------------\n');
  };

  const getAllHeadersText = (): string => {
    return prompt.databaseSchema.map(s => {
      return `[${s.name}]\n` + s.headers.map(h => `  - ${h.name} (${h.type}, ${h.required ? 'WAJIB' : 'OPSIONAL'}) : ${h.description}`).join('\n');
    }).join('\n\n');
  };

  const tabs = [
    { id: 1, label: '1. Ringkasan', icon: FileText },
    { id: 2, label: '2. Analisis', icon: Layers },
    { id: 3, label: '3. Struktur Menu', icon: ListTree },
    { id: 4, label: '4. Database Sheets', icon: Database },
    { id: 5, label: '5. Header Kolom', icon: Columns },
    { id: 6, label: '6. Setup Otomatis GAS', icon: Code2 },
    { id: 7, label: '7. Spesifikasi Frontend', icon: Layout },
    { id: 8, label: '8. Spesifikasi Backend', icon: Server },
    { id: 9, label: '9. Login & Hak Akses', icon: KeyRound },
    { id: 10, label: '10. Laporan & Cetak', icon: Printer },
    { id: 11, label: '11. Keamanan', icon: ShieldCheck },
    { id: 12, label: '12. Prompt Final Lengkap', icon: FileCode },
  ];

  const currentSheet = prompt.databaseSchema[selectedSheetIndex] || prompt.databaseSchema[0];

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Top Banner & Title */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {prompt.category}
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-slate-500 font-medium">
                Versi {prompt.version}
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {prompt.databaseSchema.length} Sheet Terstruktur
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-slate-500">
                {prompt.generatedPrompt.length.toLocaleString('id-ID')} Karakter
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
              {prompt.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2 max-w-3xl">
              {prompt.description}
            </p>
          </div>

          {/* Quick Primary Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleCopy(prompt.generatedPrompt, 'Prompt Lengkap Berhasil Disalin', 'master_prompt')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
            >
              {copiedSection === 'master_prompt' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Prompt Lengkap</span>
                </>
              )}
            </button>

            <button
              onClick={onOpenRevisionModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition-colors"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Buat Versi Revisi</span>
            </button>
          </div>
        </div>

        {/* Action Button Bar */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs">
          <button
            onClick={() => handleCopy(getDatabaseStructureText(), 'Struktur Database Berhasil Disalin', 'db_struct')}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 font-medium transition-colors"
          >
            <Database className="w-3 h-3 text-emerald-600" />
            <span>Salin Struktur Database</span>
          </button>

          <button
            onClick={() => handleCopy(getAllHeadersText(), 'Header Semua Sheet Berhasil Disalin', 'headers')}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 font-medium transition-colors"
          >
            <Columns className="w-3 h-3 text-indigo-600" />
            <span>Salin Header Semua Sheet</span>
          </button>

          <button
            onClick={() => onDownloadFile(`${prompt.title || 'GAS_PROMPT'}.txt`, prompt.generatedPrompt, 'txt')}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 font-medium transition-colors"
          >
            <Download className="w-3 h-3 text-slate-500" />
            <span>Unduh TXT</span>
          </button>

          <button
            onClick={() => onDownloadFile(`${prompt.title || 'GAS_PROMPT'}.md`, prompt.generatedPrompt, 'md')}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 font-medium transition-colors"
          >
            <Download className="w-3 h-3 text-blue-600" />
            <span>Unduh Markdown</span>
          </button>

          <button
            onClick={() => onSaveToHistory(prompt)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 font-medium transition-colors"
          >
            <BookmarkCheck className="w-3 h-3 text-teal-600" />
            <span>Simpan ke Riwayat</span>
          </button>

          <button
            onClick={onOpenEditModal}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 font-medium transition-colors"
          >
            <Edit3 className="w-3 h-3 text-amber-600" />
            <span>Edit Prompt</span>
          </button>

          <button
            onClick={onRegenerate}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 font-medium transition-colors"
          >
            <RefreshCw className="w-3 h-3 text-blue-500" />
            <span>Buat Ulang</span>
          </button>

          <button
            onClick={onDelete}
            className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 flex items-center gap-1.5 font-medium transition-colors ml-auto"
          >
            <Trash2 className="w-3 h-3" />
            <span>Hapus</span>
          </button>
        </div>
      </div>

      {/* 12 Tabs Navigation Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-1.5 shadow-xs overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Contents */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs min-h-[420px]">
        {/* TAB 1: RINGKASAN APLIKASI */}
        {activeTab === 1 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Ringkasan Identitas & Sasaran Aplikasi</h2>
              <p className="text-xs text-slate-600">Gambaran umum sistem yang akan dibangun dengan Google Apps Script</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Nama Aplikasi</span>
                <div className="text-base font-bold text-slate-900">{prompt.title}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Kategori & Bidang</span>
                <div className="text-base font-bold text-slate-900">{prompt.category}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Arsitektur Backend</span>
                <div className="text-sm font-semibold text-slate-900">{prompt.backend}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Tingkat Detail</span>
                <div className="text-sm font-semibold text-slate-900">{prompt.detailLevel}</div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Deskripsi Kebutuhan Pengguna</h3>
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 text-slate-800 text-xs sm:text-sm leading-relaxed">
                {prompt.description}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Daftar Fitur Terakomodasi</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {prompt.selectedFeatures.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ANALISIS KEBUTUHAN */}
        {activeTab === 2 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Analisis Kebutuhan Sistem & Logika Bisnis</h2>
              <p className="text-xs text-slate-600">Pemetaan alur data, validasi, dan kriteria keberhasilan aplikasi</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200">
                <h3 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-2">Alur Pengguna (User Flow)</h3>
                <ol className="list-decimal list-inside text-xs text-indigo-950 space-y-1.5 leading-relaxed">
                  <li>Pengguna mengakses URL Web App Google Apps Script.</li>
                  <li>Login akun dengan verifikasi hak akses pada sheet USERS.</li>
                  <li>Memuat Dashboard KPI dan menu sesuai tingkatan role.</li>
                  <li>Melakukan transaksi input data, filter, atau cetak laporan.</li>
                  <li>Sistem mencatat rekam jejak pada tabel AUDIT_LOG.</li>
                </ol>
              </div>

              <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-200">
                <h3 className="text-xs font-bold text-purple-900 uppercase tracking-wider mb-2">Aturan Validasi Bisnis</h3>
                <ul className="list-disc list-inside text-xs text-purple-950 space-y-1.5 leading-relaxed">
                  <li>Seluruh entitas memiliki Primary ID unik tidak berulang.</li>
                  <li>Validasi kolom wajib (*required) di frontend dan server.</li>
                  <li>Nominal angka transaksi tidak boleh bernilai negatif.</li>
                  <li>Tanggal dicatat menggunakan zona waktu Asia/Jakarta (WIB).</li>
                  <li>Pencegahan input duplikat untuk mencegah inkonsistensi.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200">
                <h3 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">Kriteria Keberhasilan</h3>
                <ul className="list-disc list-inside text-xs text-emerald-950 space-y-1.5 leading-relaxed">
                  <li>Aplikasi dapat diakses tanpa galat otorisasi Google.</li>
                  <li>Pencarian data berkecepatan tinggi dengan filter kategori.</li>
                  <li>Setup database otomatis tanpa menimpa data pengguna.</li>
                  <li>Desain ramah layar HP (responsive touch-friendly).</li>
                  <li>Cetak laporan siap pakai tanpa pergeseran format.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STRUKTUR MENU */}
        {activeTab === 3 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Rancangan Struktur Menu Arsitektur Ganda (Dual-Portal)</h2>
              <p className="text-xs text-slate-600">Terdiri atas Portal Publik Pengunjung dan Panel Kontrol Admin Terpadu (15 Modul Operasional)</p>
            </div>

            {/* Portal Publik Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-bold rounded">PORTAL 1</span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Portal Publik Pengunjung (Front-Facing Web)</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/40">
                  <div className="text-[11px] font-bold text-blue-700 mb-0.5">Top Bar & Header</div>
                  <div className="text-xs font-bold text-slate-900">Kontak, Akreditasi, NPSN & Medsos</div>
                  <p className="text-[11px] text-slate-600 mt-1">Telepon, email dinas, badge akreditasi unggul, NPSN, Instagram, YouTube, WA Center.</p>
                </div>
                <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/40">
                  <div className="text-[11px] font-bold text-blue-700 mb-0.5">Navigasi Utama</div>
                  <div className="text-xs font-bold text-slate-900">Dropdown Menu & CTA PPDB</div>
                  <p className="text-[11px] text-slate-600 mt-1">Beranda, Profil (dropdown), Akademik, Galeri, Pengumuman, Informasi, tombol PPDB & Search.</p>
                </div>
                <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/40">
                  <div className="text-[11px] font-bold text-blue-700 mb-0.5">Emergency Dialog</div>
                  <div className="text-xs font-bold text-slate-900">Pop-up Pengumuman Otomatis</div>
                  <p className="text-[11px] text-slate-600 mt-1">Modal pop-up pemberitahuan penting (misal info ujian/edaran resmi) saat pertama membuka web.</p>
                </div>
                <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/40">
                  <div className="text-[11px] font-bold text-blue-700 mb-0.5">Portal Gateway</div>
                  <div className="text-xs font-bold text-slate-900">Tombol Akses "Admin Panel"</div>
                  <p className="text-[11px] text-slate-600 mt-1">Tombol login khusus staf/guru yang mengarahkan ke autentikasi backend control panel.</p>
                </div>
              </div>
            </div>

            {/* Panel Kontrol Admin Section */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-purple-100 text-purple-800 text-xs font-bold rounded">PORTAL 2</span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Panel Kontrol Admin (Backend Control Panel - 15 Menu Terpadu)</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {[
                  { no: '01', title: 'Ringkasan & Statistik', badge: 'Active', desc: 'Welcome banner pimpinan, 4 KPI cards data Sheets, log audit real-time' },
                  { no: '02', title: 'Manajemen Artikel', badge: 'Badge [1]', desc: 'CRUD posting berita, warta kegiatan, cover Drive, moderasi persetujuan' },
                  { no: '03', title: 'Agenda Kegiatan', badge: 'Event', desc: 'Kalender agenda akademik, rapat dinas, jadwal ujian, waktu & lokasi' },
                  { no: '04', title: 'Dewan Guru & Tendik', badge: 'Direktori', desc: 'Data induk guru, NIP, gelar, jabatan, mapel yang diampu, foto profil' },
                  { no: '05', title: 'Pendaftaran PPDB', badge: 'Badge [3]', desc: 'Verifikasi berkas calon siswa baru, jalur prestasi, status penerimaan' },
                  { no: '06', title: 'Galeri & Album Foto', badge: 'Badge [3]', desc: 'Dokumentasi kegiatan sekolah terhubung folder Google Drive' },
                  { no: '07', title: 'Video Kegiatan', badge: 'Badge [3]', desc: 'Koleksi liputan video YouTube resmi kegiatan kesiswaan' },
                  { no: '08', title: 'Prestasi Juara', badge: 'Badge [6]', desc: 'Rekap piagam dan piala juara lomba tingkat kota s.d. internasional' },
                  { no: '09', title: 'Pengumuman Resmi', badge: 'Badge [2]', desc: 'Edaran dinas dan saklar pemicu pop-up darurat portal publik' },
                  { no: '10', title: 'Pusat Download', badge: 'Badge [5]', desc: 'Bank file kalender, formulir, tata tertib & hitungan unduhan' },
                  { no: '11', title: 'Pesan Masuk', badge: 'Badge [1]', desc: 'Kotak masuk pertanyaan warga/wali murid dari formulir kontak' },
                  { no: '12', title: 'Media Library', badge: 'Drive API', desc: 'Penyimpanan berkas foto & dokumen terpusat di Google Drive' },
                  { no: '13', title: 'Manajemen Pengguna', badge: 'RBAC', desc: 'Pengaturan akun Super Admin, Guru, Operator, hash kata sandi' },
                  { no: '14', title: 'Pengaturan Website', badge: 'Config', desc: 'Identitas lembaga, logo, motto, link medsos, sambutan kepala sekolah' },
                  { no: '15', title: 'Audit Log Aktivitas', badge: 'Security', desc: 'Perekam jejak login, tambah, ubah, dan hapus data (Insert-Only)' }
                ].map((m) => (
                  <div key={m.no} className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-purple-300 transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                        <span className="font-mono font-bold text-purple-700">{m.no}</span>
                        <span className="px-1.5 py-0.2 rounded bg-purple-100 text-purple-800 font-semibold">{m.badge}</span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 leading-tight">{m.title}</div>
                      <p className="text-[10px] text-slate-600 mt-1 leading-snug">{m.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DATABASE GOOGLE SHEETS */}
        {activeTab === 4 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Rancangan Database Google Sheets</h2>
                <p className="text-xs text-slate-600">Tabel skema seluruh lembar kerja beserta relasi dan Primary Key</p>
              </div>
              <button
                onClick={() => setActiveTab(5)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
              >
                <span>Lihat Header Lengkap Setiap Sheet</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                    <th className="py-2.5 px-3 font-bold w-10 text-center">No</th>
                    <th className="py-2.5 px-3 font-bold">Nama Sheet</th>
                    <th className="py-2.5 px-3 font-bold">Fungsi & Peran</th>
                    <th className="py-2.5 px-3 font-bold">Primary Key</th>
                    <th className="py-2.5 px-3 font-bold">Relasi Sheet</th>
                    <th className="py-2.5 px-3 font-bold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {prompt.databaseSchema.map((sheet, index) => (
                    <tr key={sheet.name} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 text-center font-mono text-slate-500">{index + 1}</td>
                      <td className="py-3 px-3">
                        <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {sheet.name}
                        </span>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {sheet.headers.length} Kolom Header
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-700 max-w-xs">{sheet.description}</td>
                      <td className="py-3 px-3 font-mono font-semibold text-purple-700">{sheet.primaryKey}</td>
                      <td className="py-3 px-3 text-slate-600 max-w-xs">{sheet.relations}</td>
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => {
                            setSelectedSheetIndex(index);
                            setActiveTab(5);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                        >
                          Detail Kolom
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: HEADER SETIAP SHEET */}
        {activeTab === 5 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Header & Tipe Data Setiap Kolom</h2>
                <p className="text-xs text-slate-600">Spesifikasi rinci tiap kolom, aturan validasi, dan contoh nilai</p>
              </div>

              {/* Sheet selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Pilih Sheet:</span>
                <select
                  value={selectedSheetIndex}
                  onChange={(e) => setSelectedSheetIndex(Number(e.target.value))}
                  className="px-2.5 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg focus:outline-hidden"
                >
                  {prompt.databaseSchema.map((s, idx) => (
                    <option key={s.name} value={idx}>{s.name} ({s.headers.length} Kolom)</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Current Sheet Header Details */}
            {currentSheet && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-blue-700">{currentSheet.name}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs text-slate-600">{currentSheet.description}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      Kunci Utama (Primary Key): <strong className="text-slate-700 font-mono">{currentSheet.primaryKey}</strong> | Catatan: {currentSheet.notes}
                    </div>
                  </div>
                  <button
                    onClick={() => handleCopy(currentSheet.headers.map(h => h.name).join('\t'), `Header ${currentSheet.name} Tersalin`, `sheet_${currentSheet.name}`)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg shrink-0"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Salin Baris Header</span>
                  </button>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                        <th className="py-2.5 px-3">Nama Kolom Header</th>
                        <th className="py-2.5 px-3">Tipe Data</th>
                        <th className="py-2.5 px-3 text-center">Wajib</th>
                        <th className="py-2.5 px-3">Kunci</th>
                        <th className="py-2.5 px-3">Contoh Nilai</th>
                        <th className="py-2.5 px-3">Keterangan & Validasi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {currentSheet.headers.map((h) => (
                        <tr key={h.name} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{h.name}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700">
                              {h.type}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {h.required ? (
                              <span className="text-emerald-700 font-bold">Ya</span>
                            ) : (
                              <span className="text-slate-400">Tidak</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px]">
                            {h.isPrimaryKey && <span className="text-purple-700 font-bold">PK</span>}
                            {h.isForeignKey && <span className="text-blue-700 font-medium">FK ({h.foreignSheet})</span>}
                            {!h.isPrimaryKey && !h.isForeignKey && <span className="text-slate-300">-</span>}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 font-mono text-[11px]">{h.sampleValue}</td>
                          <td className="py-2.5 px-3 text-slate-700">{h.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: FUNGSI SETUP OTOMATIS */}
        {activeTab === 6 && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Kode Google Apps Script Setup Otomatis</h2>
                <p className="text-xs text-slate-600">
                  Fungsi mandiri untuk membuat sheet, memasang header, dan konfigurasi tanpa menghapus data yang ada
                </p>
              </div>
              <button
                onClick={() => handleCopy(prompt.gasSetupCode, 'Kode Apps Script Setup Tersalin', 'gas_setup_code')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Kode Setup GAS</span>
              </button>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-900 text-slate-100 font-mono text-xs">
              <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700 text-slate-400 text-[11px]">
                <div className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-blue-400" />
                  <span>Kode.gs — setupDatabase()</span>
                </div>
                <span>Google Apps Script</span>
              </div>
              <pre className="p-4 overflow-x-auto max-h-[480px] leading-relaxed">
                <code>{prompt.gasSetupCode}</code>
              </pre>
            </div>
          </div>
        )}

        {/* TAB 7: SPESIFIKASI FRONTEND */}
        {activeTab === 7 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Spesifikasi Antarmuka & Frontend</h2>
              <p className="text-xs text-slate-600">Pedoman desain Bootstrap 5 CDN, estetika warna, dan responsivitas</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Tema & Skema Warna Berkontras Serasi</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    Dual-Tone UI
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  Sidebar, halaman utama (canvas), dan kartu konten memiliki perbedaan kontras yang tegas namun serasi:
                </p>
                <div className="space-y-1.5 pt-1 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" style={{ backgroundColor: sidebarBg }}></span>
                    <span className="text-slate-500 font-medium">Sidebar:</span>
                    <span className="font-mono font-bold text-slate-800">{palette.sidebarColor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" style={{ backgroundColor: mainPageBg }}></span>
                    <span className="text-slate-500 font-medium">Halaman Utama:</span>
                    <span className="font-mono font-bold text-slate-800">{palette.mainPageColor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" style={{ backgroundColor: cardBg }}></span>
                    <span className="text-slate-500 font-medium">Card Konten:</span>
                    <span className="font-mono font-bold text-slate-800">{palette.cardColor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" style={{ backgroundColor: accentBg }}></span>
                    <span className="text-slate-500 font-medium">Warna Aksen:</span>
                    <span className="font-mono font-bold text-slate-800">{palette.accentColor}</span>
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-200">
                  {palette.notes}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Prinsip Komponen Interaktif</h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1 leading-relaxed">
                  <li>Tabel responsif dengan live search dan tombol pagination.</li>
                  <li>Modal dialog untuk edit dan konfirmasi hapus data.</li>
                  <li>Toast notifikasi mengambang (bukan alert bawaan browser).</li>
                  <li>Indikator loading spinner saat pemrosesan server.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: SPESIFIKASI BACKEND */}
        {activeTab === 8 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Spesifikasi Backend Google Apps Script</h2>
              <p className="text-xs text-slate-600">Fungsi routing doGet, API server-side, dan penanganan error</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Fungsi Inti Server-Side</h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1 leading-relaxed font-mono">
                  <li>doGet(e): Rendering Web App & template index.html</li>
                  <li>loginUser(username, password): Autentikasi sesi</li>
                  <li>getTableRecords(sheetName, filter): Kueri data</li>
                  <li>createRecord(sheetName, data): Tambah data baru</li>
                  <li>updateRecord(sheetName, id, data): Edit rekaman</li>
                  <li>deleteRecord(sheetName, id): Hapus dengan validasi</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Penanganan Keamanan Server</h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1 leading-relaxed">
                  <li>LockService.getScriptLock() untuk mencegah tabrakan data mutasi kas / nomor surat.</li>
                  <li>Format response terstandar: {`{ success: true, data: [...] }`}.</li>
                  <li>Audit trail otomatis saat fungsi penulisan dipanggil.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 9: LOGIN & HAK AKSES */}
        {activeTab === 9 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Login & Hak Akses Berdasarkan Role (RBAC)</h2>
              <p className="text-xs text-slate-600">Tingkatan wewenang pengguna pada sistem</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40">
                <div className="font-bold text-blue-900 text-sm mb-1">Role: Admin</div>
                <p className="text-blue-950 leading-relaxed">
                  Akses penuh ke seluruh menu: manajemen user, konfigurasi lembaga, audit log, setup database, hapus data masal.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40">
                <div className="font-bold text-indigo-900 text-sm mb-1">Role: Operator / Petugas</div>
                <p className="text-indigo-950 leading-relaxed">
                  Akses operasional: entri data transaksi, cetak kwitansi, upload bukti berkas, ubah rekaman harian milik sendiri.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40">
                <div className="font-bold text-emerald-900 text-sm mb-1">Role: Pimpinan / Pengguna</div>
                <p className="text-emerald-950 leading-relaxed">
                  Akses baca & evaluasi: memantau dashboard, melihat ringkasan statistik, filter grafik, dan ekspor laporan.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 10: LAPORAN & CETAK */}
        {activeTab === 10 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Sistem Laporan, Ekspor, & Format Cetak</h2>
              <p className="text-xs text-slate-600">Ketentuan format cetak rapi ramah printer dan ekspor Excel</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Fitur Cetak Dokumen (Print CSS)</h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1 leading-relaxed">
                  <li>Kop surat resmi instansi otomatis muncul pada bagian atas.</li>
                  <li>Menyembunyikan sidebar, navbar, dan tombol aksi saat jendela cetak dibuka (@media print).</li>
                  <li>Tanda tangan pejabat/bendahara otomatis di pojok kanan bawah.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Fitur Ekspor Excel / CSV</h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1 leading-relaxed">
                  <li>Ekspor tabel langsung dari browser ke file format .xlsx atau .csv.</li>
                  <li>Nama file otomatis menyertakan tanggal unduh (contoh: Laporan_2026-03-21.xlsx).</li>
                  <li>Format angka rupiah tetap bersih tanpa karakter tak terbaca di Excel.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 11: KEAMANAN & VALIDASI */}
        {activeTab === 11 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Keamanan, Validasi Data, & Audit Log</h2>
              <p className="text-xs text-slate-600">Perlindungan data dan kepatuhan standar integritas sistem</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Pencegahan Kerentanan</h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1 leading-relaxed">
                  <li>Sanitasi input formula spreadsheet (=, +, -).</li>
                  <li>Enkripsi kata sandi menggunakan hash sebelum disimpan.</li>
                  <li>Tidak membocorkan token API rahasia ke kode klien.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Audit Trail Lembar AUDIT_LOG</h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1 leading-relaxed">
                  <li>Mencatat timestamp, user_id, tindakan (TAMBAH/EDIT/HAPUS), dan tabel terdampak.</li>
                  <li>Lembar AUDIT_LOG berstatus proteksi insert-only (hanya boleh ditambah).</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 12: PROMPT FINAL LENGKAP */}
        {activeTab === 12 && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Prompt Final Lengkap (Siap Disalin)</h2>
                <p className="text-xs text-slate-600">
                  Diawali langsung dengan Peran AI & instruksi teknis siap dieksekusi di Google AI Studio
                </p>
              </div>
              <button
                onClick={() => handleCopy(prompt.generatedPrompt, 'Prompt Lengkap Berhasil Disalin', 'final_prompt')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors shrink-0"
              >
                {copiedSection === 'final_prompt' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Seluruh Prompt</span>
                  </>
                )}
              </button>
            </div>

            {/* KOMPONEN GAMBAR TERLAMPIR & MOCKUP ARSITEKTUR VISUAL (Tampil di atas card prompt, TIDAK ikut tersalin) */}
            <div className="bg-slate-900/5 rounded-2xl border border-slate-300/80 p-4 sm:p-5 space-y-3.5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                    <Monitor className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                      Mockup Visual Arsitektur & Skema Warna Referensi (Gambar Terlampir)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Visualisasi arsitektur dual-portal & kontras serasi: Sidebar ≠ Halaman Utama ≠ Card Konten
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-start sm:self-auto">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Hanya Tampil di UI
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500">
                    (Tidak Ikut Tersalin)
                  </span>
                </div>
              </div>

              {/* Browser Window Frame Preview */}
              <div className="rounded-xl border border-slate-300 overflow-hidden shadow-sm bg-white">
                {/* Browser Title Bar */}
                <div className="bg-slate-800 px-3 py-1.5 flex items-center justify-between text-slate-300 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                    <span className="ml-2 font-mono text-slate-400 truncate max-w-[200px] sm:max-w-md">
                      https://script.google.com/macros/s/.../exec
                    </span>
                  </div>
                  <span className="hidden sm:inline font-semibold text-slate-400">
                    Dual-Portal System (Web App GAS)
                  </span>
                </div>

                {/* Top Bar Kontak Publik (Portal Frontend) */}
                <div className="bg-slate-900 text-slate-200 px-3 py-1 text-[10px] flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-blue-400" /> (021) 7892345</span>
                    <span className="hidden sm:flex items-center gap-1"><Mail className="w-3 h-3 text-blue-400" /> info@lembaga.sch.id</span>
                    <span className="flex items-center gap-1"><Award className="w-3 h-3 text-amber-400" /> Akreditasi A</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] bg-blue-600 text-white font-bold px-1.5 py-0.2 rounded">NPSN: 20108942</span>
                    <span className="text-[9px] bg-amber-500 text-slate-900 font-bold px-2 py-0.2 rounded-full cursor-pointer hover:bg-amber-400">PPDB 2026</span>
                  </div>
                </div>

                {/* Dual-Tone Main Layout Body: Distinct Sidebar + Distinct Main Canvas */}
                <div className="flex flex-col sm:flex-row min-h-[220px]">
                  {/* Distinct Sidebar */}
                  <div 
                    className="w-full sm:w-56 p-3 sm:p-4 flex flex-col justify-between shrink-0 transition-colors"
                    style={{ backgroundColor: sidebarBg, color: palette.sidebarText }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
                        <div className="w-6 h-6 rounded-md bg-blue-500/30 flex items-center justify-center font-bold text-xs text-white">
                          GAS
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold truncate leading-tight">{prompt.title}</div>
                          <div className="text-[9px] opacity-70">Control Panel</div>
                        </div>
                      </div>

                      {/* Mock Navigation Menu with Counter Badges */}
                      <div className="space-y-1 text-[10px]">
                        <div className="px-2 py-1.5 rounded-md bg-white/15 font-semibold flex items-center justify-between">
                          <span>📊 Ringkasan & KPI</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        </div>
                        <div className="px-2 py-1 rounded-md hover:bg-white/10 opacity-85 flex items-center justify-between">
                          <span>📰 Artikel Berita</span>
                          <span className="text-[9px] bg-amber-400/90 text-slate-950 font-bold px-1 rounded">1</span>
                        </div>
                        <div className="px-2 py-1 rounded-md hover:bg-white/10 opacity-85 flex items-center justify-between">
                          <span>🎓 Pendaftar PPDB</span>
                          <span className="text-[9px] bg-rose-500 text-white font-bold px-1 rounded">3</span>
                        </div>
                        <div className="px-2 py-1 rounded-md hover:bg-white/10 opacity-85 flex items-center justify-between">
                          <span>👥 Dewan Guru & Staf</span>
                        </div>
                        <div className="px-2 py-1 rounded-md hover:bg-white/10 opacity-85 flex items-center justify-between">
                          <span>🔔 Pengumuman</span>
                          <span className="text-[9px] bg-blue-400 text-slate-950 font-bold px-1 rounded">2</span>
                        </div>
                        <div className="px-2 py-1 rounded-md hover:bg-white/10 opacity-85 flex items-center justify-between">
                          <span>⚙️ Pengaturan & Log</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10 text-[9px] opacity-70 flex items-center justify-between">
                      <span>Warna Sidebar:</span>
                      <span className="font-mono font-bold">{sidebarBg}</span>
                    </div>
                  </div>

                  {/* Distinct Main Page Canvas */}
                  <div 
                    className="flex-1 p-3 sm:p-4 space-y-3 transition-colors"
                    style={{ backgroundColor: mainPageBg }}
                  >
                    {/* Welcome Banner */}
                    <div 
                      className="p-2.5 rounded-xl border shadow-2xs flex items-center justify-between"
                      style={{ backgroundColor: cardBg, borderColor: '#e2e8f0' }}
                    >
                      <div>
                        <div className="text-[9px] font-bold text-blue-600 uppercase tracking-wider">Selamat Datang Kembali</div>
                        <div className="text-xs font-bold text-slate-900">Dr. H. Muhammad Arifin, M.Pd. (Pimpinan)</div>
                      </div>
                      <span 
                        className="text-[9px] text-white px-2 py-1 rounded-md font-semibold"
                        style={{ backgroundColor: accentBg }}
                      >
                        + Tambah Data
                      </span>
                    </div>

                    {/* 4 Distinct KPI Metric Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div 
                        className="p-2 rounded-lg border shadow-2xs"
                        style={{ backgroundColor: cardBg, borderColor: '#e2e8f0' }}
                      >
                        <div className="text-[9px] text-slate-500">Artikel Berita</div>
                        <div className="text-sm font-bold text-slate-900">12</div>
                        <div className="text-[8px] text-emerald-600 font-medium">● Diterbitkan</div>
                      </div>
                      <div 
                        className="p-2 rounded-lg border shadow-2xs"
                        style={{ backgroundColor: cardBg, borderColor: '#e2e8f0' }}
                      >
                        <div className="text-[9px] text-slate-500">Pendaftar Baru</div>
                        <div className="text-sm font-bold text-slate-900">28</div>
                        <div className="text-[8px] text-amber-600 font-medium">● Butuh Verifikasi</div>
                      </div>
                      <div 
                        className="p-2 rounded-lg border shadow-2xs"
                        style={{ backgroundColor: cardBg, borderColor: '#e2e8f0' }}
                      >
                        <div className="text-[9px] text-slate-500">Guru & Tendik</div>
                        <div className="text-sm font-bold text-slate-900">45</div>
                        <div className="text-[8px] text-blue-600 font-medium">● Aktif Bertugas</div>
                      </div>
                      <div 
                        className="p-2 rounded-lg border shadow-2xs"
                        style={{ backgroundColor: cardBg, borderColor: '#e2e8f0' }}
                      >
                        <div className="text-[9px] text-slate-500">Agenda Kegiatan</div>
                        <div className="text-sm font-bold text-slate-900">6</div>
                        <div className="text-[8px] text-purple-600 font-medium">● Event Bulan Ini</div>
                      </div>
                    </div>

                    {/* Mock Table Card */}
                    <div 
                      className="p-2.5 rounded-xl border shadow-2xs space-y-2"
                      style={{ backgroundColor: cardBg, borderColor: '#e2e8f0' }}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-slate-800">Tabel Kelola Data Terpadu</span>
                        <div className="w-28 sm:w-36 h-5 rounded border border-slate-200 bg-slate-50 px-2 flex items-center text-[9px] text-slate-400">
                          Cari data...
                        </div>
                      </div>
                      <div className="space-y-1 text-[9px]">
                        <div className="flex items-center justify-between py-1 border-b border-slate-100 text-slate-600">
                          <span className="font-semibold text-slate-800">Pengumuman Kelulusan & Registrasi</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">Terbit</span>
                        </div>
                        <div className="flex items-center justify-between py-1 text-slate-600">
                          <span className="font-semibold text-slate-800">Jadwal Asesmen Sumatif Akhir Jenjang</span>
                          <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold border border-amber-200">Moderasi</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Palette Harmony Color Breakdown Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white shadow-2xs">
                  <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: sidebarBg }}></span>
                  <span className="font-medium text-slate-600">Warna Sidebar:</span>
                  <span className="font-bold font-mono text-slate-900">{palette.sidebarColor}</span>
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white shadow-2xs">
                  <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: mainPageBg }}></span>
                  <span className="font-medium text-slate-600">Warna Halaman Utama:</span>
                  <span className="font-bold font-mono text-slate-900">{palette.mainPageColor}</span>
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white shadow-2xs">
                  <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: cardBg }}></span>
                  <span className="font-medium text-slate-600">Warna Card:</span>
                  <span className="font-bold font-mono text-slate-900">{palette.cardColor}</span>
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white shadow-2xs">
                  <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: accentBg }}></span>
                  <span className="font-medium text-slate-600">Warna Aksen:</span>
                  <span className="font-bold font-mono text-slate-900">{palette.accentColor}</span>
                </div>
              </div>

              {/* Anti-Pollution Disclaimer */}
              <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900 flex items-start gap-2 leading-relaxed">
                <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Jaminan Teks Prompt Bersih:</strong> Komponen gambar dan visual di atas ditampilkan khusus pada antarmuka GAS Prompt Builder AI. Teks prompt di bawah <strong>TIDAK mencantumkan</strong> frasa &ldquo;gambar terlampir&rdquo; sehingga 100% siap ditempelkan langsung ke Google AI Studio atau AI Coding Assistant lainnya.
                </div>
              </div>
            </div>

            {/* Prompt Text Box */}
            <div className="relative rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-xs text-slate-800 max-h-[560px] overflow-y-auto leading-relaxed whitespace-pre-wrap selection:bg-blue-100">
              {prompt.generatedPrompt}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
