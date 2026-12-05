import React, { useState } from 'react';
import { 
  BookTemplate, 
  Search, 
  Sparkles, 
  Layers, 
  ArrowRight, 
  Database,
  Check,
  CheckCircle2
} from 'lucide-react';
import { PROMPT_TEMPLATES } from '../data/templates';
import { PromptTemplate } from '../types';

interface TemplatesViewProps {
  onSelectTemplate: (template: PromptTemplate, autoGenerate: boolean) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({ onSelectTemplate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  const categories = [
    'Semua',
    'Sekolah/Madrasah',
    'Absensi',
    'Keuangan',
    'Persuratan',
    'Inventaris',
    'Perpustakaan',
    'Koperasi',
    'Pendidikan',
    'Penjualan dan Kasir',
    'Desa/RT',
    'Administrasi',
    'Lainnya'
  ];

  const filteredTemplates = PROMPT_TEMPLATES.filter((tpl) => {
    const matchesSearch = 
      tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.suggestedSheets.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'Semua' || tpl.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Header Info */}
      <div className="border-b border-slate-200 pb-4">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 text-xs font-semibold mb-2 border border-purple-200">
          <BookTemplate className="w-3.5 h-3.5 text-purple-600" />
          <span>Koleksi 16 Template Siap Pakai</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Katalog Template Prompt Google Apps Script
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
          Pilih template aplikasi sebagai titik awal. Anda dapat langsung menggenerasi prompt profesional atau menyesuaikan deskripsi fitur sesuai kebutuhan khusus Anda.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari template berdasarkan nama, fungsi, atau nama sheet..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg shrink-0 transition-colors ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white font-semibold shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTemplates.map((template) => (
          <div
            key={template.id}
            className="bg-white rounded-2xl border border-slate-200 hover:border-purple-300 hover:shadow-md transition-all p-5 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded">
                  {template.category}
                </span>
                <span className="text-[11px] font-mono font-medium text-slate-700 flex items-center gap-1">
                  <Database className="w-3 h-3 text-slate-500" />
                  {template.suggestedSheets.length} Sheet
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 group-hover:text-purple-700 transition-colors">
                {template.title}
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed line-clamp-3">
                {template.description}
              </p>

              {/* Sheet preview pills */}
              <div className="mt-3 pt-3 border-t border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Rancangan Lembar Kerja:
                </span>
                <div className="flex flex-wrap gap-1">
                  {template.suggestedSheets.slice(0, 4).map((s) => (
                    <span
                      key={s}
                      className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700"
                    >
                      {s}
                    </span>
                  ))}
                  {template.suggestedSheets.length > 4 && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-purple-50 text-purple-700 font-semibold">
                      +{template.suggestedSheets.length - 4} lainnya
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
              <button
                onClick={() => onSelectTemplate(template, false)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <span>Edit di Form</span>
              </button>

              <button
                onClick={() => onSelectTemplate(template, true)}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 rounded-xl shadow-xs transition-colors shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                <span>Buat Prompt</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <BookTemplate className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-800">Tidak ada template yang cocok</h3>
          <p className="text-xs text-slate-500 mt-1">Coba gunakan kata kunci lain atau pilih kategori Semua.</p>
        </div>
      )}
    </div>
  );
};
