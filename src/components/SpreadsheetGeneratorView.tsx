import React, { useState } from 'react';
import { 
  TableProperties, 
  Sparkles, 
  Copy, 
  Check, 
  Code2, 
  Database, 
  Columns, 
  ArrowRight,
  RotateCcw,
  Plus
} from 'lucide-react';
import { SheetSchema } from '../types';
import { generateDatabaseSchema } from '../utils/schemaGenerator';
import { generateGasDatabaseSetupCode } from '../utils/gasCodeGenerator';

interface SpreadsheetGeneratorViewProps {
  onUseInPromptBuilder: (appName: string, description: string, features: string[]) => void;
  onShowToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const SpreadsheetGeneratorView: React.FC<SpreadsheetGeneratorViewProps> = ({
  onUseInPromptBuilder,
  onShowToast
}) => {
  const [appName, setAppName] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [dataToManage, setDataToManage] = useState('');
  const [reportsNeeded, setReportsNeeded] = useState('');
  const [userRoles, setUserRoles] = useState('Admin, Petugas, User');
  const [includeAuditLog, setIncludeAuditLog] = useState(true);
  const [includeConfigSheet, setIncludeConfigSheet] = useState(true);

  const [generatedSchemas, setGeneratedSchemas] = useState<SheetSchema[] | null>(null);
  const [gasCode, setGasCode] = useState<string>('');
  const [activeSheetIdx, setActiveSheetIdx] = useState<number>(0);
  const [isCopied, setIsCopied] = useState<string | null>(null);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shortDesc.trim() && !dataToManage.trim()) {
      onShowToast('Harap isi deskripsi singkat atau data yang ingin dikelola.', 'error');
      return;
    }

    const combinedDesc = `${shortDesc} ${dataToManage} ${reportsNeeded} ${userRoles}`;
    const features: string[] = ['Spreadsheet otomatis'];
    if (includeAuditLog) features.push('Audit log');
    if (includeConfigSheet) features.push('Pengaturan aplikasi');

    const schemas = generateDatabaseSchema({
      appName: appName || 'Aplikasi Spreadsheet GAS',
      description: combinedDesc,
      selectedFeatures: features
    });

    const code = generateGasDatabaseSetupCode(appName || 'Aplikasi Spreadsheet GAS', schemas);

    setGeneratedSchemas(schemas);
    setGasCode(code);
    setActiveSheetIdx(0);
    onShowToast(`Berhasil membuat rancangan ${schemas.length} sheet database!`, 'success');
  };

  const handleCopySchemaMarkdown = () => {
    if (!generatedSchemas) return;
    const text = generatedSchemas.map(s => {
      const colRows = s.headers.map(h => `| ${h.name} | ${h.type} | ${h.required ? 'Ya' : 'Tidak'} | ${h.sampleValue} | ${h.description} |`).join('\n');
      return `### Sheet: ${s.name}\n${s.description}\nPrimary Key: ${s.primaryKey}\n\n| Kolom | Tipe | Wajib | Contoh | Deskripsi |\n| :--- | :--- | :--- | :--- | :--- |\n${colRows}`;
    }).join('\n\n---\n\n');

    navigator.clipboard.writeText(text);
    setIsCopied('schema');
    onShowToast('Rancangan Markdown Database Berhasil Disalin', 'success');
    setTimeout(() => setIsCopied(null), 2500);
  };

  const handleCopyGasCode = () => {
    navigator.clipboard.writeText(gasCode);
    setIsCopied('gas_code');
    onShowToast('Kode Apps Script setupDatabase() Berhasil Disalin', 'success');
    setTimeout(() => setIsCopied(null), 2500);
  };

  const currentSheet = generatedSchemas ? generatedSchemas[activeSheetIdx] : null;

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Header Info */}
      <div className="border-b border-slate-200 pb-4">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-2 border border-emerald-200">
          <TableProperties className="w-3.5 h-3.5 text-emerald-600" />
          <span>Generator Skema Database Khusus</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Generator Database Google Spreadsheet Otomatis
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
          Rancang struktur tabel Google Sheets, header kolom, tipe data, relasi ID, dan skrip instalasi Google Apps Script tanpa harus membuat prompt aplikasi penuh.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form (5 columns) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">1</span>
            <span>Parameter Rancangan Database</span>
          </h2>

          <form onSubmit={handleGenerate} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Nama Aplikasi / Sistem
              </label>
              <input
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Contoh: Sistem Inventaris Alat Praktik Laboratorium"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Deskripsi Singkat Aplikasi <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="Contoh: Aplikasi pencatatan peminjaman alat laboratorium sekolah dan tracking kondisi barang..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs leading-relaxed focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Entitas Data yang Akan Dikelola
              </label>
              <input
                type="text"
                value={dataToManage}
                onChange={(e) => setDataToManage(e.target.value)}
                placeholder="Contoh: Barang, Peminjam, Mutasi, Kerusakan, Petugas"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Jenis Laporan yang Diperlukan
              </label>
              <input
                type="text"
                value={reportsNeeded}
                onChange={(e) => setReportsNeeded(e.target.value)}
                placeholder="Contoh: Rekap peminjaman bulanan, laporan barang rusak, kartu stok"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Role Pengguna Sistem
              </label>
              <input
                type="text"
                value={userRoles}
                onChange={(e) => setUserRoles(e.target.value)}
                placeholder="Admin, Kepala Lab, Guru, Siswa"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div className="pt-1 space-y-2 border-t border-slate-100">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAuditLog}
                  onChange={(e) => setIncludeAuditLog(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-slate-700 font-medium">Sertakan Sheet AUDIT_LOG (Keamanan & Jejak Aktivitas)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeConfigSheet}
                  onChange={(e) => setIncludeConfigSheet(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-slate-700 font-medium">Sertakan Sheet PENGATURAN_APLIKASI (Konfigurasi Dinamis)</span>
              </label>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-xl shadow-xs transition-colors"
              >
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>Hasilkan Rancangan Database & Script GAS</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Preview (7 columns) */}
        <div className="lg:col-span-7 space-y-4">
          {!generatedSchemas ? (
            <div className="h-full min-h-[380px] bg-slate-50 border border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                <TableProperties className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Pratinjau Database Belum Dibuat</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Isi formulir parameter di sisi kiri dan klik tombol untuk menghasilkan nama sheet, seluruh header, dan fungsi otomatis setup Google Apps Script.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Hasil Skema ({generatedSchemas.length} Sheet Ditemukan)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Struktur relasional Google Sheets siap pakai
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopySchemaMarkdown}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    {isCopied === 'schema' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>Salin Skema MD</span>
                  </button>

                  <button
                    onClick={handleCopyGasCode}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
                  >
                    {isCopied === 'gas_code' ? <Check className="w-3.5 h-3.5" /> : <Code2 className="w-3.5 h-3.5" />}
                    <span>Salin Kode GAS</span>
                  </button>
                </div>
              </div>

              {/* Sheet selector tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {generatedSchemas.map((s, idx) => (
                  <button
                    key={s.name}
                    onClick={() => setActiveSheetIdx(idx)}
                    className={`px-3 py-1.5 text-xs font-mono font-bold rounded-lg shrink-0 transition-colors ${
                      activeSheetIdx === idx
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>

              {/* Active Sheet Detail */}
              {currentSheet && (
                <div className="space-y-3">
                  <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl text-xs space-y-1">
                    <div className="font-bold text-emerald-950 flex items-center justify-between">
                      <span>Sheet: {currentSheet.name}</span>
                      <span className="font-mono text-[11px] font-normal text-emerald-800">
                        Primary Key: <strong>{currentSheet.primaryKey}</strong>
                      </span>
                    </div>
                    <div className="text-emerald-900">{currentSheet.description}</div>
                    <div className="text-[11px] text-emerald-700">Relasi: {currentSheet.relations}</div>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-72">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
                        <tr className="font-bold text-slate-700">
                          <th className="py-2 px-3">Kolom Header</th>
                          <th className="py-2 px-3">Tipe</th>
                          <th className="py-2 px-3">Wajib</th>
                          <th className="py-2 px-3">Contoh Format</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {currentSheet.headers.map((h) => (
                          <tr key={h.name} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-mono font-bold text-slate-900">{h.name}</td>
                            <td className="py-2 px-3 text-[11px] font-mono text-slate-600">{h.type}</td>
                            <td className="py-2 px-3">{h.required ? 'Ya' : 'Opsional'}</td>
                            <td className="py-2 px-3 text-slate-500 font-mono text-[11px]">{h.sampleValue}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Action to export to Prompt Builder */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Ingin membuat aplikasi penuh dari rancangan ini?
                </span>
                <button
                  onClick={() => onUseInPromptBuilder(appName, `${shortDesc} ${dataToManage}`, ['Spreadsheet otomatis', 'Audit log'])}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors"
                >
                  <span>Gunakan Pada Prompt Builder</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
