import { CustomerUser, SubscriptionLog, SubscriptionPackage } from '../types';
export type { CustomerUser };
import { 
  getJakartaTodayString, 
  calculateEndDate, 
  evaluateCustomerStatus, 
  calculateRenewalDates 
} from './dateUtils';

const CUSTOMERS_KEY = 'gas_prompt_builder_customers_v1';
const SUBSCRIPTION_LOGS_KEY = 'gas_prompt_builder_subscription_logs_v1';

// Seed Customers untuk pengujian instan
export const DEFAULT_CUSTOMERS: CustomerUser[] = [
  {
    id: 'cust-1',
    username: 'customer_budi',
    password: 'customer123',
    phoneNumber: '081234567891',
    package: '1 Bulan',
    startDate: getJakartaTodayString(),
    endDate: calculateEndDate(getJakartaTodayString(), '1 Bulan'),
    status: 'Aktif',
    isDeactivated: false,
    adminNotes: 'Pelanggan aktif baru - Akses penuh paket 1 bulan.',
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-03-01T08:00:00.000Z',
    createdBy: 'admin'
  },
  {
    id: 'cust-2',
    username: 'customer_dewi',
    password: 'customer123',
    phoneNumber: '081234567892',
    package: '3 Bulan',
    // Tanggal berakhir dibuat 3 hari ke depan untuk mensimulasikan status 'Akan Berakhir'
    startDate: '2026-01-15',
    endDate: (() => {
      const today = new Date();
      today.setDate(today.getDate() + 3);
      const pad = (n: number) => n.toString().padStart(2, '0');
      return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
    })(),
    status: 'Akan Berakhir',
    isDeactivated: false,
    adminNotes: 'Masa paket akan berakhir dalam 3 hari.',
    createdAt: '2026-01-15T09:30:00.000Z',
    updatedAt: '2026-01-15T09:30:00.000Z',
    createdBy: 'admin'
  },
  {
    id: 'cust-3',
    username: 'customer_eko',
    password: 'customer123',
    phoneNumber: '081234567893',
    package: '1 Bulan',
    // Tanggal berakhir dibuat 5 hari yang lalu untuk mensimulasikan status 'Kedaluwarsa'
    startDate: '2026-02-01',
    endDate: (() => {
      const today = new Date();
      today.setDate(today.getDate() - 5);
      const pad = (n: number) => n.toString().padStart(2, '0');
      return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
    })(),
    status: 'Kedaluwarsa',
    isDeactivated: false,
    adminNotes: 'Paket kedaluwarsa 5 hari lalu. Untuk menguji halaman pemberitahuan masa habis.',
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-01T10:00:00.000Z',
    createdBy: 'admin'
  },
  {
    id: 'cust-4',
    username: 'customer_fani',
    password: 'customer123',
    phoneNumber: '081234567894',
    package: '1 Tahun',
    startDate: getJakartaTodayString(),
    endDate: calculateEndDate(getJakartaTodayString(), '1 Tahun'),
    status: 'Dinonaktifkan',
    isDeactivated: true,
    adminNotes: 'Akses dicabut manual oleh Administrator untuk verifikasi administrasi.',
    createdAt: '2026-02-10T14:15:00.000Z',
    updatedAt: '2026-03-05T11:00:00.000Z',
    createdBy: 'admin'
  }
];

export const DEFAULT_SUBSCRIPTION_LOGS: SubscriptionLog[] = [
  {
    id: 'sublog-1',
    customerId: 'cust-1',
    username: 'customer_budi',
    newPackage: '1 Bulan',
    startDate: getJakartaTodayString(),
    endDate: calculateEndDate(getJakartaTodayString(), '1 Bulan'),
    action: 'PENDAFTARAN',
    changedAt: new Date().toISOString(),
    changedBy: 'admin',
    notes: 'Pendaftaran akun customer baru paket 1 bulan.'
  },
  {
    id: 'sublog-2',
    customerId: 'cust-4',
    username: 'customer_fani',
    newPackage: '1 Tahun',
    startDate: getJakartaTodayString(),
    endDate: calculateEndDate(getJakartaTodayString(), '1 Tahun'),
    action: 'NONAKTIF',
    changedAt: new Date().toISOString(),
    changedBy: 'admin',
    notes: 'Akses dinonaktifkan sementara oleh Administrator.'
  }
];

/**
 * Mendapatkan daftar seluruh customer dengan evaluasi status masa akses terkini
 */
export function getCustomers(): CustomerUser[] {
  try {
    const raw = localStorage.getItem(CUSTOMERS_KEY);
    let list: CustomerUser[] = [];
    if (!raw) {
      list = DEFAULT_CUSTOMERS;
      saveCustomers(list);
    } else {
      list = JSON.parse(raw);
      if (!Array.isArray(list) || list.length === 0) {
        list = DEFAULT_CUSTOMERS;
        saveCustomers(list);
      }
    }

    // Selalu perbarui status akses secara realtime berdasarkan waktu saat ini
    return list.map(c => {
      const computedStatus = evaluateCustomerStatus({
        endDate: c.endDate,
        isDeactivated: c.isDeactivated
      });
      return { ...c, status: computedStatus };
    });
  } catch (e) {
    console.error('Error reading customers from localStorage:', e);
    return DEFAULT_CUSTOMERS;
  }
}

/**
 * Menyimpan daftar customer ke localStorage
 */
export function saveCustomers(customers: CustomerUser[]): void {
  try {
    localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
  } catch (e) {
    console.error('Error saving customers to localStorage:', e);
  }
}

/**
 * Mendapatkan riwayat perpanjangan paket
 */
export function getSubscriptionLogs(): SubscriptionLog[] {
  try {
    const raw = localStorage.getItem(SUBSCRIPTION_LOGS_KEY);
    if (!raw) {
      localStorage.setItem(SUBSCRIPTION_LOGS_KEY, JSON.stringify(DEFAULT_SUBSCRIPTION_LOGS));
      return DEFAULT_SUBSCRIPTION_LOGS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_SUBSCRIPTION_LOGS;
  } catch (e) {
    console.error('Error reading subscription logs:', e);
    return DEFAULT_SUBSCRIPTION_LOGS;
  }
}

/**
 * Menambahkan riwayat perpanjangan paket
 */
export function addSubscriptionLog(log: SubscriptionLog): void {
  try {
    const logs = getSubscriptionLogs();
    logs.unshift(log);
    localStorage.setItem(SUBSCRIPTION_LOGS_KEY, JSON.stringify(logs));
  } catch (e) {
    console.error('Error adding subscription log:', e);
  }
}

/**
 * Menambah customer baru
 */
export function addCustomer(data: {
  username: string;
  password: string;
  phoneNumber: string;
  package: SubscriptionPackage;
  startDate?: string;
  adminNotes?: string;
}, adminUsername: string = 'admin'): { success: boolean; customer?: CustomerUser; message?: string } {
  const customers = getCustomers();
  const cleanUsername = data.username.trim().toLowerCase();

  // Validasi unik
  if (customers.some(c => c.username.toLowerCase() === cleanUsername)) {
    return { success: false, message: `Username "${data.username}" sudah digunakan oleh customer lain.` };
  }

  if (!cleanUsername) {
    return { success: false, message: 'Username wajib diisi.' };
  }

  if (!data.password.trim()) {
    return { success: false, message: 'Kata sandi wajib diisi.' };
  }

  if (!data.phoneNumber.trim()) {
    return { success: false, message: 'Nomor WhatsApp wajib diisi.' };
  }

  const startDate = data.startDate || getJakartaTodayString();
  const endDate = calculateEndDate(startDate, data.package);
  const nowIso = new Date().toISOString();

  const newCust: CustomerUser = {
    id: 'cust-' + Date.now(),
    username: cleanUsername,
    password: data.password.trim(),
    phoneNumber: data.phoneNumber.trim(),
    package: data.package,
    startDate,
    endDate,
    status: 'Aktif',
    isDeactivated: false,
    adminNotes: data.adminNotes?.trim() || '',
    createdAt: nowIso,
    updatedAt: nowIso,
    createdBy: adminUsername
  };

  const updated = [newCust, ...customers];
  saveCustomers(updated);

  // Catat ke riwayat berlangganan
  addSubscriptionLog({
    id: 'sublog-' + Date.now(),
    customerId: newCust.id,
    username: newCust.username,
    newPackage: newCust.package,
    startDate: newCust.startDate,
    endDate: newCust.endDate,
    action: 'PENDAFTARAN',
    changedAt: nowIso,
    changedBy: adminUsername,
    notes: 'Pendaftaran customer baru.'
  });

  return { success: true, customer: newCust };
}

/**
 * Memperbarui data customer (edit)
 */
export function updateCustomer(
  id: string,
  data: {
    username?: string;
    phoneNumber?: string;
    package?: SubscriptionPackage;
    startDate?: string;
    endDate?: string;
    adminNotes?: string;
  },
  adminUsername: string = 'admin'
): { success: boolean; customer?: CustomerUser; message?: string } {
  const customers = getCustomers();
  const existing = customers.find(c => c.id === id);
  if (!existing) {
    return { success: false, message: 'Customer tidak ditemukan.' };
  }

  if (data.username && data.username.trim().toLowerCase() !== existing.username.toLowerCase()) {
    const cleanUsername = data.username.trim().toLowerCase();
    if (customers.some(c => c.id !== id && c.username.toLowerCase() === cleanUsername)) {
      return { success: false, message: `Username "${data.username}" sudah digunakan oleh akun lain.` };
    }
  }

  const updatedList = customers.map(c => {
    if (c.id === id) {
      const nowIso = new Date().toISOString();
      const newPackage = data.package || c.package;
      const newStartDate = data.startDate || c.startDate;
      const newEndDate = data.endDate || (data.package || data.startDate ? calculateEndDate(newStartDate, newPackage) : c.endDate);

      return {
        ...c,
        username: data.username ? data.username.trim().toLowerCase() : c.username,
        phoneNumber: data.phoneNumber !== undefined ? data.phoneNumber.trim() : c.phoneNumber,
        package: newPackage,
        startDate: newStartDate,
        endDate: newEndDate,
        adminNotes: data.adminNotes !== undefined ? data.adminNotes.trim() : c.adminNotes,
        updatedAt: nowIso
      };
    }
    return c;
  });

  saveCustomers(updatedList);
  const updatedCust = updatedList.find(c => c.id === id);

  addSubscriptionLog({
    id: 'sublog-' + Date.now(),
    customerId: id,
    username: updatedCust?.username || existing.username,
    oldPackage: existing.package,
    newPackage: updatedCust?.package || existing.package,
    startDate: updatedCust?.startDate || existing.startDate,
    endDate: updatedCust?.endDate || existing.endDate,
    action: 'EDIT_DATA',
    changedAt: new Date().toISOString(),
    changedBy: adminUsername,
    notes: 'Perubahan data customer oleh Administrator.'
  });

  return { success: true, customer: updatedCust };
}

/**
 * Perpanjangan Paket Customer oleh Administrator:
 * - Jika masih aktif: perpanjangan diakumulasikan dari tanggal berakhir sebelumnya
 * - Jika sudah kedaluwarsa: perpanjangan dimulai dari tanggal aktivasi ulang (hari ini atau dipilih)
 * - Jika dinonaktifkan: tidak otomatis mengaktifkan tanpa konfirmasi jelas
 * - Menghidupkan kembali akun yang kedaluwarsa
 */
export function renewCustomerSubscription(
  id: string,
  newPackage: SubscriptionPackage,
  adminUsername: string = 'admin',
  customStartDate?: string
): { success: boolean; customer?: CustomerUser; message?: string } {
  const customers = getCustomers();
  const existing = customers.find(c => c.id === id);
  if (!existing) {
    return { success: false, message: 'Customer tidak ditemukan.' };
  }

  const isExpired = existing.status === 'Kedaluwarsa';
  const { newStartDate, newEndDate } = calculateRenewalDates(
    existing.endDate,
    isExpired,
    newPackage,
    customStartDate
  );

  const nowIso = new Date().toISOString();

  const updatedList = customers.map(c => {
    if (c.id === id) {
      return {
        ...c,
        package: newPackage,
        startDate: newStartDate,
        endDate: newEndDate,
        // Jika sebelumnya kedaluwarsa dan tidak sengaja dinonaktifkan manual, aktifkan kembali
        isDeactivated: c.isDeactivated, // Tetap pertahankan status jika memang sengaja dinonaktifkan manual
        status: evaluateCustomerStatus({ endDate: newEndDate, isDeactivated: c.isDeactivated }),
        updatedAt: nowIso
      };
    }
    return c;
  });

  saveCustomers(updatedList);
  const updatedCust = updatedList.find(c => c.id === id);

  // Catat riwayat perpanjangan
  addSubscriptionLog({
    id: 'sublog-' + Date.now(),
    customerId: id,
    username: existing.username,
    oldPackage: existing.package,
    newPackage,
    startDate: newStartDate,
    endDate: newEndDate,
    action: 'PERPANJANG',
    changedAt: nowIso,
    changedBy: adminUsername,
    notes: `Perpanjangan paket ke ${newPackage}. Masa berlaku baru: ${newStartDate} s/d ${newEndDate}.`
  });

  return { success: true, customer: updatedCust };
}

/**
 * Mengubah status aktif / nonaktif manual customer
 */
export function toggleCustomerActivation(
  id: string,
  adminUsername: string = 'admin'
): { success: boolean; customer?: CustomerUser; message?: string } {
  const customers = getCustomers();
  const existing = customers.find(c => c.id === id);
  if (!existing) {
    return { success: false, message: 'Customer tidak ditemukan.' };
  }

  const newDeactivatedState = !existing.isDeactivated;
  const nowIso = new Date().toISOString();

  const updatedList = customers.map(c => {
    if (c.id === id) {
      return {
        ...c,
        isDeactivated: newDeactivatedState,
        status: evaluateCustomerStatus({ endDate: c.endDate, isDeactivated: newDeactivatedState }),
        updatedAt: nowIso
      };
    }
    return c;
  });

  saveCustomers(updatedList);
  const updatedCust = updatedList.find(c => c.id === id);

  addSubscriptionLog({
    id: 'sublog-' + Date.now(),
    customerId: id,
    username: existing.username,
    newPackage: existing.package,
    startDate: existing.startDate,
    endDate: existing.endDate,
    action: newDeactivatedState ? 'NONAKTIF' : 'AKTIVASI',
    changedAt: nowIso,
    changedBy: adminUsername,
    notes: newDeactivatedState ? 'Akses customer dinonaktifkan manual oleh Admin.' : 'Akses customer diaktifkan kembali oleh Admin.'
  });

  return { 
    success: true, 
    customer: updatedCust,
    message: newDeactivatedState ? 'Akses customer berhasil dinonaktifkan.' : 'Akses customer berhasil diaktifkan kembali.'
  };
}

/**
 * Reset kata sandi customer dengan password acak aman atau password yang ditentukan
 */
export function resetCustomerPassword(
  id: string,
  newPassword?: string,
  adminUsername: string = 'admin'
): { success: boolean; newPassword?: string; message?: string } {
  const customers = getCustomers();
  const existing = customers.find(c => c.id === id);
  if (!existing) {
    return { success: false, message: 'Customer tidak ditemukan.' };
  }

  // Jika password tidak disediakan, buatkan password acak 8 karakter yang mudah dibaca
  const finalPassword = newPassword?.trim() || ('cust' + Math.floor(100000 + Math.random() * 900000));

  const updatedList = customers.map(c => {
    if (c.id === id) {
      return {
        ...c,
        password: finalPassword,
        updatedAt: new Date().toISOString()
      };
    }
    return c;
  });

  saveCustomers(updatedList);

  addSubscriptionLog({
    id: 'sublog-' + Date.now(),
    customerId: id,
    username: existing.username,
    newPackage: existing.package,
    startDate: existing.startDate,
    endDate: existing.endDate,
    action: 'RESET_PASSWORD',
    changedAt: new Date().toISOString(),
    changedBy: adminUsername,
    notes: 'Reset kata sandi customer oleh Administrator.'
  });

  return { 
    success: true, 
    newPassword: finalPassword, 
    message: 'Kata sandi customer berhasil direset.' 
  };
}

/**
 * Menghapus customer
 */
export function deleteCustomer(
  id: string,
  adminUsername: string = 'admin'
): { success: boolean; message?: string } {
  const customers = getCustomers();
  const existing = customers.find(c => c.id === id);
  if (!existing) {
    return { success: false, message: 'Customer tidak ditemukan.' };
  }

  const updatedList = customers.filter(c => c.id !== id);
  saveCustomers(updatedList);

  addSubscriptionLog({
    id: 'sublog-' + Date.now(),
    customerId: id,
    username: existing.username,
    newPackage: existing.package,
    startDate: existing.startDate,
    endDate: existing.endDate,
    action: 'NONAKTIF',
    changedAt: new Date().toISOString(),
    changedBy: adminUsername,
    notes: `Customer "${existing.username}" dihapus dari sistem oleh Administrator.`
  });

  return { success: true, message: `Customer "${existing.username}" berhasil dihapus.` };
}
