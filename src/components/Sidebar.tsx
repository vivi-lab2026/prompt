import React from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  BookTemplate, 
  TableProperties, 
  History, 
  Settings, 
  FileCheck, 
  FileCode2, 
  LogOut, 
  ShieldCheck, 
  UserCheck, 
  X,
  ChevronRight,
  Sparkles,
  Database,
  Users
} from 'lucide-react';
import { AppUser } from '../types';

export type ActiveTab = 'dashboard' | 'create' | 'result' | 'templates' | 'history' | 'spreadsheet' | 'settings' | 'customers';

export interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  hasActiveResult: boolean;
  historyCount: number;
  currentUser: AppUser | null;
  onLogout: () => void;
  appLogoUrl?: string;
  appName?: string;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  onOpenMigration?: () => void;
}

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  adminOnly?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  hasActiveResult,
  historyCount,
  currentUser,
  onLogout,
  appLogoUrl,
  appName,
  isMobileOpen,
  setIsMobileOpen,
  onOpenMigration
}) => {
  const isAdmin = currentUser?.role === 'ADMIN';

  const mainNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'create', label: 'Buat Prompt', icon: PlusCircle },
    ...(hasActiveResult ? [{ id: 'result' as ActiveTab, label: 'Hasil Prompt', icon: FileCheck }] : []),
    { id: 'templates', label: 'Template Prompt', icon: BookTemplate },
  ];

  const archiveNavItems: NavItem[] = [
    { 
      id: 'history', 
      label: isAdmin ? 'Riwayat Prompt' : 'Prompt Semua User', 
      icon: History, 
      badge: historyCount > 0 ? historyCount : undefined 
    },
  ];

  const adminNavItems: NavItem[] = [
    { id: 'customers', label: 'User Customer', icon: Users, adminOnly: true },
    { id: 'spreadsheet', label: 'Gen Spreadsheet', icon: TableProperties, adminOnly: true },
    { id: 'settings', label: 'Pengaturan Admin', icon: Settings, adminOnly: true },
  ];

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsMobileOpen(false);
  };

  const renderNavList = (items: NavItem[]) => {
    return items.map((item) => {
      const Icon = item.icon;
      const isActive = activeTab === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => handleSelectTab(item.id)}
          className={`w-full group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 ${
            isActive
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/30'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Icon 
              className={`w-4 h-4 shrink-0 transition-colors ${
                isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
              }`} 
            />
            <span className="truncate">{item.label}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {item.badge !== undefined && (
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                isActive 
                  ? 'bg-white/20 text-white' 
                  : 'bg-indigo-950/80 text-indigo-300 border border-indigo-700/50'
              }`}>
                {item.badge}
              </span>
            )}
            {item.adminOnly && (
              <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase ${
                isActive ? 'bg-white/20 text-white' : 'bg-amber-950/60 text-amber-300 border border-amber-800/50'
              }`}>
                Admin
              </span>
            )}
          </div>
        </button>
      );
    });
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between overflow-y-auto p-4 select-none">
      {/* Top Branding & Main Actions */}
      <div className="space-y-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
          <div 
            onClick={() => handleSelectTab('dashboard')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            {appLogoUrl ? (
              <img 
                src={appLogoUrl} 
                alt="Logo Aplikasi" 
                className="w-10 h-10 rounded-xl object-cover border border-slate-700/80 shadow-md group-hover:scale-105 transition-transform duration-200 bg-white"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform duration-200">
                <FileCode2 className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-sm tracking-tight text-white group-hover:text-blue-300 transition-colors truncate max-w-[130px]">
                  {appName || 'GAS PROMPT BUILDER AI'}
                </h1>
                <span className="px-1.5 py-0.2 text-[9px] font-bold text-blue-300 bg-blue-900/60 border border-blue-700/50 rounded">
                  v2.0
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate">
                AI Architect & Google Sheets
              </p>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Action: Buat Prompt Baru */}
        <div>
          <button
            type="button"
            onClick={() => handleSelectTab('create')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-md shadow-blue-600/30 transition-all duration-150 hover:shadow-lg active:scale-98"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Mulai Buat Prompt</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-300 ml-auto animate-pulse" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="space-y-4">
          {/* Section: Menu Utama */}
          <div className="space-y-1">
            <div className="px-2 pb-1 text-[10px] font-bold tracking-wider uppercase text-slate-400">
              Menu Utama
            </div>
            {renderNavList(mainNavItems)}
          </div>

          {/* Section: Riwayat / Koleksi */}
          <div className="space-y-1">
            <div className="px-2 pb-1 text-[10px] font-bold tracking-wider uppercase text-slate-400">
              Arsip & Database
            </div>
            {renderNavList(archiveNavItems)}
          </div>

          {/* Section: Admin Only */}
          {isAdmin && (
            <div className="space-y-1 pt-1">
              <div className="px-2 pb-1 text-[10px] font-bold tracking-wider uppercase text-amber-400/90 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-amber-400" />
                <span>Panel Administrator</span>
              </div>
              {renderNavList(adminNavItems)}
            </div>
          )}

          {/* Section: Migrasi & Clone PHP 8.4 + MySQL 8.0 */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                onOpenMigration?.();
                setIsMobileOpen(false);
              }}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-emerald-950/70 via-slate-800 to-emerald-950/70 border border-emerald-500/40 text-emerald-300 hover:border-emerald-400 hover:text-white transition-all text-xs font-semibold group cursor-pointer shadow-sm hover:shadow-emerald-900/30"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors shrink-0">
                  <Database className="w-3.5 h-3.5" />
                </div>
                <div className="text-left min-w-0">
                  <div className="truncate text-xs font-bold leading-tight">Clone PHP &amp; MySQL</div>
                  <div className="text-[10px] text-emerald-400/80 leading-tight">PIN: 654321</div>
                </div>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                PHP 8.4
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom User Card & Brand Footer */}
      <div className="pt-4 mt-6 border-t border-slate-800/80 space-y-3">
        {currentUser && (
          <div className="bg-slate-800/90 border border-slate-700/70 rounded-xl p-2.5 flex items-center justify-between gap-2 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-xs ${
                isAdmin 
                  ? 'bg-gradient-to-tr from-amber-600 to-orange-500' 
                  : currentUser.role === 'CUSTOMER'
                  ? 'bg-gradient-to-tr from-emerald-600 to-teal-500'
                  : 'bg-gradient-to-tr from-blue-600 to-indigo-500'
              }`}>
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-white text-xs truncate leading-tight">
                  {currentUser.name}
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  {isAdmin ? (
                    <span className="text-[9px] font-bold text-amber-300 flex items-center gap-0.5">
                      <ShieldCheck className="w-2.5 h-2.5" /> Administrator
                    </span>
                  ) : currentUser.role === 'CUSTOMER' ? (
                    <span className="text-[9px] font-bold text-emerald-300 flex items-center gap-0.5 truncate">
                      <Sparkles className="w-2.5 h-2.5 text-emerald-400" /> Customer ({currentUser.customerData?.package || 'Aktif'})
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold text-blue-300 flex items-center gap-0.5">
                      <UserCheck className="w-2.5 h-2.5" /> User Umum
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors shrink-0"
              title="Keluar dari Aplikasi (Logout)"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Footer Credit */}
        <div className="text-center px-2">
          <p className="text-[10px] text-slate-400 font-medium">
            by <span className="text-slate-300 font-semibold">DiengMedia</span>
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar (Sticky / Fixed Left) */}
      <aside className="hidden lg:flex flex-col w-64 xl:w-72 h-screen sticky top-0 bg-slate-900 border-r border-slate-800 shrink-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop overlay */}
          <div 
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileOpen(false)}
          />

          {/* Slide-out Drawer */}
          <div className="fixed inset-y-0 left-0 w-72 bg-slate-900 border-r border-slate-800 shadow-2xl z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
