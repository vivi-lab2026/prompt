import React from 'react';
import { 
  ClockAlert, 
  ShieldAlert, 
  MessageCircle, 
  ArrowLeft, 
  Calendar, 
  User, 
  Layers,
  Sparkles,
  FileCode2
} from 'lucide-react';
import { AppSettings, CustomerUser } from '../types';
import { formatIndonesianDate } from '../utils/dateUtils';

interface AccessNoticeViewProps {
  type: 'expired' | 'deactivated';
  customer?: CustomerUser | null;
  settings: AppSettings;
  onBackToLogin: () => void;
}

export const AccessNoticeView: React.FC<AccessNoticeViewProps> = ({
  type,
  customer,
  settings,
  onBackToLogin
}) => {
  const isExpired = type === 'expired';

  // Format link WhatsApp pemilik aplikasi
  const handleContactOwner = () => {
    const rawWa = settings.adminWhatsapp || '6281234567890';
    let cleanNumber = rawWa.replace(/[^0-9]/g, '');
    if (cleanNumber.startsWith('0')) {
      cleanNumber = '62' + cleanNumber.substring(1);
    }

    const username = customer?.username || 'pelanggan';
    const messageText = isExpired
      ? `Halo, saya pengguna aplikasi dengan username ${username}. Masa akses saya telah berakhir. Saya ingin menanyakan perpanjangan paket berlangganan.`
      : `Halo, saya pengguna aplikasi dengan username ${username}. Akun saya saat ini berstatus dinonaktifkan. Saya ingin menanyakan informasi lebih lanjut mengenai akses aplikasi.`;

    const waUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(messageText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const bgStyle: React.CSSProperties = settings.loginBackgroundUrl
    ? {
        backgroundImage: `linear-gradient(${settings.loginBackgroundOverlay || 'rgba(15, 23, 42, 0.85)'}, ${settings.loginBackgroundOverlay || 'rgba(15, 23, 42, 0.90)'}), url(${settings.loginBackgroundUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }
    : {
        backgroundImage: 'radial-gradient(circle at 50% 20%, rgba(225, 29, 72, 0.15) 0%, transparent 50%), linear-gradient(135deg, #090d16 0%, #0f172a 50%, #1e1b4b 100%)'
      };

  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 relative selection:bg-rose-500 selection:text-white"
      style={bgStyle}
    >
      {/* Container Card */}
      <div className="w-full max-w-lg bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-10 relative z-10 text-center animate-fade-in">
        
        {/* App Logo / Branding */}
        <div className="flex justify-center mb-4">
          {settings.appLogoUrl ? (
            <img 
              src={settings.appLogoUrl} 
              alt="Logo Aplikasi" 
              className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-100 shadow-md bg-white"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg">
              <FileCode2 className="w-7 h-7" />
            </div>
          )}
        </div>

        {/* Warning Icon Badge */}
        <div className="flex justify-center mb-4">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${
            isExpired 
              ? 'bg-rose-100 text-rose-600 border border-rose-200 shadow-rose-500/20' 
              : 'bg-slate-100 text-slate-700 border border-slate-300 shadow-slate-500/20'
          }`}>
            {isExpired ? (
              <ClockAlert className="w-8 h-8 animate-pulse" />
            ) : (
              <ShieldAlert className="w-8 h-8" />
            )}
          </div>
        </div>

        {/* Title */}
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight uppercase">
          {isExpired ? 'AKSES ANDA TELAH BERAKHIR' : 'AKUN ANDA DINONAKTIFKAN'}
        </h1>

        {/* Description Body */}
        <p className="text-sm text-slate-600 mt-3 leading-relaxed">
          {isExpired ? (
            <>
              Masa berlangganan akun Anda telah berakhir sehingga akses ke aplikasi untuk sementara dinonaktifkan.
              <br className="hidden sm:inline" />
              Silakan hubungi pemilik aplikasi untuk melakukan perpanjangan paket akses.
            </>
          ) : (
            <>
              Akun Anda saat ini tidak memiliki izin untuk mengakses aplikasi. Silakan hubungi pemilik aplikasi untuk mendapatkan informasi lebih lanjut.
            </>
          )}
        </p>

        {/* Customer Account Details Card */}
        {customer && (
          <div className="my-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-left space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Informasi Akun Pelanggan:
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Username:</span>
                <strong className="text-slate-900 font-mono">{customer.username}</strong>
              </div>

              <div className="flex items-center gap-2 text-slate-700">
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                <span>Paket:</span>
                <span className="font-semibold text-slate-800">{customer.package}</span>
              </div>

              <div className="flex items-center gap-2 text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Mulai Akses:</span>
                <span className="font-medium text-slate-800">{formatIndonesianDate(customer.startDate)}</span>
              </div>

              <div className="flex items-center gap-2 text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-rose-500" />
                <span>Berakhir:</span>
                <span className="font-bold text-rose-700">{formatIndonesianDate(customer.endDate)}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500">Status Akses:</span>
              <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                isExpired 
                  ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                  : 'bg-slate-200 text-slate-700 border border-slate-300'
              }`}>
                {isExpired ? 'Kedaluwarsa (Expired)' : 'Dinonaktifkan Manual'}
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3 pt-2">
          {/* Tombol: Hubungi Pemilik via WhatsApp */}
          <button
            type="button"
            onClick={handleContactOwner}
            className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Hubungi Pemilik via WhatsApp</span>
          </button>

          {/* Tombol: Kembali ke Halaman Login */}
          <button
            type="button"
            onClick={onBackToLogin}
            className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
            <span>Kembali ke Halaman Login</span>
          </button>
        </div>

        {/* Footer info */}
        <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>{settings.appName || 'GAS PROMPT BUILDER AI'} · by DiengMedia</span>
        </div>
      </div>
    </div>
  );
};
