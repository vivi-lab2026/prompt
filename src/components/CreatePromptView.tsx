import React, { useState } from 'react';
import { 
  Sparkles, 
  RotateCcw, 
  SearchCode, 
  CheckSquare, 
  Square, 
  AlertCircle, 
  FileCheck, 
  Database, 
  Layers, 
  Server,
  Info,
  CheckCircle2,
  Cpu,
  Palette
} from 'lucide-react';
import { AppCategory, BackendChoice, DetailLevel, ColorThemeConfig } from '../types';

interface CreatePromptViewProps {
  initialCategory?: string;
  onGenerate: (data: {
    appName: string;
    description: string;
    category: AppCategory;
    backend: BackendChoice;
    detailLevel: DetailLevel;
    features: string[];
    useAiEnhancement: boolean;
    colorTheme?: ColorThemeConfig;
  }) => Promise<void>;
  isGenerating: boolean;
}

const CATEGORIES: AppCategory[] = [
  'Sekolah/Madrasah',
  'Administrasi',
  'Keuangan',
  'Absensi',
  'Persuratan',
  'Inventaris',
  'Koperasi',
  'Usaha',
  'Desa/RT',
  'Pendidikan',
  'Penjualan dan Kasir',
  'Sistem Informasi',
  'Lainnya',
  'Otomatis'
];

const BACKEND_OPTIONS: BackendChoice[] = [
  'Google Apps Script dan Google Sheets',
  'Google Apps Script dan Google Sheets + Google Drive',
  'Google Apps Script + integrasi API eksternal',
  'Otomatis sesuai kebutuhan'
];

const DETAIL_LEVELS: DetailLevel[] = [
  'Sederhana',
  'Menengah',
  'Lengkap/Profesional'
];

const COLOR_PRESETS = [
  {
    name: 'Otomatis Cerdas',
    sidebar: '',
    mainPage: '',
    card: '',
    accent: '',
    desc: 'Dianalisis otomatis dari deskripsi kebutuhan'
  },
  {
    name: 'Midnight Navy & Clean Slate',
    sidebar: '#0f172a',
    mainPage: '#f8fafc',
    card: '#ffffff',
    accent: '#2563eb',
    desc: 'Sidebar navy pekat, latar abu-abu sejuk, card putih'
  },
  {
    name: 'Forest Emerald & Soft Mint',
    sidebar: '#064e3b',
    mainPage: '#f0fdf4',
    card: '#ffffff',
    accent: '#10b981',
    desc: 'Sidebar hijau zamrud tua, latar sejuk, card putih'
  },
  {
    name: 'Royal Maroon & Soft Rose',
    sidebar: '#881337',
    mainPage: '#fff1f2',
    card: '#ffffff',
    accent: '#e11d48',
    desc: 'Sidebar merah marun tua, latar hangat, card putih'
  },
  {
    name: 'Bakery Espresso & Cream Warm',
    sidebar: '#3e2723',
    mainPage: '#faf8f5',
    card: '#ffffff',
    accent: '#d97706',
    desc: 'Sidebar cokelat kopi tua, latar krem hangat, card putih'
  },
  {
    name: 'Charcoal Onyx & Cool Slate',
    sidebar: '#18181b',
    mainPage: '#f1f5f9',
    card: '#ffffff',
    accent: '#7c3aed',
    desc: 'Sidebar hitam arang elegan, latar slate, card putih'
  }
];

const AVAILABLE_FEATURES = [
  { id: 'Login dan logout', label: 'Login dan logout', desc: 'Autentikasi akun pengguna & sesi' },
  { id: 'Hak akses berdasarkan role', label: 'Hak akses berdasarkan role', desc: 'RBAC (Admin, Operator, User, Guru)' },
  { id: 'Dashboard statistik', label: 'Dashboard statistik', desc: 'Kartu KPI metrik & grafik visual' },
  { id: 'CRUD data lengkap', label: 'CRUD data lengkap', desc: 'Tambah, lihat, edit, dan hapus rekaman' },
  { id: 'Import Excel', label: 'Import Excel', desc: 'Unggah data massal dari file .xlsx' },
  { id: 'Export Excel', label: 'Export Excel', desc: 'Unduh tabel data ke file spreadsheet' },
  { id: 'Cetak laporan', label: 'Cetak laporan', desc: 'Format ramah printer dengan kop resmi' },
  { id: 'Download PDF', label: 'Download PDF', desc: 'Penerbitan dokumen PDF langsung' },
  { id: 'Upload file ke Google Drive', label: 'Upload file ke Google Drive', desc: 'Penyimpanan berkas/foto ke folder Drive' },
  { id: 'Notifikasi WhatsApp melalui API gateway', label: 'Notifikasi WhatsApp melalui API gateway', desc: 'Kirim pesan instan otomatis via gateway' },
  { id: 'Pengaturan aplikasi', label: 'Pengaturan aplikasi', desc: 'Kustomisasi identitas lembaga dinamis' },
  { id: 'Audit log', label: 'Audit log', desc: 'Catatan jejak aktivitas seluruh pengguna' },
  { id: 'Spreadsheet otomatis', label: 'Spreadsheet otomatis', desc: 'Pembuatan lembar & header otomatis' },
  { id: 'Data contoh untuk pengujian', label: 'Data contoh untuk pengujian', desc: 'Dummy dataset awal untuk simulasi' },
  { id: 'Backup dan pemulihan data', label: 'Backup dan pemulihan data', desc: 'Arsip cadangan data spreadsheet' }
];

export const CreatePromptView: React.FC<CreatePromptViewProps> = ({
  initialCategory,
  onGenerate,
  isGenerating
}) => {
  const [appName, setAppName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<AppCategory>(
    (initialCategory as AppCategory) || 'Otomatis'
  );
  const [backend, setBackend] = useState<BackendChoice>('Google Apps Script dan Google Sheets');
  const [detailLevel, setDetailLevel] = useState<DetailLevel>('Lengkap/Profesional');
  const [useAiRefinement, setUseAiRefinement] = useState(true);

  // Color theme custom states
  const [activeColorPreset, setActiveColorPreset] = useState<string>('Otomatis Cerdas');
  const [sidebarColor, setSidebarColor] = useState<string>('#0f172a');
  const [mainPageColor, setMainPageColor] = useState<string>('#f8fafc');
  const [cardColor, setCardColor] = useState<string>('#ffffff');
  const [accentColor, setAccentColor] = useState<string>('#2563eb');
  const [customColorNotes, setCustomColorNotes] = useState<string>('');
  const [isCustomColorExpanded, setIsCustomColorExpanded] = useState<boolean>(false);

  // Default checked features
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    'Login dan logout',
    'Hak akses berdasarkan role',
    'Dashboard statistik',
    'CRUD data lengkap',
    'Export Excel',
    'Cetak laporan',
    'Spreadsheet otomatis',
    'Audit log'
  ]);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [analysisPreview, setAnalysisPreview] = useState<{
    inferredSheets: string[];
    inferredRoles: string[];
    keyWorkflows: string[];
  } | null>(null);

  const toggleFeature = (featureId: string) => {
    setSelectedFeatures(prev => 
      prev.includes(featureId)
        ? prev.filter(f => f !== featureId)
        : [...prev, featureId]
    );
  };

  const handleSelectAllFeatures = () => {
    if (selectedFeatures.length === AVAILABLE_FEATURES.length) {
      setSelectedFeatures([]);
    } else {
      setSelectedFeatures(AVAILABLE_FEATURES.map(f => f.id));
    }
  };

  const handleApplyColorPreset = (preset: typeof COLOR_PRESETS[0]) => {
    setActiveColorPreset(preset.name);
    if (preset.name === 'Otomatis Cerdas') {
      setIsCustomColorExpanded(false);
      setCustomColorNotes('');
    } else {
      setSidebarColor(preset.sidebar);
      setMainPageColor(preset.mainPage);
      setCardColor(preset.card);
      setAccentColor(preset.accent);
      setIsCustomColorExpanded(true);
      setCustomColorNotes(`Preset ${preset.name}: Sidebar ${preset.sidebar}, Halaman ${preset.mainPage}, Card ${preset.card}`);
    }
  };

  const handleReset = () => {
    setAppName('');
    setDescription('');
    setCategory('Otomatis');
    setBackend('Google Apps Script dan Google Sheets');
    setDetailLevel('Lengkap/Profesional');
    setActiveColorPreset('Otomatis Cerdas');
    setIsCustomColorExpanded(false);
    setSidebarColor('#0f172a');
    setMainPageColor('#f8fafc');
    setCardColor('#ffffff');
    setAccentColor('#2563eb');
    setCustomColorNotes('');
    setSelectedFeatures([
      'Login dan logout',
      'Hak akses berdasarkan role',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Spreadsheet otomatis',
      'Audit log'
    ]);
    setValidationError(null);
    setAnalysisPreview(null);
  };

  const handleAnalyze = () => {
    if (!description.trim()) {
      setValidationError('Deskripsi kebutuhan aplikasi wajib diisi terlebih dahulu untuk dianalisis.');
      return;
    }
    setValidationError(null);

    const descLower = description.toLowerCase();
    const sheets: string[] = ['USERS', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'];
    const roles: string[] = ['Admin'];
    const workflows: string[] = ['Otentikasi & hak akses pengguna', 'Dashboard statistik & ringkasan'];

    if (descLower.includes('tabungan') || descLower.includes('keuangan') || descLower.includes('kas')) {
      sheets.push('NASABAH_SISWA', 'TRANSAKSI_MUTASI', 'KATEGORI_KEUANGAN');
      roles.push('Bendahara', 'Siswa/Wali');
      workflows.push('Setoran tunai & penarikan saldo', 'Cetak struk mutasi & laporan kas bulanan');
    } else if (descLower.includes('absensi') || descLower.includes('kehadiran') || descLower.includes('presensi')) {
      sheets.push('DATA_SISWA_PEGAWAI', 'REKAP_KEHADIRAN', 'IZIN_SAKIT_CUTI');
      roles.push('Guru/Piket', 'Pimpinan');
      workflows.push('Check-in kehadiran harian', 'Rekap persentase kehadiran bulanan');
    } else if (descLower.includes('surat') || descLower.includes('arsip')) {
      sheets.push('SURAT_MASUK', 'SURAT_KELUAR', 'DISPOSISI_SURAT');
      roles.push('Sekretaris', 'Kepala Instansi');
      workflows.push('Penomoran otomatis agenda surat', 'Unggah berkas scan PDF ke Google Drive');
    } else if (descLower.includes('inventaris') || descLower.includes('barang') || descLower.includes('sarpras')) {
      sheets.push('MASTER_BARANG', 'PEMINJAMAN_BARANG', 'KONDISI_RUSAK_HILANG');
      roles.push('Petugas Sarpras', 'Peminjam');
      workflows.push('Pencatatan QR/Barcode barang', 'Peminjaman & pengembalian aset');
    } else {
      sheets.push('MASTER_DATA', 'TRANSAKSI_AKTIVITAS', 'LAPORAN_REKAP');
      roles.push('Operator', 'Pengguna');
      workflows.push('Pencatatan data dinamis', 'Ekspor Excel & cetak laporan');
    }

    setAnalysisPreview({
      inferredSheets: sheets,
      inferredRoles: roles,
      keyWorkflows: workflows
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setValidationError('Deskripsi kebutuhan aplikasi wajib diisi.');
      return;
    }
    setValidationError(null);

    const colorConfig: ColorThemeConfig | undefined = (activeColorPreset !== 'Otomatis Cerdas' || isCustomColorExpanded)
      ? {
          sidebarColor,
          mainPageColor,
          cardColor,
          accentColor,
          presetName: activeColorPreset,
          customNotes: customColorNotes || `Sidebar ${sidebarColor}, Halaman Utama ${mainPageColor}, Card ${cardColor}`
        }
      : undefined;

    await onGenerate({
      appName: appName.trim(),
      description: description.trim(),
      category,
      backend,
      detailLevel,
      features: selectedFeatures,
      useAiEnhancement: useAiRefinement,
      colorTheme: colorConfig
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in pb-16">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Buat Prompt Aplikasi GAS Baru
            </h1>
            <p className="text-xs text-slate-600">
              Isi deskripsi kebutuhan di bawah untuk menyusun prompt profesional dan skema Google Sheets otomatis.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Validation Alert */}
        {validationError && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-800 text-xs sm:text-sm animate-shake">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Perhatian:</span> {validationError}
            </div>
          </div>
        )}

        {/* Section 1: Informasi Utama */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm border-b border-slate-100 pb-3">
            <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">1</span>
            <span>Identitas & Deskripsi Kebutuhan</span>
          </div>

          <div>
            <label htmlFor="appName" className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Aplikasi <span className="text-slate-400 font-normal">(Opsional)</span>
            </label>
            <input
              type="text"
              id="appName"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="Contoh: Portal Web & Sistem Informasi Terpadu"
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border border-slate-300 bg-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="description" className="block text-xs font-semibold text-slate-700">
                Deskripsi Kebutuhan Aplikasi <span className="text-rose-500">* Wajib</span>
              </label>
              <span className="text-[11px] text-slate-400">Bahasa Indonesia sehari-hari</span>
            </div>
            <textarea
              id="description"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan aplikasi yang ingin Anda buat menggunakan bahasa sehari-hari. Contoh: Saya ingin membuat aplikasi web resmi madrasah/sekolah yang memiliki portal publik dengan berita dan agenda, serta panel admin dengan login, sidebar warna biru navy gelap, halaman utama abu-abu terang, dan card putih bersih..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border border-slate-300 bg-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 leading-relaxed"
            />
            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-slate-400" />
              <span>Sebutkan entitas data, alur bisnis utama, hak akses, laporan yang diinginkan, atau permintaan khusus warna sidebar/menu jika ada.</span>
            </p>
          </div>
        </div>

        {/* Section 2: Arsitektur & Kategori */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm border-b border-slate-100 pb-3">
            <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">2</span>
            <span>Konfigurasi Arsitektur & Kelengkapan</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="category" className="block text-xs font-semibold text-slate-700 mb-1">
                Kategori Aplikasi
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value as AppCategory)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="backend" className="block text-xs font-semibold text-slate-700 mb-1">
                Pilihan Arsitektur Backend
              </label>
              <select
                id="backend"
                value={backend}
                onChange={(e) => setBackend(e.target.value as BackendChoice)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {BACKEND_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tingkat Detail Prompt
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DETAIL_LEVELS.map((level) => (
                <button
                  type="button"
                  key={level}
                  onClick={() => setDetailLevel(level)}
                  className={`py-2 px-3 text-xs font-medium rounded-lg border transition-all text-center ${
                    detailLevel === level
                      ? 'bg-blue-50 border-blue-500 text-blue-700 font-semibold shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Section 3: Skema & Harmoni Warna (Sidebar vs Halaman Menu vs Card) */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">3</span>
              <div className="flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-purple-600" />
                <span>Skema & Harmoni Warna Berkontras Serasi</span>
              </div>
            </div>
            <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Sidebar ≠ Halaman Menu ≠ Card
            </span>
          </div>

          <p className="text-[11px] text-slate-600 leading-relaxed">
            Aplikasi yang dihasilkan memiliki <strong>perbedaan kontras tegas yang serasi</strong> antara warna sidebar, halaman utama menu, dan warna card konten. Pilih preset di bawah atau kustomisasikan sesuai permintaan Anda:
          </p>

          {/* Quick Preset Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {COLOR_PRESETS.map((p) => {
              const isSelected = activeColorPreset === p.name;
              return (
                <button
                  type="button"
                  key={p.name}
                  onClick={() => handleApplyColorPreset(p)}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/70 shadow-xs ring-1 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900 line-clamp-1">{p.name}</span>
                    {p.sidebar && (
                      <div className="flex items-center -space-x-1">
                        <span className="w-3.5 h-3.5 rounded-full border border-white" style={{ backgroundColor: p.sidebar }} title="Sidebar" />
                        <span className="w-3.5 h-3.5 rounded-full border border-white" style={{ backgroundColor: p.mainPage }} title="Halaman" />
                        <span className="w-3.5 h-3.5 rounded-full border border-slate-300" style={{ backgroundColor: p.card }} title="Card" />
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 line-clamp-1">{p.desc}</span>
                </button>
              );
            })}
          </div>

          {/* Live Palette Visual Preview Box */}
          <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
            <div className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
              <span>Pratinjau Harmoni Kontras:</span>
              <button
                type="button"
                onClick={() => setIsCustomColorExpanded(!isCustomColorExpanded)}
                className="text-blue-600 hover:text-blue-800 text-[11px] font-semibold"
              >
                {isCustomColorExpanded ? 'Sembunyikan Kustomisasi' : '+ Kustomisasi Warna Manual'}
              </button>
            </div>

            <div className="flex rounded-lg overflow-hidden border border-slate-300 h-16 shadow-xs">
              {/* Sidebar Preview */}
              <div 
                className="w-1/4 p-2 flex flex-col justify-between transition-colors"
                style={{ backgroundColor: activeColorPreset === 'Otomatis Cerdas' ? '#0f172a' : sidebarColor }}
              >
                <div className="w-8 h-1.5 bg-white/40 rounded-sm"></div>
                <div className="space-y-1">
                  <div className="w-12 h-1 bg-white/60 rounded-xs"></div>
                  <div className="w-9 h-1 bg-white/40 rounded-xs"></div>
                </div>
                <span className="text-[9px] text-white/90 font-mono font-bold">Sidebar</span>
              </div>

              {/* Main Canvas Preview */}
              <div 
                className="w-3/4 p-2.5 flex flex-col justify-between transition-colors"
                style={{ backgroundColor: activeColorPreset === 'Otomatis Cerdas' ? '#f8fafc' : mainPageColor }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-slate-700">Halaman Utama Menu</span>
                  <div className="w-10 h-1.5 bg-blue-500/40 rounded-xs"></div>
                </div>

                {/* Content Card Preview */}
                <div 
                  className="p-1.5 rounded-md border border-slate-200 shadow-xs flex items-center justify-between transition-colors"
                  style={{ backgroundColor: activeColorPreset === 'Otomatis Cerdas' ? '#ffffff' : cardColor }}
                >
                  <div className="space-y-0.5">
                    <div className="w-14 h-1.5 bg-slate-700/60 rounded-xs"></div>
                    <div className="w-20 h-1 bg-slate-400/40 rounded-xs"></div>
                  </div>
                  <span className="text-[8px] font-bold px-1 py-0.5 rounded bg-blue-100 text-blue-800">
                    Card Konten
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Expanded Color Controls */}
          {isCustomColorExpanded && (
            <div className="pt-2 border-t border-slate-100 space-y-3 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Warna Sidebar
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={sidebarColor}
                      onChange={(e) => setSidebarColor(e.target.value)}
                      className="w-8 h-8 rounded border border-slate-300 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={sidebarColor}
                      onChange={(e) => setSidebarColor(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Warna Halaman Utama
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={mainPageColor}
                      onChange={(e) => setMainPageColor(e.target.value)}
                      className="w-8 h-8 rounded border border-slate-300 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={mainPageColor}
                      onChange={(e) => setMainPageColor(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Warna Card Konten
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={cardColor}
                      onChange={(e) => setCardColor(e.target.value)}
                      className="w-8 h-8 rounded border border-slate-300 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={cardColor}
                      onChange={(e) => setCardColor(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded border border-slate-300"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold text-xs mb-1">
                  Permintaan Khusus Warna Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={customColorNotes}
                  onChange={(e) => setCustomColorNotes(e.target.value)}
                  placeholder="Contoh: Sidebar ungu gelap, menu krem cerah, card putih bergaris keemasan"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white placeholder:text-slate-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* Section 4: Fitur Tambahan */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">4</span>
              <span>Pilihan Fitur Aplikasi Tambahan</span>
            </div>
            <button
              type="button"
              onClick={handleSelectAllFeatures}
              className="text-[11px] font-medium text-blue-600 hover:text-blue-800"
            >
              {selectedFeatures.length === AVAILABLE_FEATURES.length ? 'Hapus Semua' : 'Pilih Semua'}
            </button>
          </div>
          <p className="text-[11px] text-slate-600">
            Centang fitur yang Anda butuhkan. Sistem juga secara otomatis menyimpulkan fitur penting dari deskripsi utama.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
            {AVAILABLE_FEATURES.map((feat) => {
              const isChecked = selectedFeatures.includes(feat.id);
              return (
                <div
                  key={feat.id}
                  onClick={() => toggleFeature(feat.id)}
                  className={`cursor-pointer flex items-start gap-2.5 p-2.5 rounded-lg border transition-all ${
                    isChecked
                      ? 'bg-blue-50/60 border-blue-300 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-300" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-semibold leading-tight">{feat.label}</div>
                    <div className="text-[10px] text-slate-600 mt-0.5 leading-tight">{feat.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Enhancement Switch */}
        <div className="bg-gradient-to-r from-indigo-50/80 to-purple-50/80 border border-indigo-200/80 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">
                Penyempurnaan Gemini AI Server-Side
              </div>
              <div className="text-[11px] text-slate-600">
                Gunakan Gemini 3.8 Flash untuk memperkaya puluhan poin spesifikasi (dengan fallback mesin sintesis lokal).
              </div>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={useAiRefinement}
              onChange={(e) => setUseAiRefinement(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
          </label>
        </div>

        {/* Quick Analysis Preview Drawer (if triggered) */}
        {analysisPreview && (
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4.5 space-y-3 animate-fade-in">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs sm:text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Hasil Analisis Kebutuhan Awal</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white p-3 rounded-lg border border-emerald-100">
                <span className="font-semibold text-slate-700 block mb-1">Rancangan Sheet:</span>
                <div className="flex flex-wrap gap-1">
                  {analysisPreview.inferredSheets.map(s => (
                    <span key={s} className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px] font-mono">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white p-3 rounded-lg border border-emerald-100">
                <span className="font-semibold text-slate-700 block mb-1">Hak Akses Role:</span>
                <div className="flex flex-wrap gap-1">
                  {analysisPreview.inferredRoles.map(r => (
                    <span key={r} className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded text-[10px]">
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white p-3 rounded-lg border border-emerald-100">
                <span className="font-semibold text-slate-700 block mb-1">Alur Utama:</span>
                <ul className="list-disc list-inside text-[11px] text-slate-600 space-y-0.5">
                  {analysisPreview.keyWorkflows.slice(0, 3).map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleAnalyze}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors shadow-xs"
            >
              <SearchCode className="w-4 h-4 text-indigo-600" />
              <span>Analisis Kebutuhan</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold text-white rounded-xl shadow-md transition-all ${
              isGenerating
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:shadow-lg active:scale-98'
            }`}
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Menyusun Prompt & Database...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Buat Prompt Profesional</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
