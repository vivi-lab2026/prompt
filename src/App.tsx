import React, { useState, useEffect } from 'react';
import { 
  getPromptHistory, 
  savePromptHistory, 
  addPromptToHistory, 
  deletePromptFromHistory, 
  getSettings, 
  saveSettings,
  getCurrentUser,
  setCurrentUser as setCurrentUserStorage
} from './utils/storage';
import { generateDatabaseSchema } from './utils/schemaGenerator';
import { generateGasDatabaseSetupCode } from './utils/gasCodeGenerator';
import { synthesizeMasterPrompt } from './utils/promptSynthesizer';
import { AppPrompt, PromptTemplate, AppSettings, AppCategory, BackendChoice, DetailLevel, ColorThemeConfig, AppUser } from './types';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { Menu, FileCode2, ShieldCheck, UserCheck } from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { CreatePromptView } from './components/CreatePromptView';
import { PromptResultView } from './components/PromptResultView';
import { SpreadsheetGeneratorView } from './components/SpreadsheetGeneratorView';
import { TemplatesView } from './components/TemplatesView';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';
import { LoginView } from './components/LoginView';
import { ToastContainer, ToastMessage } from './components/Toast';
import { RevisionModal } from './components/RevisionModal';
import { EditPromptModal } from './components/EditPromptModal';
import { MigrationDownloadModal } from './components/MigrationDownloadModal';
import { CustomerManagementView } from './components/CustomerManagementView';
import { AccessNoticeView } from './components/AccessNoticeView';
import { CustomerUser } from './types';
import { getCustomers } from './utils/customerStorage';

export default function App() {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => getCurrentUser());
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [prompts, setPrompts] = useState<AppPrompt[]>([]);
  const [currentPrompt, setCurrentPrompt] = useState<AppPrompt | null>(null);
  const [settings, setAppSettings] = useState<AppSettings>(getSettings());
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRevising, setIsRevising] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  
  // Modals state
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMigrationModalOpen, setIsMigrationModalOpen] = useState(false);
  const [initialFormCategory, setInitialFormCategory] = useState<string | undefined>(undefined);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [expiredNotice, setExpiredNotice] = useState<{
    type: 'expired' | 'deactivated';
    customer?: CustomerUser;
  } | null>(null);

  // Realtime subscription & session validity check for Customer
  useEffect(() => {
    if (currentUser?.role === 'CUSTOMER') {
      const timer = setInterval(() => {
        const verified = getCurrentUser();
        if (!verified) {
          const customers = getCustomers();
          const cust = customers.find(c => c.id === currentUser.id);
          const noticeType = cust?.isDeactivated ? 'deactivated' : 'expired';
          setExpiredNotice({ type: noticeType, customer: cust });
          setCurrentUser(null);
          showToast('Masa akses akun Anda telah berakhir atau dinonaktifkan.', 'error');
        }
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [currentUser]);

  // Initialize history from localStorage
  useEffect(() => {
    const list = getPromptHistory();
    setPrompts(list);
    if (list.length > 0) {
      setCurrentPrompt(list[0]);
    }
  }, []);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const handleDismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleLogout = () => {
    setCurrentUserStorage(null);
    setCurrentUser(null);
    setActiveTab('dashboard');
    showToast('Anda telah berhasil keluar dari akun.', 'info');
  };

  // Generate a new prompt from parameters
  const handleGeneratePrompt = async (data: {
    appName: string;
    description: string;
    category: AppCategory;
    backend: BackendChoice;
    detailLevel: DetailLevel;
    features: string[];
    useAiEnhancement: boolean;
    colorTheme?: ColorThemeConfig;
  }) => {
    setIsGenerating(true);

    try {
      // 1. Generate pristine database schema
      const schemas = generateDatabaseSchema({
        appName: data.appName,
        description: data.description,
        category: data.category,
        selectedFeatures: data.features,
        namingStyle: settings.sheetNamingStyle
      });

      // 2. Generate Google Apps Script setup code
      const gasCode = generateGasDatabaseSetupCode(data.appName, schemas);

      // 3. Synthesize the master structured prompt
      let finalPromptText = synthesizeMasterPrompt({
        appName: data.appName,
        description: data.description,
        category: data.category,
        backend: data.backend,
        detailLevel: data.detailLevel,
        selectedFeatures: data.features,
        databaseSchema: schemas,
        timezone: settings.defaultTimezone,
        cssFramework: settings.preferredCssFramework,
        colorTheme: data.colorTheme
      });

      // 4. If AI enhancement is requested, attempt server-side Gemini refinement
      if (data.useAiEnhancement && settings.useGeminiAiIfAvailable) {
        try {
          const aiResponse = await fetch('/api/generate-ai-prompt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              appName: data.appName,
              description: data.description,
              category: data.category,
              backend: data.backend,
              detailLevel: data.detailLevel,
              features: data.features,
              colorTheme: data.colorTheme,
              customerUsername: currentUser?.role === 'CUSTOMER' ? currentUser.username : undefined
            })
          });

          if (aiResponse.status === 403) {
            const errData = await aiResponse.json();
            const customers = getCustomers();
            const cust = customers.find(c => c.username === currentUser?.username);
            setExpiredNotice({ type: errData.isDeactivated ? 'deactivated' : 'expired', customer: cust });
            setCurrentUser(null);
            showToast('Masa akses berlangganan Anda telah berakhir.', 'error');
            return;
          }

          if (aiResponse.ok) {
            const aiData = await aiResponse.json();
            if (aiData.success && aiData.prompt && aiData.prompt.trim().length > 100) {
              let cleanedPrompt = aiData.prompt.trim();
              
              // Ensure it starts with ## 1. PERAN AI
              if (!cleanedPrompt.startsWith('## 1. PERAN AI')) {
                const peranHeader = `## 1. PERAN AI\n\nAnda adalah Senior Full-Stack Developer, UI/UX Designer, Database Architect, dan Software Engineer profesional. Tugas Anda adalah membangun aplikasi **${data.appName || 'Aplikasi GAS'}** yang modern, lengkap, responsif, mudah digunakan, dan siap dikembangkan menjadi aplikasi operasional sungguhan.\n\nJangan hanya membuat desain atau prototype. Buat aplikasi dengan fitur yang benar-benar berfungsi, navigasi terhubung, proses pemesanan berjalan, data tersimpan, serta laporan dan struk dapat dicetak atau diunduh.\n\nBantu saya buatkan aplikasi GAS dengan detail sebagai berikut:\n\n---\n\n`;
                cleanedPrompt = peranHeader + cleanedPrompt;
              }

              finalPromptText = `${cleanedPrompt}\n\n---\n\n## KODE GOOGLE APPS SCRIPT UNTUK SETUP DATABASE OTOMATIS\n\`\`\`javascript\n${gasCode}\n\`\`\``;
            }
          }
        } catch (aiErr) {
          console.warn('Gemini server call skipped or failed, using robust synthesized master prompt:', aiErr);
        }
      }

      const now = new Date().toISOString();
      const newPrompt: AppPrompt = {
        id: 'prompt-' + Date.now(),
        title: data.appName || `Aplikasi ${data.category || 'GAS'} Baru`,
        category: data.category,
        description: data.description,
        backend: data.backend,
        detailLevel: data.detailLevel,
        selectedFeatures: data.features,
        colorTheme: data.colorTheme,
        databaseSchema: schemas,
        gasSetupCode: gasCode,
        generatedPrompt: finalPromptText,
        version: '1.0',
        createdAt: now,
        updatedAt: now,
        changeLogs: ['Inisialisasi prompt spesifikasi pertama kali.'],
        authorId: currentUser?.id || 'user-unknown',
        authorName: currentUser?.name || 'Pengguna Terdaftar',
        authorRole: currentUser?.role || 'USER',
        isPublic: true
      };

      addPromptToHistory(newPrompt);
      setPrompts(getPromptHistory());
      setCurrentPrompt(newPrompt);
      setActiveTab('result');
      showToast('Prompt profesional & skema database berhasil dibuat!', 'success');
    } catch (err: any) {
      console.error('Error generating prompt:', err);
      showToast('Terjadi kesalahan saat menyusun prompt: ' + (err?.message || 'Error tidak diketahui'), 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Revision handler: merges change instruction into current prompt without losing existing specifications
  const handleSubmitRevision = async (instruction: string) => {
    if (!currentPrompt) return;
    setIsRevising(true);

    try {
      const nextVersionNum = (parseFloat(currentPrompt.version) + 0.1).toFixed(1);
      const combinedDescription = `${currentPrompt.description}. [REVISI v${nextVersionNum}: ${instruction}]`;

      // Update schemas to include any newly requested entities
      const updatedSchemas = generateDatabaseSchema({
        appName: currentPrompt.title,
        description: combinedDescription,
        category: currentPrompt.category,
        selectedFeatures: currentPrompt.selectedFeatures,
        namingStyle: settings.sheetNamingStyle
      });

      const updatedGasCode = generateGasDatabaseSetupCode(currentPrompt.title, updatedSchemas);

      let revisedPromptText = synthesizeMasterPrompt({
        appName: currentPrompt.title,
        description: combinedDescription,
        category: currentPrompt.category,
        backend: currentPrompt.backend,
        detailLevel: currentPrompt.detailLevel,
        selectedFeatures: currentPrompt.selectedFeatures,
        databaseSchema: updatedSchemas,
        timezone: settings.defaultTimezone,
        cssFramework: settings.preferredCssFramework,
        colorTheme: currentPrompt.colorTheme
      });

      // Try AI revision if server is available
      if (settings.useGeminiAiIfAvailable) {
        try {
          const aiResponse = await fetch('/api/generate-ai-prompt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              appName: currentPrompt.title,
              description: combinedDescription,
              revisionInstruction: instruction,
              previousPrompt: currentPrompt.generatedPrompt,
              colorTheme: currentPrompt.colorTheme,
              customerUsername: currentUser?.role === 'CUSTOMER' ? currentUser.username : undefined
            })
          });

          if (aiResponse.status === 403) {
            const errData = await aiResponse.json();
            const customers = getCustomers();
            const cust = customers.find(c => c.username === currentUser?.username);
            setExpiredNotice({ type: errData.isDeactivated ? 'deactivated' : 'expired', customer: cust });
            setCurrentUser(null);
            showToast('Masa akses berlangganan Anda telah berakhir.', 'error');
            return;
          }

          if (aiResponse.ok) {
            const aiData = await aiResponse.json();
            if (aiData.success && aiData.prompt && aiData.prompt.trim().length > 100) {
              revisedPromptText = `${aiData.prompt}\n\n---\n\n## KODE GOOGLE APPS SCRIPT UNTUK SETUP DATABASE OTOMATIS\n\`\`\`javascript\n${updatedGasCode}\n\`\`\``;
            }
          }
        } catch (e) {
          console.warn('AI revision fallback to local engine:', e);
        }
      }

      const now = new Date().toISOString();
      const revisedPrompt: AppPrompt = {
        ...currentPrompt,
        description: combinedDescription,
        databaseSchema: updatedSchemas,
        gasSetupCode: updatedGasCode,
        generatedPrompt: revisedPromptText,
        version: nextVersionNum,
        updatedAt: now,
        changeLogs: [...(currentPrompt.changeLogs || []), `v${nextVersionNum}: ${instruction}`]
      };

      addPromptToHistory(revisedPrompt);
      setPrompts(getPromptHistory());
      setCurrentPrompt(revisedPrompt);
      setIsRevisionModalOpen(false);
      showToast(`Prompt berhasil diperbarui ke Versi ${nextVersionNum}!`, 'success');
    } catch (err: any) {
      console.error('Error revising prompt:', err);
      showToast('Gagal memproses revisi: ' + (err?.message || 'Error tidak diketahui'), 'error');
    } finally {
      setIsRevising(false);
    }
  };

  const handleSaveManualEdit = (editedPrompt: string) => {
    if (!currentPrompt) return;
    const now = new Date().toISOString();
    const updated = {
      ...currentPrompt,
      generatedPrompt: editedPrompt,
      updatedAt: now,
      changeLogs: [...(currentPrompt.changeLogs || []), 'Suntingan manual pada prompt.']
    };
    addPromptToHistory(updated);
    setPrompts(getPromptHistory());
    setCurrentPrompt(updated);
    showToast('Suntingan prompt manual berhasil disimpan!', 'success');
  };

  const handleDownloadFile = (filename: string, content: string, format: 'txt' | 'md') => {
    try {
      const mimeType = format === 'md' ? 'text/markdown;charset=utf-8;' : 'text/plain;charset=utf-8;';
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast(`File ${filename} berhasil diunduh.`, 'success');
    } catch (err) {
      console.error('Download error:', err);
      showToast('Gagal mengunduh file.', 'error');
    }
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
      .then(() => showToast(label, 'success'))
      .catch(() => showToast('Gagal menyalin teks ke clipboard.', 'error'));
  };

  const handleSelectTemplate = (template: PromptTemplate, autoGenerate: boolean) => {
    if (autoGenerate) {
      handleGeneratePrompt({
        appName: template.title,
        description: template.sampleDescription,
        category: template.category,
        backend: template.suggestedBackend,
        detailLevel: 'Lengkap/Profesional',
        features: template.defaultFeatures,
        useAiEnhancement: settings.useGeminiAiIfAvailable
      });
    } else {
      setInitialFormCategory(template.category);
      setActiveTab('create');
    }
  };

  const handleClonePrompt = (prompt: AppPrompt) => {
    const clone: AppPrompt = {
      ...prompt,
      id: 'prompt-' + Date.now(),
      title: `${prompt.title} (Salinan)`,
      version: '1.0',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      changeLogs: [`Salinan dari ${prompt.title} v${prompt.version}`],
      authorId: currentUser?.id,
      authorName: currentUser?.name,
      authorRole: currentUser?.role
    };
    addPromptToHistory(clone);
    setPrompts(getPromptHistory());
    setCurrentPrompt(clone);
    showToast(`Prompt "${prompt.title}" berhasil digandakan.`, 'success');
  };

  const handleDeletePrompt = (id: string) => {
    const remaining = deletePromptFromHistory(id);
    setPrompts(remaining);
    if (currentPrompt && currentPrompt.id === id) {
      setCurrentPrompt(remaining.length > 0 ? remaining[0] : null);
      if (remaining.length === 0) {
        setActiveTab('dashboard');
      }
    }
  };

  // If expired or deactivated notice is triggered, render Access Notice View
  if (expiredNotice) {
    return (
      <>
        <AccessNoticeView
          type={expiredNotice.type}
          customer={expiredNotice.customer}
          settings={settings}
          onBackToLogin={() => {
            setExpiredNotice(null);
            setCurrentUser(null);
            setActiveTab('dashboard');
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
      </>
    );
  }

  // If user is not logged in, render the dedicated Login View
  if (!currentUser) {
    return (
      <>
        <LoginView
          settings={settings}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setActiveTab('dashboard');
          }}
          onShowToast={showToast}
        />
        <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
      </>
    );
  }

  const isAdmin = currentUser.role === 'ADMIN';

  const getTabHeader = () => {
    switch (activeTab) {
      case 'dashboard':
        return { title: 'Dashboard Ringkasan', subtitle: 'Pusat statistik aktivitas, pintasan cepat, dan informasi prompt' };
      case 'create':
        return { title: 'Buat Prompt Baru', subtitle: 'Generator prompt GAS lengkap dengan relasi tabel dan arsitektur sistem' };
      case 'result':
        return { title: 'Hasil Master Prompt', subtitle: currentPrompt ? currentPrompt.title : 'Pratinjau Kode GAS & Prompt AI' };
      case 'templates':
        return { title: 'Koleksi Template Prompt', subtitle: 'Template siap pakai untuk berbagai instansi dan unit kerja' };
      case 'history':
        return { 
          title: isAdmin ? 'Riwayat Prompt Semua User' : 'Koleksi Prompt Pengguna', 
          subtitle: 'Kumpulan prompt GAS yang telah dibuat dan tersimpan' 
        };
      case 'customers':
        return { title: 'Manajemen User Customer', subtitle: 'Pengelolaan akun pelanggan, status paket, dan masa akses berlangganan' };
      case 'spreadsheet':
        return { title: 'Generator Spreadsheet & Database', subtitle: 'Konstruksi lembar kerja Google Sheets otomatis dari skema prompt' };
      case 'settings':
        return { title: 'Pengaturan Administrator', subtitle: 'Kustomisasi identitas aplikasi, logo, background login, kontak WA, dan pengguna' };
      default:
        return { title: 'GAS Prompt Builder AI', subtitle: 'Generator Prompt Google Apps Script & Sheets' };
    }
  };

  const currentTabHeader = getTabHeader();

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans flex flex-col lg:flex-row selection:bg-blue-100">
      {/* Sidebar Navigation (Desktop & Mobile Drawer) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hasActiveResult={Boolean(currentPrompt)}
        historyCount={prompts.length}
        currentUser={currentUser}
        onLogout={handleLogout}
        appLogoUrl={settings.appLogoUrl}
        appName={settings.appName}
        isMobileOpen={isMobileNavOpen}
        setIsMobileOpen={setIsMobileNavOpen}
        onOpenMigration={() => setIsMigrationModalOpen(true)}
      />

      {/* Main Content Area (Right Column) */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Mobile Top Header Bar (< lg screens) */}
        <header className="lg:hidden sticky top-0 z-20 bg-slate-900 text-white px-4 py-3 border-b border-slate-800 flex items-center justify-between shadow-sm">
          <div 
            onClick={() => { setActiveTab('dashboard'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            {settings.appLogoUrl ? (
              <img src={settings.appLogoUrl} alt="Logo" className="w-8 h-8 rounded-lg object-cover bg-white" />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white">
                <FileCode2 className="w-4 h-4" />
              </div>
            )}
            <span className="font-bold text-sm tracking-tight text-white truncate max-w-[170px]">
              {settings.appName || 'GAS PROMPT BUILDER AI'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {currentUser && (
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                isAdmin 
                  ? 'bg-amber-950/80 text-amber-300 border border-amber-700/60' 
                  : currentUser.role === 'CUSTOMER'
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/60'
                  : 'bg-blue-950/80 text-blue-300 border border-blue-700/60'
              }`}>
                {isAdmin ? 'Admin' : currentUser.role === 'CUSTOMER' ? 'Customer' : 'User'}
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Desktop Top Header Bar (Breadcrumb & User Role Context) */}
        <header className="hidden lg:flex items-center justify-between px-6 xl:px-8 py-3.5 bg-white border-b border-slate-200/90 shadow-2xs sticky top-0 z-10">
          <div>
            <h1 className="font-bold text-base text-slate-900 tracking-tight">
              {currentTabHeader.title}
            </h1>
            <p className="text-xs text-slate-500">
              {currentTabHeader.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <span className="text-slate-500">Akun:</span>
              <span className="font-semibold text-slate-800">{currentUser.name}</span>
              {isAdmin ? (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                  <ShieldCheck className="w-3 h-3" /> Administrator
                </span>
              ) : currentUser.role === 'CUSTOMER' ? (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                  <UserCheck className="w-3 h-3 text-emerald-600" /> Customer ({currentUser.customerData?.package || 'Aktif'})
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                  <UserCheck className="w-3 h-3" /> User Umum
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {activeTab === 'dashboard' && (
          <DashboardView
            prompts={prompts}
            currentUser={currentUser}
            onNavigate={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectCategory={(cat) => {
              setInitialFormCategory(cat);
              setActiveTab('create');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPrompt={(p) => {
              setCurrentPrompt(p);
              setActiveTab('result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenMigration={() => setIsMigrationModalOpen(true)}
          />
        )}

        {activeTab === 'create' && (
          <CreatePromptView
            initialCategory={initialFormCategory}
            onGenerate={handleGeneratePrompt}
            isGenerating={isGenerating}
          />
        )}

        {activeTab === 'result' && currentPrompt && (
          <PromptResultView
            prompt={currentPrompt}
            onCopyText={handleCopyText}
            onDownloadFile={handleDownloadFile}
            onSaveToHistory={(p) => {
              addPromptToHistory(p);
              showToast('Prompt berhasil disimpan ke riwayat browser.', 'success');
            }}
            onOpenEditModal={() => setIsEditModalOpen(true)}
            onOpenRevisionModal={() => setIsRevisionModalOpen(true)}
            onRegenerate={() => {
              handleGeneratePrompt({
                appName: currentPrompt.title,
                description: currentPrompt.description,
                category: currentPrompt.category as AppCategory,
                backend: currentPrompt.backend,
                detailLevel: currentPrompt.detailLevel,
                features: currentPrompt.selectedFeatures,
                useAiEnhancement: settings.useGeminiAiIfAvailable,
                colorTheme: currentPrompt.colorTheme
              });
            }}
            onDelete={() => {
              if (!isAdmin && currentPrompt.authorId !== currentUser.id) {
                showToast('Hanya Administrator atau pembuat prompt yang dapat menghapus prompt ini.', 'error');
                return;
              }
              if (confirm(`Yakin ingin menghapus prompt "${currentPrompt.title}"?`)) {
                handleDeletePrompt(currentPrompt.id);
                showToast('Prompt berhasil dihapus.', 'success');
              }
            }}
          />
        )}

        {activeTab === 'spreadsheet' && (
          isAdmin ? (
            <SpreadsheetGeneratorView
              onUseInPromptBuilder={(appName, description, features) => {
                setActiveTab('create');
                setInitialFormCategory('Administrasi');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onShowToast={showToast}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-lg mx-auto space-y-3">
              <h2 className="text-base font-bold text-slate-900">Akses Terbatas: Generator Spreadsheet</h2>
              <p className="text-xs text-slate-600">
                Fitur generator database spreadsheet mandiri hanya dapat diakses oleh Administrator. User umum dapat menggunakan fitur generator otomatis melalui menu <strong>Buat Prompt</strong>.
              </p>
              <button
                onClick={() => setActiveTab('dashboard')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl"
              >
                Kembali ke Dashboard
              </button>
            </div>
          )
        )}

        {activeTab === 'templates' && (
          <TemplatesView
            onSelectTemplate={handleSelectTemplate}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            prompts={prompts}
            currentUser={currentUser}
            onOpenPrompt={(p) => {
              setCurrentPrompt(p);
              setActiveTab('result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onClonePrompt={handleClonePrompt}
            onDeletePrompt={handleDeletePrompt}
            onDownloadFile={handleDownloadFile}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'customers' && (
          isAdmin ? (
            <CustomerManagementView
              currentUser={currentUser}
              onShowToast={showToast}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-lg mx-auto space-y-3">
              <h2 className="text-base font-bold text-slate-900">Akses Terbatas: Menu User Customer</h2>
              <p className="text-xs text-slate-600">
                Menu Manajemen User Customer hanya dapat diakses oleh Administrator dengan hak akses penuh. Akun Anda tidak memiliki izin untuk melihat menu ini.
              </p>
              <button
                onClick={() => setActiveTab('dashboard')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl"
              >
                Kembali ke Dashboard
              </button>
            </div>
          )
        )}

        {activeTab === 'settings' && (
          isAdmin ? (
            <SettingsView
              settings={settings}
              currentUser={currentUser}
              onSaveSettings={(newSettings) => {
                saveSettings(newSettings);
                setAppSettings(newSettings);
              }}
              onShowToast={showToast}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-lg mx-auto space-y-3">
              <h2 className="text-base font-bold text-slate-900">Akses Terbatas: Menu Khusus Administrator</h2>
              <p className="text-xs text-slate-600">
                Menu Pengaturan, Upload Logo, Background Login, Kontak WhatsApp, dan Manajemen Akun Pengguna hanya dapat diakses oleh Administrator.
              </p>
              <button
                onClick={() => setActiveTab('dashboard')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl"
              >
                Kembali ke Dashboard
              </button>
            </div>
          )
        )}
      </main>

      {/* Revision Modal */}
      {currentPrompt && (
        <RevisionModal
          prompt={currentPrompt}
          isOpen={isRevisionModalOpen}
          onClose={() => setIsRevisionModalOpen(false)}
          onSubmitRevision={handleSubmitRevision}
          isProcessing={isRevising}
        />
      )}

      {/* Manual Edit Modal */}
      {currentPrompt && (
        <EditPromptModal
          initialPrompt={currentPrompt.generatedPrompt}
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleSaveManualEdit}
        />
      )}

      {/* Global Interactive Toast Feedback */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      {/* Migration & Clone Modal (PIN: 654321) */}
      <MigrationDownloadModal
        isOpen={isMigrationModalOpen}
        onClose={() => setIsMigrationModalOpen(false)}
        prompts={prompts}
        settings={settings}
        onShowToast={showToast}
      />

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 mt-auto">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {settings.appLogoUrl && (
                <img src={settings.appLogoUrl} alt="Logo" className="w-4 h-4 rounded object-cover" />
              )}
              <span>{settings.appName || 'GAS PROMPT BUILDER AI'} · by DiengMedia</span>
            </div>
            <span>Masuk sebagai: <strong>{currentUser.name}</strong> ({isAdmin ? 'Administrator' : 'User Umum'})</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
