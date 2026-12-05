import React, { useState, useEffect, useRef } from 'react';
import { 
  Settings, 
  Save, 
  Cpu, 
  Server, 
  CheckCircle2, 
  Info, 
  Database, 
  FileText, 
  FileCode2,
  Sparkles, 
  RotateCcw,
  Palette,
  Globe,
  Upload,
  Image as ImageIcon,
  Trash2,
  Users,
  ShieldAlert,
  UserPlus,
  ShieldCheck,
  Check,
  X,
  MessageCircle,
  Phone
} from 'lucide-react';
import { AppSettings, AppUser } from '../types';
import { getUsers, saveUsers, updateUser, deleteUser, DEFAULT_USERS } from '../utils/storage';

interface SettingsViewProps {
  settings: AppSettings;
  currentUser: AppUser | null;
  onSaveSettings: (settings: AppSettings) => void;
  onShowToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  currentUser,
  onSaveSettings,
  onShowToast
}) => {
  const [formData, setFormData] = useState<AppSettings>(settings);
  const [userList, setUserList] = useState<AppUser[]>(getUsers());
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

  // New user form state
  const [newUserName, setNewUserName] = useState('');
  const [newUserUsername, setNewUserUsername] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('user123');
  const [newUserRole, setNewUserRole] = useState<'ADMIN' | 'USER'>('USER');

  const logoInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const [serverStatus, setServerStatus] = useState<{
    checked: boolean;
    hasGeminiKey: boolean;
    model: string;
  }>({
    checked: false,
    hasGeminiKey: false,
    model: 'gemini-3.8-flash'
  });

  const isAdmin = currentUser?.role === 'ADMIN';

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        setServerStatus({
          checked: true,
          hasGeminiKey: Boolean(data.hasGeminiApiKey),
          model: data.model || 'gemini-3.8-flash'
        });
      })
      .catch(() => {
        setServerStatus({
          checked: true,
          hasGeminiKey: false,
          model: 'Mesin Sintesis Lokal (Offline)'
        });
      });
  }, []);

  // Handle Logo Upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onShowToast('Harap pilih file gambar (PNG, JPG, SVG, WebP).', 'error');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      onShowToast('Ukuran file maksimal 2 MB agar performa tetap cepat.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const updated = { ...formData, appLogoUrl: result };
      setFormData(updated);
      onSaveSettings(updated);
      onShowToast('Logo aplikasi berhasil diunggah dan disimpan!', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    const updated = { ...formData, appLogoUrl: '' };
    setFormData(updated);
    onSaveSettings(updated);
    if (logoInputRef.current) logoInputRef.current.value = '';
    onShowToast('Logo aplikasi dikembalikan ke logo ikon default.', 'info');
  };

  // Handle Login Background Upload
  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onShowToast('Harap pilih file gambar (JPG, PNG, WebP).', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      onShowToast('Ukuran gambar maksimal 5 MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const updated = { ...formData, loginBackgroundUrl: result };
      setFormData(updated);
      onSaveSettings(updated);
      onShowToast('Background halaman login berhasil diperbarui!', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveBg = () => {
    const updated = { ...formData, loginBackgroundUrl: '' };
    setFormData(updated);
    onSaveSettings(updated);
    if (bgInputRef.current) bgInputRef.current.value = '';
    onShowToast('Background login dikembalikan ke latar tema bawaan.', 'info');
  };

  // User Management
  const handleToggleUserActive = (user: AppUser) => {
    if (user.id === 'user-admin-1') {
      onShowToast('Akun Super Administrator utama tidak dapat dinonaktifkan.', 'error');
      return;
    }
    const updated = updateUser(user.id, { isActive: !user.isActive });
    setUserList(updated);
    onShowToast(`Status akun ${user.name} berhasil diubah menjadi ${!user.isActive ? 'Aktif' : 'Non-aktif'}.`, 'success');
  };

  const handleChangeUserRole = (user: AppUser, newRole: 'ADMIN' | 'USER') => {
    if (user.id === 'user-admin-1') {
      onShowToast('Role Super Administrator utama tidak dapat diubah.', 'error');
      return;
    }
    const updated = updateUser(user.id, { role: newRole });
    setUserList(updated);
    onShowToast(`Hak akses ${user.name} berhasil diubah menjadi ${newRole === 'ADMIN' ? 'Administrator' : 'User Umum'}.`, 'success');
  };

  const handleDeleteUser = (user: AppUser) => {
    if (user.id === 'user-admin-1') {
      onShowToast('Akun Super Administrator utama tidak dapat dihapus.', 'error');
      return;
    }
    if (confirm(`Apakah Anda yakin ingin menghapus pengguna "${user.name}"?`)) {
      const updated = deleteUser(user.id);
      setUserList(updated);
      onShowToast(`Pengguna ${user.name} berhasil dihapus.`, 'success');
    }
  };

  const handleCreateNewUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserUsername.trim() || !newUserEmail.trim()) {
      onShowToast('Nama, username, dan email wajib diisi.', 'error');
      return;
    }

    const currentUsers = getUsers();
    if (currentUsers.some(u => u.username.toLowerCase() === newUserUsername.trim().toLowerCase())) {
      onShowToast('Username sudah digunakan.', 'error');
      return;
    }

    const newUser: AppUser = {
      id: 'user-' + Date.now(),
      name: newUserName.trim(),
      username: newUserUsername.trim().toLowerCase(),
      email: newUserEmail.trim().toLowerCase(),
      password: newUserPassword.trim() || 'user123',
      role: newUserRole,
      createdAt: new Date().toISOString(),
      isActive: true
    };

    const updated = [...currentUsers, newUser];
    saveUsers(updated);
    setUserList(updated);
    setIsAddUserModalOpen(false);
    setNewUserName('');
    setNewUserUsername('');
    setNewUserEmail('');
    setNewUserPassword('user123');
    onShowToast(`Pengguna baru "${newUser.name}" berhasil ditambahkan!`, 'success');
  };

  const handleSubmitGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    onShowToast('Pengaturan preferensi berhasil disimpan!', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* Header Info */}
      <div className="border-b border-slate-200 pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold mb-1.5 border border-slate-200">
              <Settings className="w-3.5 h-3.5 text-slate-600" />
              <span>Pengaturan & Manajemen Sistem</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Pengaturan Aplikasi
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Upload logo aplikasi, kustomisasi latar belakang halaman login, kelola akun pengguna, dan konfigurasi sistem.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
              isAdmin 
                ? 'bg-amber-50 text-amber-800 border-amber-300' 
                : 'bg-blue-50 text-blue-800 border-blue-200'
            }`}>
              {isAdmin ? '👑 Mode Administrator (Full Akses)' : '👤 Mode User Umum'}
            </span>
          </div>
        </div>
      </div>

      {!isAdmin ? (
        /* NOTICE FOR NON-ADMIN USERS */
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Akses Terbatas: Khusus Administrator</h2>
          <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
            Menu Upload Logo Aplikasi, Setting Background Halaman Login, dan Manajemen Pengguna hanya dapat dikelola oleh pengguna dengan hak akses <strong>Administrator</strong>. Anda saat ini masuk sebagai <strong>User Umum</strong>.
          </p>
          <div className="pt-2 text-xs text-slate-500">
            User umum dapat membuat prompt baru, melihat template, dan mengakses seluruh prompt yang dibuat oleh semua pengguna di menu <strong>Dashboard</strong> atau <strong>Riwayat</strong>.
          </div>
        </div>
      ) : (
        /* ADMIN FULL ACCESS SECTIONS */
        <div className="space-y-6">

          {/* 1. IDENTITAS APLIKASI & KONTAK WHATSAPP PENDAFTARAN */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">Kontak WhatsApp Pendaftaran & Identitas</h2>
                  <p className="text-xs text-slate-500">Nomor WhatsApp admin yang dituju saat calon pengguna menekan "Daftar Akun Baru" di login</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nama Aplikasi
                </label>
                <input
                  type="text"
                  value={formData.appName || ''}
                  onChange={(e) => {
                    const updated = { ...formData, appName: e.target.value };
                    setFormData(updated);
                    onSaveSettings(updated);
                  }}
                  placeholder="Contoh: GAS PROMPT BUILDER AI"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">Tampil pada card login dan header aplikasi</span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nomor WhatsApp Admin (Untuk Pendaftaran User Baru)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={formData.adminWhatsapp || ''}
                    onChange={(e) => {
                      const updated = { ...formData, adminWhatsapp: e.target.value };
                      setFormData(updated);
                      onSaveSettings(updated);
                    }}
                    placeholder="Contoh: 6281234567890 atau 081234567890"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                  />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">Gunakan awalan 62 atau 08 (langsung terhubung ke chat WA)</span>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Template Pesan Otomatis WhatsApp Calon Pengguna
                </label>
                <textarea
                  rows={2}
                  value={formData.whatsappMessageTemplate || ''}
                  onChange={(e) => {
                    const updated = { ...formData, whatsappMessageTemplate: e.target.value };
                    setFormData(updated);
                    onSaveSettings(updated);
                  }}
                  placeholder="Teks pesan awal WhatsApp..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
              <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Pengaturan WhatsApp tersimpan otomatis</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onSaveSettings(formData);
                  onShowToast('Kontak WhatsApp Admin berhasil diperbarui!', 'success');
                }}
                className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-xs"
              >
                Simpan Kontak
              </button>
            </div>
          </div>

          {/* 2. UPLOAD LOGO APLIKASI */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">Upload Logo Aplikasi</h2>
                  <p className="text-xs text-slate-500">Logo akan tampil di Navbar, Header utama, dan Halaman Login</p>
                </div>
              </div>
              {formData.appLogoUrl && (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Logo</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Logo Preview */}
              <div className="sm:col-span-4 flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center">
                <span className="text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wider">Pratinjau Logo</span>
                {formData.appLogoUrl ? (
                  <div className="relative group">
                    <img 
                      src={formData.appLogoUrl} 
                      alt="Logo Pratinjau" 
                      className="w-20 h-20 rounded-2xl object-contain bg-white border border-slate-200 p-1 shadow-sm"
                    />
                    <span className="mt-2 block text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Logo Aktif Terpasang
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md mb-2">
                      <FileCode2 className="w-8 h-8" />
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium">Logo Default Ikon</span>
                  </div>
                )}
              </div>

              {/* Upload Action */}
              <div className="sm:col-span-8 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Unggah file gambar logo instansi, sekolah, atau merk Anda dalam format <strong>PNG, JPG, SVG, atau WebP</strong> (disarankan rasio 1:1 atau bujur sangkar dengan latar belakang transparan).
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                    id="logo-upload-input"
                  />
                  <label
                    htmlFor="logo-upload-input"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer shadow-xs transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Pilih Gambar Logo...</span>
                  </label>

                  <span className="text-[11px] text-slate-400">Maksimal 2 MB</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. SETTING BACKGROUND HALAMAN LOGIN */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">Setting Background Halaman Login</h2>
                  <p className="text-xs text-slate-500">Kustomisasi gambar wallpaper latar belakang pada halaman login pengguna</p>
                </div>
              </div>
              {formData.loginBackgroundUrl && (
                <button
                  type="button"
                  onClick={handleRemoveBg}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset Background</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Wallpaper Preview */}
              <div className="sm:col-span-5">
                <div 
                  className="w-full h-36 rounded-xl border border-slate-300 overflow-hidden relative shadow-sm flex items-center justify-center text-white"
                  style={formData.loginBackgroundUrl ? {
                    backgroundImage: `linear-gradient(${formData.loginBackgroundOverlay || 'rgba(15, 23, 42, 0.75)'}, ${formData.loginBackgroundOverlay || 'rgba(15, 23, 42, 0.75)'}), url(${formData.loginBackgroundUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  } : {
                    backgroundImage: 'linear-gradient(135deg, #090d16 0%, #0f172a 50%, #1e1b4b 100%)'
                  }}
                >
                  <div className="p-3 text-center">
                    <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-1">
                      <ImageIcon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[11px] font-bold block text-white">Pratinjau Layar Login</span>
                    <span className="text-[9px] text-slate-300">
                      {formData.loginBackgroundUrl ? 'Gambar Wallpaper Aktif' : 'Tema Bawaan Gelap Elegan'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Upload Action & Overlay Settings */}
              <div className="sm:col-span-7 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Unggah gambar gedung sekolah, suasana kantor, atau ilustrasi modern untuk dijadikan latar belakang halaman login.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={bgInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBgUpload}
                    className="hidden"
                    id="bg-upload-input"
                  />
                  <label
                    htmlFor="bg-upload-input"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl cursor-pointer shadow-xs transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Gambar Background...</span>
                  </label>

                  <span className="text-[11px] text-slate-400">Maksimal 5 MB (JPG/PNG)</span>
                </div>

                {formData.loginBackgroundUrl && (
                  <div className="pt-2">
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Lapisan Gelap (Overlay Transparansi):
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const updated = { ...formData, loginBackgroundOverlay: 'rgba(15, 23, 42, 0.55)' };
                          setFormData(updated);
                          onSaveSettings(updated);
                        }}
                        className="px-2.5 py-1 text-[10px] font-semibold rounded-lg border border-slate-300 hover:bg-slate-50"
                      >
                        Terang (55%)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = { ...formData, loginBackgroundOverlay: 'rgba(15, 23, 42, 0.78)' };
                          setFormData(updated);
                          onSaveSettings(updated);
                        }}
                        className="px-2.5 py-1 text-[10px] font-semibold rounded-lg border border-slate-300 hover:bg-slate-50"
                      >
                        Standar (78%)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = { ...formData, loginBackgroundOverlay: 'rgba(15, 23, 42, 0.90)' };
                          setFormData(updated);
                          onSaveSettings(updated);
                        }}
                        className="px-2.5 py-1 text-[10px] font-semibold rounded-lg border border-slate-300 hover:bg-slate-50"
                      >
                        Pekat (90%)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 3. MANAJEMEN PENGGUNA (USER MANAGEMENT) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">Manajemen Pengguna Terdaftar</h2>
                  <p className="text-xs text-slate-500">Kelola akun yang memiliki hak akses login ke aplikasi</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAddUserModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Tambah Pengguna</span>
              </button>
            </div>

            {/* User List Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                    <th className="py-2.5 px-3">Nama & Username</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Role Hak Akses</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {userList.map((u) => {
                    const isSuperAdmin = u.id === 'user-admin-1';
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px] shrink-0">
                              {u.name.charAt(0)}
                            </div>
                            <div>
                              <div>{u.name}</div>
                              <span className="text-[10px] text-slate-500 font-mono">@{u.username}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{u.email}</td>
                        <td className="py-2.5 px-3">
                          <select
                            disabled={isSuperAdmin}
                            value={u.role}
                            onChange={(e) => handleChangeUserRole(u, e.target.value as 'ADMIN' | 'USER')}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                              u.role === 'ADMIN'
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : 'bg-blue-50 text-blue-800 border-blue-200'
                            }`}
                          >
                            <option value="USER">User Umum</option>
                            <option value="ADMIN">Administrator</option>
                          </select>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            disabled={isSuperAdmin}
                            onClick={() => handleToggleUserActive(u)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                              u.isActive
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-500 border-slate-300'
                            }`}
                          >
                            {u.isActive ? 'Aktif' : 'Non-aktif'}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          {!isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-800 transition-colors"
                              title="Hapus Pengguna"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. PREFERENSI GENERAL & ENGINE STATUS */}
          <form onSubmit={handleSubmitGeneral} className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Database className="w-4 h-4 text-blue-600" />
                <span>Format Database & Zona Waktu</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Gaya Penamaan Sheet Database
                  </label>
                  <select
                    value={formData.sheetNamingStyle}
                    onChange={(e) => setFormData({ ...formData, sheetNamingStyle: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="UPPERCASE">HURUF BESAR (Contoh: USERS, TRANSAKSI)</option>
                    <option value="CamelCase">CamelCase (Contoh: Users, TransaksiTabungan)</option>
                    <option value="snake_case">snake_case (Contoh: users, transaksi_tabungan)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Standar Zona Waktu (Timezone)
                  </label>
                  <select
                    value={formData.defaultTimezone}
                    onChange={(e) => setFormData({ ...formData, defaultTimezone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="Asia/Jakarta">Asia/Jakarta (WIB - UTC+7)</option>
                    <option value="Asia/Makassar">Asia/Makassar (WITA - UTC+8)</option>
                    <option value="Asia/Jayapura">Asia/Jayapura (WIT - UTC+9)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Preferensi Sistem</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL TAMBAH PENGGUNA BARU */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Tambah Pengguna Baru</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddUserModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewUser} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Contoh: Rahmat Hidayat, M.Kom."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Username (Unik)</label>
                <input
                  type="text"
                  value={newUserUsername}
                  onChange={(e) => setNewUserUsername(e.target.value)}
                  placeholder="Contoh: rahmat_operator"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Alamat Email</label>
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="rahmat@sekolah.sch.id"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kata Sandi</label>
                  <input
                    type="password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Minimal 5 karakter"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hak Akses (Role)</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as 'ADMIN' | 'USER')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="USER">User Umum</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
                >
                  Simpan Pengguna
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
