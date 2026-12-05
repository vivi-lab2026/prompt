import React, { useState, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  RotateCcw, 
  KeyRound, 
  Phone, 
  Edit3, 
  Trash2, 
  Power, 
  Eye, 
  EyeOff, 
  History, 
  MessageCircle,
  Copy,
  Check,
  ChevronRight,
  Info,
  CalendarCheck,
  RefreshCw,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { CustomerUser, SubscriptionPackage, CustomerAccessStatus, SubscriptionLog, AppUser } from '../types';
import { 
  getCustomers, 
  addCustomer, 
  updateCustomer, 
  renewCustomerSubscription, 
  toggleCustomerActivation, 
  resetCustomerPassword, 
  deleteCustomer,
  getSubscriptionLogs
} from '../utils/customerStorage';
import { 
  formatIndonesianDate, 
  calculateEndDate, 
  getJakartaTodayString, 
  calculateRemainingDays,
  calculateRenewalDates 
} from '../utils/dateUtils';

interface CustomerManagementViewProps {
  currentUser: AppUser | null;
  onShowToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const CustomerManagementView: React.FC<CustomerManagementViewProps> = ({
  currentUser,
  onShowToast
}) => {
  const [customers, setCustomers] = useState<CustomerUser[]>(() => getCustomers());
  const [subscriptionLogs, setSubscriptionLogs] = useState<SubscriptionLog[]>(() => getSubscriptionLogs());
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'logs'>('list');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPackageFilter, setSelectedPackageFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerUser | null>(null);
  const [renewingCustomer, setRenewingCustomer] = useState<CustomerUser | null>(null);
  const [resettingCustomer, setResettingCustomer] = useState<CustomerUser | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<CustomerUser | null>(null);

  // Form: Tambah Customer Baru
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPackage, setFormPackage] = useState<SubscriptionPackage>('1 Bulan');
  const [formStartDate, setFormStartDate] = useState<string>(getJakartaTodayString());
  const [formNotes, setFormNotes] = useState('');

  // Form: Edit Customer
  const [editUsername, setEditUsername] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPackage, setEditPackage] = useState<SubscriptionPackage>('1 Bulan');
  const [editStartDate, setEditStartDate] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Form: Perpanjangan Paket
  const [renewPackage, setRenewPackage] = useState<SubscriptionPackage>('1 Bulan');
  const [renewCustomStartDate, setRenewCustomStartDate] = useState('');

  // Form: Reset Password
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [generatedPasswordResult, setGeneratedPasswordResult] = useState<string | null>(null);
  const [copiedPass, setCopiedPass] = useState(false);

  // Password visibility toggle per row
  const [revealedPasswords, setRevealedPasswords] = useState<{ [id: string]: boolean }>({});

  const refreshData = () => {
    setCustomers(getCustomers());
    setSubscriptionLogs(getSubscriptionLogs());
  };

  // Preview Tanggal Berakhir untuk Form Tambah
  const computedAddEndDate = useMemo(() => {
    return calculateEndDate(formStartDate || getJakartaTodayString(), formPackage);
  }, [formStartDate, formPackage]);

  // Preview Tanggal Berakhir untuk Form Edit
  const computedEditEndDate = useMemo(() => {
    return calculateEndDate(editStartDate || getJakartaTodayString(), editPackage);
  }, [editStartDate, editPackage]);

  // Preview Tanggal Mulai & Berakhir untuk Form Perpanjangan
  const computedRenewalPreview = useMemo(() => {
    if (!renewingCustomer) return { newStartDate: '', newEndDate: '' };
    const isExpired = renewingCustomer.status === 'Kedaluwarsa';
    return calculateRenewalDates(
      renewingCustomer.endDate,
      isExpired,
      renewPackage,
      renewCustomStartDate || undefined
    );
  }, [renewingCustomer, renewPackage, renewCustomStartDate]);

  // Filtered List
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      // Search by username or WhatsApp
      const matchSearch = 
        c.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phoneNumber.includes(searchQuery);

      // Filter by package
      const matchPackage = selectedPackageFilter === 'ALL' || c.package === selectedPackageFilter;

      // Filter by status
      const matchStatus = selectedStatusFilter === 'ALL' || c.status === selectedStatusFilter;

      return matchSearch && matchPackage && matchStatus;
    });
  }, [customers, searchQuery, selectedPackageFilter, selectedStatusFilter]);

  // Summary counts
  const summaryCounts = useMemo(() => {
    const total = customers.length;
    const active = customers.filter(c => c.status === 'Aktif').length;
    const expiring = customers.filter(c => c.status === 'Akan Berakhir').length;
    const expired = customers.filter(c => c.status === 'Kedaluwarsa').length;
    const deactivated = customers.filter(c => c.status === 'Dinonaktifkan').length;
    return { total, active, expiring, expired, deactivated };
  }, [customers]);

  // Handler: Tambah Customer
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formUsername.trim()) {
      onShowToast('Username wajib diisi!', 'error');
      return;
    }
    if (!formPassword.trim()) {
      onShowToast('Kata sandi wajib dibuat!', 'error');
      return;
    }
    if (!formPhone.trim()) {
      onShowToast('Nomor WhatsApp wajib diisi!', 'error');
      return;
    }

    const res = addCustomer({
      username: formUsername,
      password: formPassword,
      phoneNumber: formPhone,
      package: formPackage,
      startDate: formStartDate,
      adminNotes: formNotes
    }, currentUser?.username || 'admin');

    if (res.success) {
      onShowToast(`Customer "${formUsername}" berhasil ditambahkan!`, 'success');
      refreshData();
      setIsAddModalOpen(false);
      // Reset form
      setFormUsername('');
      setFormPassword('');
      setFormPhone('');
      setFormPackage('1 Bulan');
      setFormStartDate(getJakartaTodayString());
      setFormNotes('');
    } else {
      onShowToast(res.message || 'Gagal menambahkan customer.', 'error');
    }
  };

  // Handler: Buka Edit Customer Modal
  const handleOpenEdit = (customer: CustomerUser) => {
    setEditingCustomer(customer);
    setEditUsername(customer.username);
    setEditPhone(customer.phoneNumber);
    setEditPackage(customer.package);
    setEditStartDate(customer.startDate);
    setEditNotes(customer.adminNotes || '');
  };

  // Handler: Submit Edit
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;

    const res = updateCustomer(editingCustomer.id, {
      username: editUsername,
      phoneNumber: editPhone,
      package: editPackage,
      startDate: editStartDate,
      adminNotes: editNotes
    }, currentUser?.username || 'admin');

    if (res.success) {
      onShowToast(`Data customer "${editUsername}" berhasil diperbarui!`, 'success');
      refreshData();
      setEditingCustomer(null);
    } else {
      onShowToast(res.message || 'Gagal memperbarui customer.', 'error');
    }
  };

  // Handler: Buka Perpanjangan Modal
  const handleOpenRenew = (customer: CustomerUser) => {
    setRenewingCustomer(customer);
    setRenewPackage(customer.package);
    setRenewCustomStartDate('');
  };

  // Handler: Submit Perpanjangan
  const handleRenewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewingCustomer) return;

    const res = renewCustomerSubscription(
      renewingCustomer.id,
      renewPackage,
      currentUser?.username || 'admin',
      renewCustomStartDate || undefined
    );

    if (res.success) {
      onShowToast(`Paket customer "${renewingCustomer.username}" berhasil diperpanjang ke ${renewPackage}!`, 'success');
      refreshData();
      setRenewingCustomer(null);
    } else {
      onShowToast(res.message || 'Gagal memperpanjang paket.', 'error');
    }
  };

  // Handler: Toggle Aktif / Nonaktif
  const handleToggleActivation = (customer: CustomerUser) => {
    const isWillDeactivate = !customer.isDeactivated;
    const confirmMsg = isWillDeactivate
      ? `Cabut akses customer "${customer.username}"? Akun akan dinonaktifkan secara manual.`
      : `Aktifkan kembali akses customer "${customer.username}"?`;

    if (!confirm(confirmMsg)) return;

    const res = toggleCustomerActivation(customer.id, currentUser?.username || 'admin');
    if (res.success) {
      onShowToast(res.message || 'Status akses berhasil diubah.', 'success');
      refreshData();
    } else {
      onShowToast(res.message || 'Gagal mengubah status akses.', 'error');
    }
  };

  // Handler: Buka Reset Password Modal
  const handleOpenReset = (customer: CustomerUser) => {
    setResettingCustomer(customer);
    setNewPasswordInput('');
    setGeneratedPasswordResult(null);
    setCopiedPass(false);
  };

  // Handler: Submit Reset Password
  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingCustomer) return;

    const res = resetCustomerPassword(
      resettingCustomer.id,
      newPasswordInput || undefined,
      currentUser?.username || 'admin'
    );

    if (res.success && res.newPassword) {
      setGeneratedPasswordResult(res.newPassword);
      onShowToast(`Kata sandi untuk "${resettingCustomer.username}" berhasil direset!`, 'success');
      refreshData();
    } else {
      onShowToast(res.message || 'Gagal mereset kata sandi.', 'error');
    }
  };

  // Handler: Hapus Customer
  const handleDeleteCustomer = (customer: CustomerUser) => {
    if (!confirm(`PERINGATAN: Yakin ingin menghapus customer "${customer.username}" secara permanen? Tindakan ini tidak dapat dibatalkan.`)) {
      return;
    }

    const res = deleteCustomer(customer.id, currentUser?.username || 'admin');
    if (res.success) {
      onShowToast(res.message || 'Customer berhasil dihapus.', 'success');
      refreshData();
      setDeletingCustomer(null);
    } else {
      onShowToast(res.message || 'Gagal menghapus customer.', 'error');
    }
  };

  // Copy text helper
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPass(true);
    onShowToast(`${label} disalin ke clipboard!`, 'success');
    setTimeout(() => setCopiedPass(false), 2000);
  };

  // Format Status Badge
  const renderStatusBadge = (status: CustomerAccessStatus, remainingDays: number) => {
    switch (status) {
      case 'Aktif':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Aktif</span>
            <span className="text-[10px] text-emerald-600 font-medium">({remainingDays} hr)</span>
          </span>
        );
      case 'Akan Berakhir':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
            <span>Akan Berakhir</span>
            <span className="text-[10px] text-amber-800 font-extrabold bg-amber-100 px-1 rounded">Sisa {remainingDays} hr</span>
          </span>
        );
      case 'Kedaluwarsa':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3 h-3 text-rose-600 shrink-0" />
            <span>Kedaluwarsa</span>
          </span>
        );
      case 'Dinonaktifkan':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
            <ShieldAlert className="w-3 h-3 text-slate-500 shrink-0" />
            <span>Dinonaktifkan</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>Manajemen User Customer</span>
                <span className="px-2 py-0.5 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-full">
                  Panel Admin
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Pengelolaan akun akses umum pelanggan, masa berlangganan otomatis, dan perpanjangan paket
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Toggle Tab List vs Log */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-medium">
            <button
              type="button"
              onClick={() => setActiveSubTab('list')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeSubTab === 'list'
                  ? 'bg-white text-slate-900 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Daftar Customer ({customers.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('logs')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeSubTab === 'logs'
                  ? 'bg-white text-slate-900 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Riwayat Perpanjangan ({subscriptionLogs.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-md shadow-blue-600/30 transition-all active:scale-98"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah User Customer</span>
          </button>
        </div>
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Customer</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{summaryCounts.total}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Semua akun terdaftar</div>
        </div>

        <div className="bg-white rounded-xl border border-emerald-200 bg-emerald-50/20 p-3.5 shadow-xs">
          <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Aktif
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-1">{summaryCounts.active}</div>
          <div className="text-[10px] text-emerald-600 mt-0.5">Masa akses berlaku</div>
        </div>

        <div className="bg-white rounded-xl border border-amber-200 bg-amber-50/20 p-3.5 shadow-xs">
          <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-600" /> Akan Berakhir
          </div>
          <div className="text-2xl font-black text-amber-700 mt-1">{summaryCounts.expiring}</div>
          <div className="text-[10px] text-amber-600 mt-0.5">Mendekati masa habis (≤ 7 hr)</div>
        </div>

        <div className="bg-white rounded-xl border border-rose-200 bg-rose-50/20 p-3.5 shadow-xs">
          <div className="text-[11px] font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1">
            <XCircle className="w-3 h-3 text-rose-600" /> Kedaluwarsa
          </div>
          <div className="text-2xl font-black text-rose-700 mt-1">{summaryCounts.expired}</div>
          <div className="text-[10px] text-rose-600 mt-0.5">Masa paket habis</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 shadow-xs">
          <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-slate-500" /> Dinonaktifkan
          </div>
          <div className="text-2xl font-black text-slate-700 mt-1">{summaryCounts.deactivated}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Dicabut manual oleh admin</div>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeSubTab === 'list' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Filter & Search Bar */}
          <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/60 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berdasarkan username atau no WhatsApp..."
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Dropdown Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-medium">Filter:</span>
              </div>

              {/* Paket Filter */}
              <select
                value={selectedPackageFilter}
                onChange={(e) => setSelectedPackageFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:border-blue-500"
              >
                <option value="ALL">Semua Paket</option>
                <option value="1 Bulan">Paket 1 Bulan</option>
                <option value="3 Bulan">Paket 3 Bulan</option>
                <option value="1 Tahun">Paket 1 Tahun</option>
              </select>

              {/* Status Filter */}
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:border-blue-500"
              >
                <option value="ALL">Semua Status</option>
                <option value="Aktif">Aktif</option>
                <option value="Akan Berakhir">Akan Berakhir</option>
                <option value="Kedaluwarsa">Kedaluwarsa</option>
                <option value="Dinonaktifkan">Dinonaktifkan</option>
              </select>
            </div>
          </div>

          {/* Desktop & Tablet Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3.5 w-12 text-center">No.</th>
                  <th className="py-3 px-3.5">Username</th>
                  <th className="py-3 px-3.5">Password</th>
                  <th className="py-3 px-3.5">Nomor WhatsApp</th>
                  <th className="py-3 px-3.5 text-center">Paket Akses</th>
                  <th className="py-3 px-3.5">Mulai Akses</th>
                  <th className="py-3 px-3.5">Berakhir</th>
                  <th className="py-3 px-3.5 text-center">Status Akses</th>
                  <th className="py-3 px-3.5 text-center w-52">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-500">
                      <div className="max-w-xs mx-auto space-y-2">
                        <Users className="w-8 h-8 text-slate-300 mx-auto" />
                        <div className="font-semibold text-slate-700">Tidak ada customer ditemukan</div>
                        <p className="text-[11px] text-slate-400">
                          {searchQuery || selectedPackageFilter !== 'ALL' || selectedStatusFilter !== 'ALL'
                            ? 'Coba ubah kata kunci pencarian atau reset filter yang dipilih.'
                            : 'Mulai dengan menambahkan User Customer baru ke dalam sistem.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((c, index) => {
                    const remainingDays = calculateRemainingDays(c.endDate);
                    const isRevealed = revealedPasswords[c.id];

                    // Format link WhatsApp
                    const cleanPhone = c.phoneNumber.replace(/[^0-9]/g, '');
                    const waNum = cleanPhone.startsWith('0') ? '62' + cleanPhone.substring(1) : cleanPhone;
                    const waLink = `https://wa.me/${waNum}?text=${encodeURIComponent(`Halo ${c.username}, konfirmasi status akses akun aplikasi Anda.`)}`;

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* 1. No */}
                        <td className="py-3 px-3.5 text-center font-medium text-slate-500">
                          {index + 1}
                        </td>

                        {/* 2. Username */}
                        <td className="py-3 px-3.5 font-semibold text-slate-900">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                              {c.username}
                            </span>
                            {c.adminNotes && (
                              <span 
                                title={c.adminNotes}
                                className="cursor-help text-slate-400 hover:text-slate-600"
                              >
                                <Info className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                        </td>

                        {/* 3. Password / Reset Password */}
                        <td className="py-3 px-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-slate-600 text-xs select-all">
                              {isRevealed ? c.password : '••••••••'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRevealedPasswords(prev => ({ ...prev, [c.id]: !isRevealed }))}
                              className="text-slate-400 hover:text-slate-700 p-1"
                              title={isRevealed ? 'Sembunyikan Kata Sandi' : 'Tampilkan Kata Sandi'}
                            >
                              {isRevealed ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenReset(c)}
                              className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-[10px] transition-colors border border-slate-200"
                              title="Reset Password Customer"
                            >
                              Reset
                            </button>
                          </div>
                        </td>

                        {/* 4. Nomor WhatsApp */}
                        <td className="py-3 px-3.5">
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-slate-700 hover:text-emerald-700 group transition-colors"
                            title="Chat via WhatsApp"
                          >
                            <Phone className="w-3 h-3 text-emerald-600 group-hover:scale-110 transition-transform" />
                            <span>{c.phoneNumber}</span>
                          </a>
                        </td>

                        {/* 5. Paket Akses */}
                        <td className="py-3 px-3.5 text-center">
                          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            c.package === '1 Tahun'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : c.package === '3 Bulan'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}>
                            {c.package}
                          </span>
                        </td>

                        {/* 6. Tanggal Mulai Akses */}
                        <td className="py-3 px-3.5 text-slate-600 font-medium">
                          {formatIndonesianDate(c.startDate)}
                        </td>

                        {/* 7. Tanggal Berakhir */}
                        <td className="py-3 px-3.5 font-medium">
                          <div className="text-slate-900 font-semibold">
                            {formatIndonesianDate(c.endDate)}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Pukul 23:59:59 WIB
                          </div>
                        </td>

                        {/* 8. Status Akses */}
                        <td className="py-3 px-3.5 text-center">
                          {renderStatusBadge(c.status, remainingDays)}
                        </td>

                        {/* 9. Aksi */}
                        <td className="py-3 px-3.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {/* Tombol Perpanjang Paket */}
                            <button
                              type="button"
                              onClick={() => handleOpenRenew(c)}
                              className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold text-[11px] flex items-center gap-1 transition-colors"
                              title="Perpanjang Masa Berlangganan"
                            >
                              <RotateCcw className="w-3 h-3 text-emerald-600" />
                              <span>Perpanjang</span>
                            </button>

                            {/* Tombol Edit Data */}
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(c)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 transition-colors"
                              title="Edit Data Customer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {/* Tombol Aktifkan / Nonaktifkan */}
                            <button
                              type="button"
                              onClick={() => handleToggleActivation(c)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                c.isDeactivated
                                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                  : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                              }`}
                              title={c.isDeactivated ? 'Aktifkan Kembali Akses' : 'Cabut/Nonaktifkan Akses'}
                            >
                              <Power className="w-3.5 h-3.5" />
                            </button>

                            {/* Tombol Hapus */}
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomer(c)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-400 transition-colors"
                              title="Hapus Customer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Riwayat Perpanjangan Paket (Audit Logs) */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-sm text-slate-900">Riwayat Perpanjangan & Aktivasi Paket</h2>
              <p className="text-xs text-slate-500">Mencatat riwayat username, paket lama, paket baru, tanggal akses, dan administrator</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Total {subscriptionLogs.length} Catatan
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3.5 w-12 text-center">No.</th>
                  <th className="py-3 px-3.5">Waktu Perubahan</th>
                  <th className="py-3 px-3.5">Username</th>
                  <th className="py-3 px-3.5">Tindakan</th>
                  <th className="py-3 px-3.5">Paket Lama</th>
                  <th className="py-3 px-3.5">Paket Baru</th>
                  <th className="py-3 px-3.5">Periode Berlaku</th>
                  <th className="py-3 px-3.5">Administrator</th>
                  <th className="py-3 px-3.5">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80">
                {subscriptionLogs.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400">
                      Belum ada riwayat perpanjangan paket tercatat.
                    </td>
                  </tr>
                ) : (
                  subscriptionLogs.map((log, idx) => (
                    <tr key={log.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3.5 text-center text-slate-400">{idx + 1}</td>
                      <td className="py-3 px-3.5 text-slate-600 font-mono text-[11px]">
                        {new Date(log.changedAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB
                      </td>
                      <td className="py-3 px-3.5 font-bold text-slate-900 font-mono">
                        {log.username}
                      </td>
                      <td className="py-3 px-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          log.action === 'PERPANJANG'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : log.action === 'PENDAFTARAN'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : log.action === 'NONAKTIF'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 text-slate-500">{log.oldPackage || '-'}</td>
                      <td className="py-3 px-3.5 font-semibold text-slate-900">{log.newPackage}</td>
                      <td className="py-3 px-3.5 text-slate-700">
                        {formatIndonesianDate(log.startDate)} s/d {formatIndonesianDate(log.endDate)}
                      </td>
                      <td className="py-3 px-3.5 text-slate-800 font-medium">
                        {log.changedBy}
                      </td>
                      <td className="py-3 px-3.5 text-slate-500 text-[11px]">
                        {log.notes || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: FORM TAMBAH USER CUSTOMER                                       */}
      {/* ========================================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 sm:p-7 relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">Tambah User Customer Baru</h3>
                  <p className="text-xs text-slate-500">Buat akun akses umum dan atur paket berlangganan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              {/* Username */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Username Customer <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                  placeholder="contoh: pt_sukses_abadi"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500 font-mono"
                  required
                />
                <span className="text-[10px] text-slate-400">Gunakan huruf kecil atau garis bawah, harus unik.</span>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kata Sandi Awal <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="Masukkan kata sandi..."
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500 font-mono"
                  required
                />
              </div>

              {/* WhatsApp */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nomor WhatsApp Customer <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="contoh: 081234567890"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500 font-mono"
                  required
                />
              </div>

              {/* Paket Akses & Tanggal Mulai */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pilihan Paket Akses <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formPackage}
                    onChange={(e) => setFormPackage(e.target.value as SubscriptionPackage)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-hidden focus:border-blue-500 font-medium"
                  >
                    <option value="1 Bulan">1 Bulan</option>
                    <option value="3 Bulan">3 Bulan</option>
                    <option value="1 Tahun">1 Tahun</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tanggal Mulai Akses
                  </label>
                  <input
                    type="date"
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-hidden focus:border-blue-500 font-medium"
                  />
                </div>
              </div>

              {/* Perhitungan Otomatis Tanggal Berakhir Preview */}
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs space-y-1">
                <div className="font-bold text-blue-900 flex items-center gap-1.5">
                  <CalendarCheck className="w-4 h-4 text-blue-600" />
                  <span>Kalkulasi Masa Berlangganan Otomatis (Asia/Jakarta):</span>
                </div>
                <div className="text-slate-700">
                  Tanggal Berakhir: <strong className="text-blue-950 font-bold">{formatIndonesianDate(computedAddEndDate)}</strong> (Pukul 23:59:59 WIB)
                </div>
                <div className="text-[11px] text-blue-700/80">
                  Dihitung otomatis: Paket {formPackage} dari tanggal {formatIndonesianDate(formStartDate)}.
                </div>
              </div>

              {/* Catatan Administrator */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catatan Administrator (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Catatan internal perihal pelanggan..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/25 transition-all"
                >
                  Simpan Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: EDIT DATA CUSTOMER                                              */}
      {/* ========================================================================= */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 sm:p-7 relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">Edit Data Customer</h3>
                  <p className="text-xs text-slate-500">Perbarui informasi akun pelanggan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-mono text-slate-900 focus:outline-hidden focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nomor WhatsApp
                </label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-mono text-slate-900 focus:outline-hidden focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Paket Akses
                  </label>
                  <select
                    value={editPackage}
                    onChange={(e) => setEditPackage(e.target.value as SubscriptionPackage)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 font-medium"
                  >
                    <option value="1 Bulan">1 Bulan</option>
                    <option value="3 Bulan">3 Bulan</option>
                    <option value="1 Tahun">1 Tahun</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tanggal Mulai Akses
                  </label>
                  <input
                    type="date"
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium text-slate-800"
                  />
                </div>
              </div>

              {/* Tanggal Berakhir Dihitung Otomatis */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="text-slate-600">
                  Tanggal Berakhir Baru: <strong className="text-slate-900">{formatIndonesianDate(computedEditEndDate)}</strong>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catatan Administrator
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCustomer(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md transition-all"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: PERPANJANGAN PAKET                                              */}
      {/* ========================================================================= */}
      {renewingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 sm:p-7 relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">Perpanjang Paket Customer</h3>
                  <p className="text-xs text-slate-500">
                    Pelanggan: <strong className="text-slate-800 font-mono">{renewingCustomer.username}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRenewingCustomer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRenewSubmit} className="space-y-4">
              {/* Info Masa Saat Ini */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Status Masa Akses Saat Ini:
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Paket Lama:</span>
                  <strong className="text-slate-900">{renewingCustomer.package}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Tanggal Berakhir Sebelumnya:</span>
                  <span className="font-semibold text-slate-800">{formatIndonesianDate(renewingCustomer.endDate)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Status Saat Ini:</span>
                  {renderStatusBadge(renewingCustomer.status, calculateRemainingDays(renewingCustomer.endDate))}
                </div>
              </div>

              {/* Pilihan Paket Baru */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Pilih Paket Perpanjangan Baru: <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['1 Bulan', '3 Bulan', '1 Tahun'] as SubscriptionPackage[]).map((pkg) => (
                    <button
                      key={pkg}
                      type="button"
                      onClick={() => setRenewPackage(pkg)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold text-center transition-all ${
                        renewPackage === pkg
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {pkg}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ketentuan Perhitungan & Pratinjau Tanggal Baru Sebelum Disimpan */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-2">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <CalendarCheck className="w-4 h-4 text-emerald-600" />
                  <span>Pratinjau Perpanjangan Masa Akses:</span>
                </div>
                <div className="space-y-1 text-slate-700">
                  <div className="flex justify-between">
                    <span>Tanggal Mulai Perpanjangan:</span>
                    <strong className="text-slate-900">{formatIndonesianDate(computedRenewalPreview.newStartDate)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Tanggal Berakhir Baru:</span>
                    <strong className="text-emerald-800 font-extrabold">{formatIndonesianDate(computedRenewalPreview.newEndDate)}</strong>
                  </div>
                </div>
                <div className="text-[11px] text-emerald-700/80 pt-1 border-t border-emerald-200">
                  {renewingCustomer.status === 'Aktif' || renewingCustomer.status === 'Akan Berakhir'
                    ? '✓ Akun masih aktif: perpanjangan diakumulasikan dari tanggal berakhir sebelumnya sehingga sisa hari tidak hilang.'
                    : '✓ Akun kedaluwarsa: perpanjangan dimulai dari tanggal aktivasi ulang (hari ini) dan akun otomatis diaktifkan kembali.'}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRenewingCustomer(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/30 transition-all flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Simpan Perpanjangan Paket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: RESET PASSWORD                                                  */}
      {/* ========================================================================= */}
      {resettingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-7 relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">Reset Password Customer</h3>
                  <p className="text-xs text-slate-500 font-mono">@{resettingCustomer.username}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResettingCustomer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {generatedPasswordResult ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <div className="font-bold text-sm text-emerald-900">Kata Sandi Berhasil Direset!</div>
                  <p className="text-xs text-emerald-700">Berikut kata sandi baru untuk customer:</p>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <span className="font-mono text-base font-extrabold text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-emerald-300 shadow-xs">
                      {generatedPasswordResult}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(generatedPasswordResult, 'Kata Sandi Baru')}
                      className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                      title="Salin Kata Sandi"
                    >
                      {copiedPass ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setResettingCustomer(null)}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800"
                >
                  Selesai
                </button>
              </div>
            ) : (
              <form onSubmit={handleResetSubmit} className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Masukkan kata sandi baru secara manual, atau kosongkan kolom di bawah untuk menghasilkan kata sandi baru otomatis secara acak.
                </p>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kata Sandi Baru (Opsional)
                  </label>
                  <input
                    type="text"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="Kosongkan untuk buat otomatis..."
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-mono placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setResettingCustomer(null)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-md transition-all"
                  >
                    Reset Password
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
