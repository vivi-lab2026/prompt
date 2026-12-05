import React, { useState } from 'react';
import { GitBranch, Sparkles, X, AlertCircle } from 'lucide-react';
import { AppPrompt } from '../types';

interface RevisionModalProps {
  prompt: AppPrompt;
  isOpen: boolean;
  onClose: () => void;
  onSubmitRevision: (instruction: string) => Promise<void>;
  isProcessing: boolean;
}

export const RevisionModal: React.FC<RevisionModalProps> = ({
  prompt,
  isOpen,
  onClose,
  onSubmitRevision,
  isProcessing
}) => {
  const [instruction, setInstruction] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instruction.trim()) {
      setError('Instruksi revisi wajib diisi.');
      return;
    }
    setError(null);
    await onSubmitRevision(instruction.trim());
    setInstruction('');
  };

  const sampleSuggestions = [
    'Tambahkan hak akses login untuk Kepala Sekolah dan Guru Piket.',
    'Tambahkan fitur cetak kartu tanda pengenal barcode dan slip kuitansi.',
    'Tambahkan lembar kerja data orang tua siswa beserta nomor WhatsApp.',
    'Tambahkan unggah foto struk/nota langsung ke folder Google Drive.',
    'Tambahkan filter tanggal pencarian bulanan pada laporan.'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-white rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
              <GitBranch className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Buat Versi Revisi Prompt</h2>
              <p className="text-[11px] text-slate-500">
                Memperbarui v{prompt.version} tanpa menghilangkan spesifikasi yang sudah ada
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Instruksi Tambahan / Perubahan Revisi <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Contoh: Tambahkan hak akses untuk guru piket, tambahkan sheet data orang tua, dan sediakan fitur cetak slip kwitansi berformat mini."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 leading-relaxed"
              required
            />
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-600 block mb-1.5">
              Contoh ide revisi cepat (klik untuk menyisipkan):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {sampleSuggestions.map((sug, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setInstruction(prev => prev ? `${prev}. ${sug}` : sug)}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] text-left transition-colors"
                >
                  + {sug}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className={`inline-flex items-center gap-1.5 px-5 py-2 font-bold text-white rounded-xl shadow-xs transition-all ${
                isProcessing
                  ? 'bg-purple-400 cursor-not-allowed'
                  : 'bg-purple-600 hover:bg-purple-700'
              }`}
            >
              {isProcessing ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Menerapkan Revisi...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                  <span>Proses Revisi ke Versi Berikutnya</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
