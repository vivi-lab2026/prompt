import React, { useState } from 'react';
import { 
  Database, 
  Download, 
  FileCode, 
  KeyRound, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Copy, 
  FileCheck, 
  FolderArchive,
  ArrowRight,
  ShieldCheck,
  Server,
  Terminal,
  ExternalLink
} from 'lucide-react';
import { AppPrompt, AppSettings } from '../types';

interface MigrationDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  prompts: AppPrompt[];
  settings: AppSettings;
  onShowToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const MigrationDownloadModal: React.FC<MigrationDownloadModalProps> = ({
  isOpen,
  onClose,
  prompts,
  settings,
  onShowToast
}) => {
  const [pinInput, setPinInput] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'download' | 'preview' | 'export_sql' | 'guide'>('download');
  const [selectedFile, setSelectedFile] = useState<string>('database.sql');
  const [fileContent, setFileContent] = useState<string>('');
  const [loadingFile, setLoadingFile] = useState(false);

  if (!isOpen) return null;

  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    if (pinInput.trim() === '654321') {
      setIsVerified(true);
      onShowToast('Verifikasi PIN Berhasil! Akses paket migrasi PHP 8.4 & MySQL 8.0 dibuka.', 'success');
    } else {
      setErrorMsg('PIN Verifikasi salah! Gunakan PIN (654321) untuk verifikasi download.');
      onShowToast('PIN verifikasi salah!', 'error');
    }
  };

  const handleQuickFillPin = () => {
    setPinInput('654321');
    setErrorMsg(null);
  };

  const handleDownloadZip = () => {
    window.location.href = '/api/migration/download-zip?pin=654321';
    onShowToast('Memulai pengunduhan file app_phpsql.zip...', 'info');
  };

  const loadFilePreview = async (filePath: string) => {
    setSelectedFile(filePath);
    setLoadingFile(true);
    try {
      const res = await fetch(`/api/migration/file-content?pin=654321&path=${encodeURIComponent(filePath)}`);
      const data = await res.json();
      if (data.success && data.content) {
        setFileContent(data.content);
      } else {
        setFileContent('// Gagal memuat isi berkas: ' + (data.error || 'Unknown'));
      }
    } catch (err: any) {
      setFileContent('// Gagal memuat isi berkas: ' + err.message);
    } finally {
      setLoadingFile(false);
    }
  };

  // Generate real-time MySQL SQL INSERT dump from current active prompts
  const generateLiveSqlDump = () => {
    let sql = `-- ==============================================================================\n`;
    sql += `-- LIVE DATA EXPORT DUMP: GAS PROMPT BUILDER AI\n`;
    sql += `-- Dihasilkan pada: ${new Date().toISOString()}\n`;
    sql += `-- Target: MySQL 8.0 (InnoDB, utf8mb4_unicode_ci)\n`;
    sql += `-- ==============================================================================\n\n`;
    sql += `USE \`gas_prompt_builder\`;\n\n`;

    prompts.forEach((p, idx) => {
      const escapedTitle = p.title.replace(/'/g, "''");
      const escapedCategory = p.category.replace(/'/g, "''");
      const escapedDesc = p.description.replace(/'/g, "''");
      const escapedBackend = p.backend.replace(/'/g, "''");
      const escapedDetail = p.detailLevel.replace(/'/g, "''");
      const escapedPrompt = p.generatedPrompt.replace(/'/g, "''");
      const escapedGas = p.gasSetupCode.replace(/'/g, "''");
      const escapedFeatures = JSON.stringify(p.selectedFeatures || []).replace(/'/g, "''");
      const escapedTheme = JSON.stringify(p.colorTheme || {}).replace(/'/g, "''");
      const escapedSchema = JSON.stringify(p.databaseSchema || []).replace(/'/g, "''");
      const escapedLogs = JSON.stringify(p.changeLogs || []).replace(/'/g, "''");

      sql += `-- Record #${idx + 1}: ${p.title}\n`;
      sql += `INSERT INTO \`app_prompts\` (\n`;
      sql += `  \`prompt_code\`, \`title\`, \`category\`, \`description\`, \`backend\`, \`detail_level\`,\n`;
      sql += `  \`selected_features\`, \`color_theme\`, \`generated_prompt\`, \`database_schema\`, \`gas_setup_code\`,\n`;
      sql += `  \`version\`, \`author_name\`, \`author_role\`, \`is_public\`, \`change_logs\`, \`created_at\`\n`;
      sql += `) VALUES (\n`;
      sql += `  '${p.id || 'prompt-' + (idx + 1)}', '${escapedTitle}', '${escapedCategory}', '${escapedDesc}', '${escapedBackend}', '${escapedDetail}',\n`;
      sql += `  '${escapedFeatures}', '${escapedTheme}', '${escapedPrompt}', '${escapedSchema}', '${escapedGas}',\n`;
      sql += `  '${p.version || '1.0'}', '${p.authorName || 'User'}', '${p.authorRole || 'USER'}', 1, '${escapedLogs}', NOW()\n`;
      sql += `) ON DUPLICATE KEY UPDATE \`generated_prompt\` = VALUES(\`generated_prompt\`);\n\n`;
    });

    return sql;
  };

  const handleDownloadLiveSql = () => {
    const sql = generateLiveSqlDump();
    const blob = new Blob([sql], { type: 'text/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `export_prompts_mysql80_${Date.now()}.sql`;
    link.click();
    URL.revokeObjectURL(url);
    onShowToast('File SQL Dump berhasil diunduh!', 'success');
  };

  const copyToClipboard = (text: string, label = 'Teks') => {
    navigator.clipboard.writeText(text);
    onShowToast(`${label} berhasil disalin ke clipboard!`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] my-auto">
        
        {/* Header Modal */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
                  Migrasi &amp; Clone: PHP Native 8.4 + MySQL 8.0
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Folder: app_phpsql
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Kloning 100% fitur aplikasi lengkap dengan skema relasional MySQL 8.0 &amp; verifikasi PIN (654321)
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">

          {!isVerified ? (
            /* STEP 1: PIN VERIFICATION SCREEN */
            <div className="max-w-md mx-auto py-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 border border-amber-200 mx-auto flex items-center justify-center shadow-inner">
                <KeyRound className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-extrabold text-slate-900">Verifikasi PIN Download</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Masukkan PIN 6-digit untuk memverifikasi dan membuka sistem download paket migrasi PHP 8.4 &amp; MySQL 8.0.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center justify-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="font-medium">{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleVerify} className="space-y-4 max-w-xs mx-auto">
                <div>
                  <input 
                    type="password" 
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Masukkan PIN (654321)"
                    maxLength={10}
                    className="w-full text-center tracking-widest text-lg font-mono font-bold px-4 py-3 rounded-2xl border-2 border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all placeholder:text-slate-300"
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleQuickFillPin}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 underline underline-offset-2 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Isi PIN (654321)</span>
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verifikasi &amp; Buka Unduhan</span>
                </button>
              </form>

              <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400">
                catatan kaki by <strong>DiengMedia</strong> &bull; PIN: 654321
              </div>
            </div>
          ) : (
            /* STEP 2: UNLOCKED MIGRATION HUB */
            <div className="space-y-6">
              
              {/* Success Banner */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold">Verifikasi Berhasil! Paket Siap Diunduh</h4>
                    <p className="text-[11px] text-emerald-700">Folder target: <code className="font-mono font-bold bg-emerald-100 px-1 py-0.5 rounded">app_phpsql/</code> &bull; PHP Native 8.4 + MySQL 8.0</p>
                  </div>
                </div>
                <button
                  onClick={handleDownloadZip}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all active:scale-98"
                >
                  <Download className="w-4 h-4" />
                  <span>Download app_phpsql.zip</span>
                </button>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-2 border-b border-slate-200">
                <button
                  onClick={() => setActiveTab('download')}
                  className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'download' 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <FolderArchive className="w-4 h-4" />
                    <span>Paket Unduhan</span>
                  </span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('preview');
                    if (!fileContent) loadFilePreview('database.sql');
                  }}
                  className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'preview' 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <FileCode className="w-4 h-4" />
                    <span>Lihat Berkas PHP &amp; SQL</span>
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('export_sql')}
                  className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'export_sql' 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Database className="w-4 h-4" />
                    <span>Ekspor SQL Sesi Ini</span>
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('guide')}
                  className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'guide' 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Server className="w-4 h-4" />
                    <span>Panduan Menjalankan</span>
                  </span>
                </button>
              </div>

              {/* TAB 1: DOWNLOAD CARDS */}
              {activeTab === 'download' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Card 1: Full ZIP Package */}
                    <div className="p-5 rounded-2xl border-2 border-blue-500/30 bg-blue-50/30 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white">
                            PAKET UTAMA (LENGKAP)
                          </span>
                          <span className="text-xs font-mono text-blue-700 font-semibold">ZIP ~65 KB</span>
                        </div>
                        <h4 className="text-base font-bold text-slate-900">app_phpsql.zip</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Berisi seluruh source code PHP Native 8.4, skema database.sql, installer migrate.php, helper prompt generator, layout Tailwind &amp; Lucide, serta panduan README.md.
                        </p>
                      </div>
                      <button
                        onClick={handleDownloadZip}
                        className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                      >
                        <Download className="w-4 h-4" />
                        <span>Unduh File app_phpsql.zip</span>
                      </button>
                    </div>

                    {/* Card 2: database.sql Direct */}
                    <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            SCHEMA &amp; SEEDS
                          </span>
                          <span className="text-xs font-mono text-slate-400">MySQL 8.0</span>
                        </div>
                        <h4 className="text-base font-bold text-slate-900">database.sql</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Skema tabel InnoDB (users, app_settings, prompt_templates, app_prompts, audit_logs) beserta data awal 14 template dan akun default.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          loadFilePreview('database.sql');
                          setActiveTab('preview');
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <FileCode className="w-4 h-4" />
                        <span>Lihat &amp; Salin database.sql</span>
                      </button>
                    </div>

                  </div>

                  {/* Kredensial Bawaan Info Box */}
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs space-y-2 text-amber-900">
                    <div className="font-bold flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-700" />
                      <span>Kredensial Akun Bawaan (Default Seed) Setelah Impor:</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                      <div className="p-2 rounded-lg bg-white/80 border border-amber-200">
                        <span className="font-bold text-amber-900">Akun Super Admin:</span>
                        <div className="font-mono text-slate-700">Username: <strong>admin</strong> | Password: <strong>admin123</strong></div>
                      </div>
                      <div className="p-2 rounded-lg bg-white/80 border border-amber-200">
                        <span className="font-bold text-amber-900">Akun User Umum (Guru):</span>
                        <div className="font-mono text-slate-700">Username: <strong>guru_ahmad</strong> | Password: <strong>user123</strong></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: CODE PREVIEW */}
              {activeTab === 'preview' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {[
                        'database.sql',
                        'migrate.php',
                        'index.php',
                        'login.php',
                        'create.php',
                        'config/database.php',
                        'helpers/prompt_generator.php'
                      ].map((fp) => (
                        <button
                          key={fp}
                          onClick={() => loadFilePreview(fp)}
                          className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                            selectedFile === fp
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          {fp}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => copyToClipboard(fileContent, selectedFile)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Berkas</span>
                    </button>
                  </div>

                  <div className="relative rounded-2xl bg-slate-900 p-4 border border-slate-800 font-mono text-xs text-slate-100 max-h-96 overflow-y-auto leading-relaxed select-all">
                    {loadingFile ? (
                      <div className="py-12 text-center text-slate-400">Memuat berkas...</div>
                    ) : (
                      <pre className="whitespace-pre-wrap">{fileContent || '// Memuat berkas...'}</pre>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: EXPORT SQL DUMP */}
              {activeTab === 'export_sql' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                    <h4 className="font-bold text-slate-900 flex items-center gap-2">
                      <Database className="w-4 h-4 text-blue-600" />
                      <span>Ekspor Data Riwayat Prompt Saat Ini ke Format SQL MySQL 8.0</span>
                    </h4>
                    <p className="text-slate-600">
                      Terdapat <strong>{prompts.length} prompt</strong> yang ada di aplikasi AI Studio saat ini. Klik tombol di bawah untuk membuat file SQL INSERT pernyataan agar data dapat langsung dimasukkan ke database MySQL di server Anda.
                    </p>
                    <div className="pt-2">
                      <button
                        onClick={handleDownloadLiveSql}
                        className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer shadow-md"
                      >
                        <Download className="w-4 h-4" />
                        <span>Unduh export_prompts_mysql80.sql</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: SETUP GUIDE */}
              {activeTab === 'guide' && (
                <div className="space-y-4 text-xs">
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-blue-600" />
                      <span>3 Langkah Mudah Menjalankan di XAMPP / Laragon:</span>
                    </h4>

                    <ol className="list-decimal pl-5 space-y-2.5 text-slate-700 leading-relaxed">
                      <li>
                        <strong>Ekstrak Folder</strong>: Ekstrak arsip <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">app_phpsql.zip</code> ke folder web server Anda:
                        <ul className="list-disc pl-5 mt-1 text-slate-500 font-mono text-[11px]">
                          <li>XAMPP: C:\xampp\htdocs\app_phpsql\</li>
                          <li>Laragon: C:\laragon\www\app_phpsql\</li>
                        </ul>
                      </li>
                      <li>
                        <strong>Buka Installer Migrasi</strong>: Buka browser dan arahkan ke alamat:
                        <div className="mt-1 p-2 rounded-lg bg-slate-900 text-emerald-400 font-mono text-[11px]">
                          http://localhost/app_phpsql/migrate.php
                        </div>
                        Masukkan PIN <strong className="text-amber-300">654321</strong> dan klik <strong>Jalankan Migrasi</strong>. Database <code className="text-blue-300">gas_prompt_builder</code> dan semua tabel akan dibuat secara otomatis!
                      </li>
                      <li>
                        <strong>Login ke Aplikasi</strong>: Buka <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">http://localhost/app_phpsql/</code> dan masuk menggunakan akun admin (<code className="font-mono">admin</code> / <code className="font-mono">admin123</code>).
                      </li>
                    </ol>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Footer Modal */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>catatan kaki by <strong className="text-slate-700">DiengMedia</strong></span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
