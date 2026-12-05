import { AppPrompt, AppSettings, AppUser, CustomerUser } from '../types';
import { PROMPT_TEMPLATES } from '../data/templates';
import { generateDatabaseSchema } from './schemaGenerator';
import { generateGasDatabaseSetupCode } from './gasCodeGenerator';
import { synthesizeMasterPrompt } from './promptSynthesizer';
import { getCustomers } from './customerStorage';

const HISTORY_KEY = 'gas_prompt_builder_history_v1';
const SETTINGS_KEY = 'gas_prompt_builder_settings_v1';
const USERS_KEY = 'gas_prompt_builder_users_v2';
const CURRENT_USER_KEY = 'gas_prompt_builder_current_user_v2';

export const DEFAULT_USERS: AppUser[] = [
  {
    id: 'user-admin-1',
    username: 'admin',
    name: 'Super Administrator',
    email: 'admin@gasprompt.ai',
    password: 'admin123',
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    createdAt: '2026-01-01T00:00:00.000Z',
    isActive: true
  },
  {
    id: 'user-guru-1',
    username: 'guru_ahmad',
    name: 'Ahmad Fauzi, S.Pd. (Guru)',
    email: 'ahmad@sekolah.sch.id',
    password: 'user123',
    role: 'USER',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    createdAt: '2026-02-15T00:00:00.000Z',
    isActive: true
  },
  {
    id: 'user-op-1',
    username: 'siti_operator',
    name: 'Siti Rahmawati (Operator)',
    email: 'siti@kantor.go.id',
    password: 'user123',
    role: 'USER',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
    createdAt: '2026-03-01T00:00:00.000Z',
    isActive: true
  }
];

export function getUsers(): AppUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      saveUsers(DEFAULT_USERS);
      return DEFAULT_USERS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      saveUsers(DEFAULT_USERS);
      return DEFAULT_USERS;
    }
    return parsed;
  } catch (e) {
    console.error('Error reading users from localStorage:', e);
    return DEFAULT_USERS;
  }
}

export function saveUsers(users: AppUser[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Error saving users to localStorage:', e);
  }
}

export interface LoginResult {
  success: boolean;
  user?: AppUser;
  message?: string;
  isExpired?: boolean;
  isDeactivated?: boolean;
  customer?: CustomerUser;
}

export function getCurrentUser(): AppUser | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw) as AppUser;

    // Jika user adalah CUSTOMER, lakukan verifikasi masa berlaku dan status aktif secara realtime
    if (user.role === 'CUSTOMER') {
      const customers = getCustomers();
      const verifiedCust = customers.find(c => c.id === user.id);
      if (!verifiedCust) {
        setCurrentUser(null);
        return null;
      }
      if (verifiedCust.status === 'Dinonaktifkan' || verifiedCust.isDeactivated) {
        setCurrentUser(null);
        return null;
      }
      if (verifiedCust.status === 'Kedaluwarsa') {
        setCurrentUser(null);
        return null;
      }
      // Refresh customer data di session
      const refreshedUser: AppUser = {
        ...user,
        customerData: verifiedCust
      };
      return refreshedUser;
    }

    // Verify user standard (ADMIN / USER) still exists in database
    const users = getUsers();
    const verified = users.find(u => u.id === user.id && u.isActive);
    return verified || null;
  } catch (e) {
    console.error('Error reading current user:', e);
    return null;
  }
}

export function setCurrentUser(user: AppUser | null): void {
  try {
    if (!user) {
      localStorage.removeItem(CURRENT_USER_KEY);
    } else {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    }
  } catch (e) {
    console.error('Error storing current user:', e);
  }
}

export function loginUser(usernameOrEmail: string, password: string): LoginResult {
  const trimmedKey = (usernameOrEmail || '').trim().toLowerCase();
  const trimmedPass = (password || '').trim();

  // 1. Cek Admin & User Internal terlebih dahulu
  const users = getUsers();
  const internalUser = users.find(u => 
    (u.username.toLowerCase() === trimmedKey || u.email.toLowerCase() === trimmedKey)
  );

  if (internalUser) {
    if (internalUser.password !== trimmedPass) {
      return { success: false, message: 'Kata sandi salah. Silakan coba kembali.' };
    }
    if (!internalUser.isActive) {
      return { 
        success: false, 
        isDeactivated: true,
        message: 'Akun Anda saat ini dinonaktifkan oleh Administrator.' 
      };
    }
    setCurrentUser(internalUser);
    return { success: true, user: internalUser };
  }

  // 2. Cek User Customer
  const customers = getCustomers();
  const customer = customers.find(c => c.username.toLowerCase() === trimmedKey);

  if (customer) {
    if (customer.password !== trimmedPass) {
      return { success: false, message: 'Kata sandi salah. Silakan coba kembali.' };
    }

    // Periksa status akun: Dinonaktifkan oleh Administrator
    if (customer.status === 'Dinonaktifkan' || customer.isDeactivated) {
      return {
        success: false,
        isDeactivated: true,
        customer,
        message: 'Akun Anda saat ini tidak memiliki izin untuk mengakses aplikasi. Silakan hubungi pemilik aplikasi untuk mendapatkan informasi lebih lanjut.'
      };
    }

    // Periksa status akun: Kedaluwarsa
    if (customer.status === 'Kedaluwarsa') {
      return {
        success: false,
        isExpired: true,
        customer,
        message: 'Masa berlangganan akun Anda telah berakhir sehingga akses ke aplikasi untuk sementara dinonaktifkan. Silakan hubungi pemilik aplikasi untuk melakukan perpanjangan paket akses.'
      };
    }

    // Akun Aktif / Akan Berakhir -> Izinkan masuk sebagai CUSTOMER
    const custAppUser: AppUser = {
      id: customer.id,
      username: customer.username,
      name: customer.username,
      email: `${customer.username}@customer.app`,
      password: customer.password,
      role: 'CUSTOMER',
      phoneNumber: customer.phoneNumber,
      createdAt: customer.createdAt,
      isActive: true,
      customerData: customer
    };

    setCurrentUser(custAppUser);
    return { success: true, user: custAppUser, customer };
  }

  return { success: false, message: 'Username tidak terdaftar pada sistem.' };
}

export function registerUser(userData: { name: string; username: string; email: string; password: string }): { success: boolean; user?: AppUser; message?: string } {
  const users = getUsers();
  const usernameClean = userData.username.trim().toLowerCase();
  const emailClean = userData.email.trim().toLowerCase();

  if (users.some(u => u.username.toLowerCase() === usernameClean)) {
    return { success: false, message: 'Username sudah digunakan, silakan pilih username lain.' };
  }

  if (users.some(u => u.email.toLowerCase() === emailClean)) {
    return { success: false, message: 'Email sudah terdaftar pada sistem.' };
  }

  const newUser: AppUser = {
    id: 'user-' + Date.now(),
    name: userData.name.trim(),
    username: usernameClean,
    email: emailClean,
    password: userData.password.trim(),
    role: 'USER',
    createdAt: new Date().toISOString(),
    isActive: true
  };

  const updated = [...users, newUser];
  saveUsers(updated);
  setCurrentUser(newUser);

  return { success: true, user: newUser };
}

export function updateUser(userId: string, partial: Partial<AppUser>): AppUser[] {
  const users = getUsers();
  const updated = users.map(u => u.id === userId ? { ...u, ...partial } : u);
  saveUsers(updated);
  
  // If updating currently logged in user, refresh session
  const current = getCurrentUser();
  if (current && current.id === userId) {
    const fresh = updated.find(u => u.id === userId);
    if (fresh) setCurrentUser(fresh);
  }

  return updated;
}

export function deleteUser(userId: string): AppUser[] {
  const users = getUsers();
  // Protect default admin from deletion
  if (userId === 'user-admin-1') return users;
  const updated = users.filter(u => u.id !== userId);
  saveUsers(updated);
  return updated;
}

export const DEFAULT_SETTINGS: AppSettings = {
  appName: 'GAS PROMPT BUILDER AI',
  authorName: 'Pengembang GAS',
  organizationName: 'DiengMedia',
  defaultTimezone: 'Asia/Jakarta',
  preferredCssFramework: 'Bootstrap 5 CDN',
  defaultDetailLevel: 'Lengkap/Profesional',
  exportFormat: 'markdown',
  sheetNamingStyle: 'UPPERCASE',
  useGeminiAiIfAvailable: true,
  appLogoUrl: '',
  loginBackgroundUrl: '',
  loginBackgroundOverlay: 'rgba(15, 23, 42, 0.75)',
  adminWhatsapp: '6281234567890',
  whatsappMessageTemplate: 'Halo Admin, saya ingin mendaftar akun baru untuk aplikasi GAS Prompt Builder AI. Mohon bantuannya untuk pembuatan username dan kata sandi. Terima kasih!'
};

export function getSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Error reading settings:', e);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving settings:', e);
  }
}

function createSeedPrompts(): AppPrompt[] {
  // Seed with Flagship Web Portal Sekolah (SMAN 1 UNGGULAN), Tabungan Siswa, and Absensi
  const webTpl = PROMPT_TEMPLATES.find(t => t.id === 'tpl-web-portal-sekolah-unggulan') || PROMPT_TEMPLATES[0];
  const tabunganTpl = PROMPT_TEMPLATES.find(t => t.id === 'tpl-tabungan-siswa')!;

  const webSchema = generateDatabaseSchema({
    appName: 'Portal Web SMAN 1 Unggulan & Panel Admin',
    description: webTpl.sampleDescription,
    category: webTpl.category,
    selectedFeatures: webTpl.defaultFeatures
  });
  const webPrompt = synthesizeMasterPrompt({
    appName: 'Portal Web SMAN 1 Unggulan & Panel Admin',
    description: webTpl.sampleDescription,
    category: webTpl.category,
    backend: webTpl.suggestedBackend,
    detailLevel: 'Lengkap/Profesional',
    selectedFeatures: webTpl.defaultFeatures,
    databaseSchema: webSchema
  });

  const tabunganSchema = generateDatabaseSchema({
    appName: 'Aplikasi Tabungan Siswa Madrasah',
    description: tabunganTpl.sampleDescription,
    category: tabunganTpl.category,
    selectedFeatures: tabunganTpl.defaultFeatures
  });
  const tabunganPrompt = synthesizeMasterPrompt({
    appName: 'Aplikasi Tabungan Siswa Madrasah',
    description: tabunganTpl.sampleDescription,
    category: tabunganTpl.category,
    backend: tabunganTpl.suggestedBackend,
    detailLevel: 'Lengkap/Profesional',
    selectedFeatures: tabunganTpl.defaultFeatures,
    databaseSchema: tabunganSchema
  });

  const now = new Date().toISOString();

  return [
    {
      id: 'prompt-seed-sman1-unggulan',
      title: 'Portal Web SMAN 1 Unggulan & Panel Admin',
      category: 'Sekolah/Madrasah',
      description: webTpl.sampleDescription,
      backend: webTpl.suggestedBackend,
      detailLevel: 'Lengkap/Profesional',
      selectedFeatures: webTpl.defaultFeatures,
      databaseSchema: webSchema,
      gasSetupCode: generateGasDatabaseSetupCode('Portal Web SMAN 1 Unggulan & Panel Admin', webSchema),
      generatedPrompt: webPrompt,
      version: '1.0',
      createdAt: now,
      updatedAt: now,
      changeLogs: ['Inisialisasi prompt: Arsitektur ganda portal publik + 15 menu admin panel terpadu.'],
      authorId: 'user-admin-1',
      authorName: 'Super Administrator',
      authorRole: 'ADMIN',
      isPublic: true
    },
    {
      id: 'prompt-seed-tabungan',
      title: 'Aplikasi Tabungan Siswa Madrasah',
      category: 'Keuangan',
      description: tabunganTpl.sampleDescription,
      backend: tabunganTpl.suggestedBackend,
      detailLevel: 'Lengkap/Profesional',
      selectedFeatures: tabunganTpl.defaultFeatures,
      databaseSchema: tabunganSchema,
      gasSetupCode: generateGasDatabaseSetupCode('Aplikasi Tabungan Siswa Madrasah', tabunganSchema),
      generatedPrompt: tabunganPrompt,
      version: '1.0',
      createdAt: now,
      updatedAt: now,
      changeLogs: ['Inisialisasi prompt awal: Manajemen tabungan siswa & setup spreadsheet otomatis.'],
      authorId: 'user-guru-1',
      authorName: 'Ahmad Fauzi, S.Pd. (Guru)',
      authorRole: 'USER',
      isPublic: true
    }
  ];
}

export function getPromptHistory(): AppPrompt[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) {
      const seeds = createSeedPrompts();
      savePromptHistory(seeds);
      return seeds;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeds = createSeedPrompts();
      savePromptHistory(seeds);
      return seeds;
    }

    // Auto-clean any legacy instruction headers from prompts
    let modified = false;
    const cleaned = parsed.map((item: AppPrompt) => {
      if (item && item.generatedPrompt) {
        let text = item.generatedPrompt;
        if (text.includes('> **PETUNJUK PENGGUNAAN') || text.startsWith('# PROMPT SPESIFIKASI')) {
          // Remove everything up to and including the first --- before BAGIAN I or PERAN AI
          const splitIdx = text.indexOf('## BAGIAN I:');
          if (splitIdx !== -1) {
            const roleHeader = `## 1. PERAN AI\n\nAnda adalah Senior Full-Stack Developer, UI/UX Designer, Database Architect, dan Software Engineer profesional. Tugas Anda adalah membangun aplikasi **${item.title}** yang modern, lengkap, responsif, mudah digunakan, dan siap dikembangkan menjadi aplikasi operasional sungguhan.\n\nJangan hanya membuat desain atau prototype. Buat aplikasi dengan fitur yang benar-benar berfungsi, navigasi terhubung, proses pemesanan dan operasional berjalan, data tersimpan, serta laporan dan struk dapat dicetak atau diunduh.\n\nBantu saya buatkan:\n\n---\n\n`;
            text = roleHeader + text.substring(splitIdx);
            modified = true;
          }
        }
        return { ...item, generatedPrompt: text };
      }
      return item;
    });

    if (modified) {
      savePromptHistory(cleaned);
    }

    return cleaned;
  } catch (e) {
    console.error('Error reading history from localStorage:', e);
    return createSeedPrompts();
  }
}

export function savePromptHistory(list: AppPrompt[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Error writing history to localStorage:', e);
  }
}

export function addPromptToHistory(prompt: AppPrompt): void {
  const history = getPromptHistory();
  const existingIdx = history.findIndex(p => p.id === prompt.id);
  if (existingIdx >= 0) {
    history[existingIdx] = prompt;
  } else {
    history.unshift(prompt);
  }
  savePromptHistory(history);
}

export function deletePromptFromHistory(id: string): AppPrompt[] {
  const history = getPromptHistory();
  const updated = history.filter(p => p.id !== id);
  savePromptHistory(updated);
  return updated;
}

export function getPromptById(id: string): AppPrompt | undefined {
  const history = getPromptHistory();
  return history.find(p => p.id === id);
}
