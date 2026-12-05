export type DetailLevel = 'Sederhana' | 'Menengah' | 'Lengkap/Profesional';

export type BackendChoice = 
  | 'Google Apps Script dan Google Sheets'
  | 'Google Apps Script dan Google Sheets + Google Drive'
  | 'Google Apps Script + integrasi API eksternal'
  | 'Otomatis sesuai kebutuhan';

export type UserRole = 'ADMIN' | 'USER' | 'CUSTOMER';

export type SubscriptionPackage = '1 Bulan' | '3 Bulan' | '1 Tahun';

export type CustomerAccessStatus = 'Aktif' | 'Akan Berakhir' | 'Kedaluwarsa' | 'Dinonaktifkan';

export interface CustomerUser {
  id: string;
  username: string;
  password: string; // Hash / secure representation
  phoneNumber: string; // Nomor WhatsApp
  package: SubscriptionPackage;
  startDate: string; // YYYY-MM-DD (Asia/Jakarta)
  endDate: string; // YYYY-MM-DD (Asia/Jakarta)
  status: CustomerAccessStatus;
  isDeactivated?: boolean; // Dicabut manual oleh Administrator
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface SubscriptionLog {
  id: string;
  customerId: string;
  username: string;
  oldPackage?: SubscriptionPackage;
  newPackage: SubscriptionPackage;
  startDate: string;
  endDate: string;
  action: 'PENDAFTARAN' | 'PERPANJANG' | 'AKTIVASI' | 'NONAKTIF' | 'RESET_PASSWORD' | 'EDIT_DATA';
  changedAt: string;
  changedBy: string;
  notes?: string;
}

export interface AppUser {
  id: string;
  username: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
  isActive: boolean;
  phoneNumber?: string;
  customerData?: CustomerUser;
}

export type AppCategory =
  | 'Sekolah/Madrasah'
  | 'Administrasi'
  | 'Keuangan'
  | 'Absensi'
  | 'Persuratan'
  | 'Inventaris'
  | 'Perpustakaan'
  | 'Koperasi'
  | 'Usaha'
  | 'Desa/RT'
  | 'Pendidikan'
  | 'Penjualan dan Kasir'
  | 'Sistem Informasi'
  | 'Lainnya'
  | 'Otomatis';

export type ColumnDataType = 
  | 'STRING' 
  | 'NUMBER' 
  | 'DATE' 
  | 'DATETIME' 
  | 'BOOLEAN' 
  | 'CURRENCY' 
  | 'ENUM' 
  | 'URL'
  | 'TEXTAREA';

export interface ColumnHeader {
  name: string;
  type: ColumnDataType;
  required: boolean;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
  foreignSheet?: string;
  description: string;
  sampleValue: string;
  validationRule?: string;
}

export interface SheetSchema {
  name: string;
  description: string;
  primaryKey: string;
  relations: string;
  notes: string;
  headers: ColumnHeader[];
}

export interface ColorThemeConfig {
  sidebarColor?: string;
  mainPageColor?: string;
  cardColor?: string;
  accentColor?: string;
  presetName?: string;
  customNotes?: string;
}

export interface AppPrompt {
  id: string;
  title: string;
  category: AppCategory | string;
  description: string;
  backend: BackendChoice;
  detailLevel: DetailLevel;
  selectedFeatures: string[];
  colorTheme?: ColorThemeConfig;
  generatedPrompt: string;
  databaseSchema: SheetSchema[];
  gasSetupCode: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  changeLogs: string[];
  authorId?: string;
  authorName?: string;
  authorRole?: UserRole;
  isPublic?: boolean;
}

export interface PromptTemplate {
  id: string;
  title: string;
  category: AppCategory;
  description: string;
  defaultFeatures: string[];
  suggestedBackend: BackendChoice;
  suggestedSheets: string[];
  sampleDescription: string;
}

export interface AppSettings {
  appName?: string;
  authorName: string;
  organizationName: string;
  defaultTimezone: string;
  preferredCssFramework: 'Bootstrap 5 CDN' | 'Tailwind CSS CDN' | 'Vanilla CSS';
  defaultDetailLevel: DetailLevel;
  exportFormat: 'markdown' | 'txt';
  sheetNamingStyle: 'UPPERCASE' | 'snake_case' | 'CamelCase';
  useGeminiAiIfAvailable: boolean;
  appLogoUrl?: string;
  loginBackgroundUrl?: string;
  loginBackgroundOverlay?: string;
  adminWhatsapp?: string;
  whatsappMessageTemplate?: string;
}
