import React, { useState } from 'react';
import { 
  History, 
  Search, 
  FileText, 
  Copy, 
  Trash2, 
  CopyPlus, 
  Download, 
  ArrowRight, 
  Clock, 
  AlertTriangle,
  Info,
  Database,
  ExternalLink,
  Check,
  User,
  ShieldCheck,
  Filter
} from 'lucide-react';
import { AppPrompt, AppUser } from '../types';

interface HistoryViewProps {
  prompts: AppPrompt[];
  currentUser: AppUser | null;
  onOpenPrompt: (prompt: AppPrompt) => void;
  onClonePrompt: (prompt: AppPrompt) => void;
  onDeletePrompt: (id: string) => void;
  onDownloadFile: (filename: string, content: string, format: 'txt' | 'md') => void;
  onShowToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  prompts,
  currentUser,
  onOpenPrompt,
  onClonePrompt,
  onDeletePrompt,
  onDownloadFile,
  onShowToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAuthorMode, setFilterAuthorMode] = useState<'all' | 'mine'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteCandidateId, setDeleteCandidateId] = useState<string | null>(null);

  const isAdmin = currentUser?.role === 'ADMIN';

  const myPrompts = currentUser 
    ? prompts.filter(p => p.authorId === currentUser.id)
    : [];

  const baseList = filterAuthorMode === 'mine' ? myPrompts : prompts;

  const filteredPrompts = baseList.filter((p) => {
    return (
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.authorName && p.authorName.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    onShowToast('Prompt berhasil disalin ke clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const confirmDelete = () => {
    if (deleteCandidateId) {
      onDeletePrompt(deleteCandidateId);
      setDeleteCandidateId(null);
      onShowToast('Prompt berhasil dihapus.', 'success');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Header Info */}
      <div className="border-b border-slate-200 pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-xs font-semibold mb-2 border border-indigo-200">
              <History className="w-3.5 h-3.5 text-indigo-600" />
              <span>Koleksi & Riwayat Prompt Terpadu</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Prompt Hasil Seluruh Pengguna
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
              Lihat, salin, dan gunakan hasil prompt yang telah dibuat oleh seluruh pengguna terdaftar pada aplikasi.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterAuthorMode('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                filterAuthorMode === 'all'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              Semua User ({prompts.length})
            </button>
            <button
              onClick={() => setFilterAuthorMode('mine')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                filterAuthorMode === 'mine'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              Milik Saya ({myPrompts.length})
            </button>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900 text-xs flex items-start gap-2.5">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Koleksi Terbuka untuk Semua Pengguna:</strong> Seluruh pengguna terdaftar dapat melihat dan menyalin spesifikasi prompt siap pakai di bawah ini. Administrator memiliki wewenang penuh untuk mengelola dan membersihkan data jika diperlukan.
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari prompt berdasarkan nama, kategori, pembuat, atau deskripsi..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
        <span className="text-xs font-semibold text-slate-700 shrink-0">
          Menampilkan: {filteredPrompts.length} Prompt
        </span>
      </div>

      {/* Prompts List */}
      <div className="space-y-3">
        {filteredPrompts.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-xs">
            Tidak ada prompt yang sesuai dengan kata kunci pencarian.
          </div>
        ) : (
          filteredPrompts.map((p) => {
            const canDelete = isAdmin || (currentUser && p.authorId === currentUser.id);

            return (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-blue-300 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {p.category}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        Versi {p.version}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        {p.databaseSchema.length} Sheet Database
                      </span>
                    </div>

                    <h2 className="text-sm sm:text-base font-bold text-slate-900">
                      {p.title}
                    </h2>
                  </div>

                  {/* Author Badge */}
                  <div className="flex items-center gap-1.5 self-start sm:self-auto text-xs bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-slate-600">Dibuat oleh:</span>
                    <strong className="text-slate-900 font-semibold truncate max-w-[150px]">
                      {p.authorName || 'Super Administrator'}
                    </strong>
                    {p.authorRole === 'ADMIN' ? (
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                        Admin
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-100 text-blue-800">
                        User
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {p.description}
                </p>

                {/* Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                  <div className="text-[11px] text-slate-600 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>Dibuat: {new Date(p.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      onClick={() => handleCopy(p.generatedPrompt, p.id)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1 font-medium transition-colors"
                    >
                      {copiedId === p.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700 font-bold">Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-slate-500" />
                          <span>Salin Prompt</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => onClonePrompt(p)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1 font-medium transition-colors"
                      title="Gunakan Sebagai Dasar Pembuatan Prompt Baru"
                    >
                      <CopyPlus className="w-3 h-3 text-purple-600" />
                      <span>Kloning</span>
                    </button>

                    <button
                      onClick={() => onDownloadFile(`${p.title}.txt`, p.generatedPrompt, 'txt')}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1 font-medium transition-colors"
                    >
                      <Download className="w-3 h-3 text-blue-600" />
                      <span>Unduh</span>
                    </button>

                    {canDelete && (
                      <button
                        onClick={() => setDeleteCandidateId(p.id)}
                        className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 flex items-center gap-1 font-medium transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Hapus</span>
                      </button>
                    )}

                    <button
                      onClick={() => onOpenPrompt(p)}
                      className="px-3 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1 font-semibold transition-colors"
                    >
                      <span>Buka Prompt</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteCandidateId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-slate-900">Konfirmasi Hapus Prompt</h3>
              <p className="text-xs text-slate-600 mt-1">
                Apakah Anda yakin ingin menghapus prompt ini? Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setDeleteCandidateId(null)}
                className="flex-1 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
