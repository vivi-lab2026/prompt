import React, { useState } from 'react';
import { 
  FileCode2, 
  Lock, 
  User, 
  ArrowRight, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  MessageCircle,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { AppUser, AppSettings, CustomerUser } from '../types';
import { loginUser } from '../utils/storage';
import { AccessNoticeView } from './AccessNoticeView';

interface LoginViewProps {
  settings: AppSettings;
  onLoginSuccess: (user: AppUser) => void;
  onShowToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  settings,
  onLoginSuccess,
  onShowToast
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [accessNotice, setAccessNotice] = useState<{
    type: 'expired' | 'deactivated';
    customer?: CustomerUser;
  } | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim() || !password.trim()) {
      setErrorMessage('Harap isi Username dan Kata Sandi.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const res = loginUser(username, password);
      setLoading(false);
      
      // Jika akun kedaluwarsa -> alihkan ke Halaman Pemberitahuan Kedaluwarsa
      if (res.isExpired) {
        setAccessNotice({
          type: 'expired',
          customer: res.customer
        });
        return;
      }

      // Jika akun dinonaktifkan -> alihkan ke Halaman Pemberitahuan Dinonaktifkan
      if (res.isDeactivated) {
        setAccessNotice({
          type: 'deactivated',
          customer: res.customer
        });
        return;
      }

      if (res.success && res.user) {
        onShowToast(`Selamat datang, ${res.user.name}!`, 'success');
        onLoginSuccess(res.user);
      } else {
        setErrorMessage(res.message || 'Username atau Kata Sandi tidak sesuai.');
      }
    }, 350);
  };

  const handleQuickFill = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setErrorMessage(null);
  };

  if (accessNotice) {
    return (
      <AccessNoticeView
        type={accessNotice.type}
        customer={accessNotice.customer}
        settings={settings}
        onBackToLogin={() => {
          setAccessNotice(null);
          setErrorMessage(null);
        }}
      />
    );
  }

  // Connect to WA Admin
  const handleConnectWaAdmin = () => {
    const rawWa = settings.adminWhatsapp || '6281234567890';
    // Normalize phone number (convert 08xx to 628xx)
    let cleanNumber = rawWa.replace(/[^0-9]/g, '');
    if (cleanNumber.startsWith('0')) {
      cleanNumber = '62' + cleanNumber.substring(1);
    }
    const message = encodeURIComponent(
      settings.whatsappMessageTemplate || 
      `Halo Admin, saya ingin mendaftar akun baru untuk mengakses aplikasi ${settings.appName || 'GAS Prompt Builder AI'}. Mohon dibuatkan akun terdaftar untuk saya. Terima kasih!`
    );
    const waUrl = `https://wa.me/${cleanNumber}?text=${message}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const bgStyle: React.CSSProperties = settings.loginBackgroundUrl
    ? {
        backgroundImage: `linear-gradient(${settings.loginBackgroundOverlay || 'rgba(15, 23, 42, 0.78)'}, ${settings.loginBackgroundOverlay || 'rgba(15, 23, 42, 0.82)'}), url(${settings.loginBackgroundUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }
    : {
        backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(37, 99, 235, 0.25) 0%, transparent 40%), radial-gradient(circle at 80% 80%, rgba(147, 51, 234, 0.22) 0%, transparent 40%), linear-gradient(135deg, #090d16 0%, #0f172a 50%, #1e1b4b 100%)'
      };

  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 relative selection:bg-blue-500 selection:text-white"
      style={bgStyle}
    >
      {/* Background Ambience when no image is uploaded */}
      {!settings.loginBackgroundUrl && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
        </div>
      )}

      {/* Structured Login Card */}
      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 relative z-10 transition-all">
        
        {/* 1. Logo Aplikasi */}
        <div className="flex justify-center mb-3">
          {settings.appLogoUrl ? (
            <img 
              src={settings.appLogoUrl} 
              alt="Logo Aplikasi" 
              className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-100 shadow-md bg-white"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
              <FileCode2 className="w-8 h-8" />
            </div>
          )}
        </div>

        {/* 2. Nama Aplikasi */}
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight text-center">
          {settings.appName || 'GAS PROMPT BUILDER AI'}
        </h1>

        {/* 3. Subteks Kredensial */}
        <p className="text-xs sm:text-sm text-slate-500 text-center mt-1.5 mb-6 leading-relaxed">
          Silakan masukkan kredensial akun terdaftar Anda untuk melanjutkan.
        </p>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="font-medium leading-relaxed">{errorMessage}</div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          {/* 4. Username */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username akun terdaftar"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* 5. Kata Sandi */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Kata Sandi
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPassword ? 'Sembunyikan' : 'Tampilkan'}</span>
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi akun"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* 6. Tombol Login */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 sm:py-3 px-4 rounded-xl text-xs sm:text-sm font-bold text-white shadow-md transition-all flex items-center justify-center gap-2 ${
              loading 
                ? 'bg-blue-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 active:scale-98 shadow-blue-500/25'
            }`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* 7. Belum memiliki akun terdaftar? Daftar Akun Baru -> Hubungkan ke WA Admin */}
          <div className="text-center pt-2">
            <p className="text-xs text-slate-600">
              Belum memiliki akun terdaftar?{' '}
              <button
                type="button"
                onClick={handleConnectWaAdmin}
                className="font-bold text-blue-600 hover:text-blue-800 underline underline-offset-2 inline-flex items-center gap-1 transition-colors"
                title="Hubungi Admin via WhatsApp untuk Pendaftaran Akun"
              >
                <span>Daftar Akun Baru</span>
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              </button>
            </p>
          </div>
        </form>

        {/* Quick Testing Badges for Reviewer */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider text-center mb-2">
            Pintasan Akun Terdaftar:
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickFill('admin', 'admin123')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[10px] font-medium transition-colors"
              title="Isi form dengan akun Admin"
            >
              <ShieldCheck className="w-3 h-3 text-amber-600" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('guru_ahmad', 'user123')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-[10px] font-medium transition-colors"
              title="Isi form dengan akun User Umum"
            >
              <UserCheck className="w-3 h-3 text-blue-600" />
              <span>User Umum</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('customer_budi', 'customer123')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[10px] font-medium transition-colors"
              title="Isi form dengan Akun Customer Aktif"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Cust. Aktif</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('customer_eko', 'customer123')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-[10px] font-medium transition-colors"
              title="Uji Halaman Akses Kedaluwarsa"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              <span>Cust. Kedaluwarsa</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('customer_fani', 'customer123')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-[10px] font-medium transition-colors"
              title="Uji Halaman Akun Dinonaktifkan"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
              <span>Cust. Nonaktif</span>
            </button>
          </div>
        </div>

        {/* 8. Catatan kaki by DiengMedia */}
        <div className="mt-5 pt-3 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-400 font-medium">
            catatan kaki by DiengMedia
          </p>
        </div>
      </div>
    </div>
  );
};
