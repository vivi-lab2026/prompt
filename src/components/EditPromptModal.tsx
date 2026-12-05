import React, { useState } from 'react';
import { Edit3, Save, X } from 'lucide-react';

interface EditPromptModalProps {
  initialPrompt: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (editedPrompt: string) => void;
}

export const EditPromptModal: React.FC<EditPromptModalProps> = ({
  initialPrompt,
  isOpen,
  onClose,
  onSave
}) => {
  const [content, setContent] = useState(initialPrompt);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(content);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-white rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl space-y-4 flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Edit Konten Prompt</h2>
              <p className="text-[11px] text-slate-500">
                Sesuaikan teks spesifikasi langsung sebelum disalin ke AI Studio
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-96 p-4 rounded-xl border border-slate-300 font-mono text-xs text-slate-800 leading-relaxed focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none overflow-y-auto"
          />
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <span className="text-slate-500">
            {content.length.toLocaleString('id-ID')} Karakter
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-5 py-2 font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
