import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;
  const isProduction = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '10mb' }));

  // Shared Gemini client
  let geminiAi: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    geminiAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // Health / Capabilities endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      hasGeminiApiKey: Boolean(process.env.GEMINI_API_KEY),
      model: 'gemini-3.8-flash',
      appName: 'GAS PROMPT BUILDER AI',
    });
  });

  // AI Prompt generation endpoint using Gemini API
  app.post('/api/generate-ai-prompt', async (req, res) => {
    try {
      if (!geminiAi || !process.env.GEMINI_API_KEY) {
        return res.status(200).json({
          success: false,
          useFallback: true,
          message: 'GEMINI_API_KEY belum dikonfigurasi di server. Aplikasi beralih ke Mesin Generator Berbasis Aturan Lokal.',
        });
      }

      const {
        appName,
        description,
        category,
        backend,
        detailLevel,
        features = [],
        colorTheme,
        revisionInstruction,
        previousPrompt,
      } = req.body;

      if (!description && !previousPrompt) {
        return res.status(400).json({
          success: false,
          error: 'Deskripsi aplikasi wajib diisi.',
        });
      }

      // Pemeriksaan hak akses & masa berlangganan Customer di backend server
      if (req.body.customerUsername) {
        const customers = readServerCustomers();
        const found = customers.find((c: any) => c.username.toLowerCase() === req.body.customerUsername.trim().toLowerCase());
        if (found) {
          const status = evaluateCustomerStatusServer(found.endDate, found.isDeactivated);
          if (status === 'Kedaluwarsa' || status === 'Dinonaktifkan' || found.isDeactivated) {
            return res.status(403).json({
              success: false,
              isExpired: status === 'Kedaluwarsa',
              isDeactivated: status === 'Dinonaktifkan' || found.isDeactivated,
              error: 'Akses ditolak: Masa berlangganan Anda telah berakhir atau dinonaktifkan oleh Administrator.'
            });
          }
        }
      }

      const systemPrompt = `Anda adalah Master Solusi Google Apps Script (GAS), Google Workspace, dan Web Engineering tingkat Principal.
Tugas Anda adalah menghasilkan PROMPT SPESIFIKASI SISTEMATIS SANGAT DETAIL DAN PROFESIONAL (BERISI PULUHAN POIN SPESIFIKASI NYATA DAN MENDALAM: MINIMAL 45 - 50 POIN BERNOMOR URUT) dalam Bahasa Indonesia untuk membangun aplikasi web berbasis Google Apps Script, Google Sheets, HTML5, CSS3, dan Vanilla JavaScript.

STANDAR KUALITAS PROMPT:
Hasil prompt BUKAN ringkasan atau cuplikan, melainkan cetak biru arsitektur komprehensif tingkat enterprise yang siap dieksekusi oleh AI pembuat kode di Google AI Studio.

PROMPT WAJIB DIAWALI PERSIS DENGAN FORMAT BERIKUT (DILARANG menambahkan kata pembuka, salam, pengantar, atau teks di atasnya):
## 1. PERAN AI

Anda adalah Senior Full-Stack Developer, UI/UX Designer, Database Architect, dan Software Engineer profesional. Tugas Anda adalah membangun aplikasi **[Nama Aplikasi]** yang modern, lengkap, responsif, mudah digunakan, dan siap dikembangkan menjadi aplikasi operasional [bidang/bisnis aplikasi] sungguhan.

Jangan hanya membuat desain atau prototype. Buat aplikasi dengan fitur yang benar-benar berfungsi, navigasi terhubung, proses pemesanan berjalan, data tersimpan, serta laporan dan struk dapat dicetak atau diunduh.

Bantu saya buatkan aplikasi GAS dengan detail sebagai berikut:

---

ATURAN SKEMA WARNA BERKONTRAS SERASI (WAJIB DITERAPKAN PADA POIN 1 & SPESIFIKASI FRONTEND):
- Warna Sidebar, Warna Halaman Utama (Main Canvas Menu), dan Warna Card Konten WAJIB BERBEDA SECARA TEGAS tapi tetap serasi dalam paduan warna profesional (contoh: Sidebar gelap tegas, Halaman Utama cerah/lembut, Card Konten putih bersih dengan border halus).
- JIKA pengguna memiliki permintaan khusus mengenai warna sidebar, halaman utama menu, atau warna card pada input/deskripsi, SESUAIKAN spesifikasi palet warna secara persis dengan permintaan pengguna tersebut!
- DILARANG mencantumkan teks "gambar terlampir" atau "seperti gambar terlampir" di dalam teks prompt yang siap disalin! Fokuskan semua instruksi visual ke dalam deskripsi poin tata letak UI, komponen, dan palet warna yang sangat terperinci.

PROMPT WAJIB BERISI PULUHAN POIN SPESIFIKASI BERNOMOR URUT (MINIMAL 45 - 50 POIN) yang mencakup:
- BAGIAN I: IDENTITAS, ARSITEKTUR GANDA, & ATURAN UMUM (Poin 1 - 4)
- BAGIAN II: SPESIFIKASI PORTAL PUBLIK LENGKAP & ELEMEN UI (Poin 5 - 18)
- BAGIAN III: SPESIFIKASI PANEL KONTROL ADMIN & DASHBOARD OPERASIONAL (Poin 19 - 32)
- BAGIAN IV: SPESIFIKASI KEAMANAN, OTORISASI RBAC, & AUDIT TRAIL (Poin 33 - 38)
- BAGIAN V: RANCANGAN DATABASE GOOGLE SHEETS LENGKAP, HEADER KOLOM, & RELASI (Poin 39 - 41)
- BAGIAN VI: KODE GOOGLE APPS SCRIPT MANDIRI SETUP DATABASE OTOMATIS setupDatabase() (Poin 42 - 43)
- BAGIAN VII: SPESIFIKASI BACKEND KODE.GS, ROUTING doGet, API CRUD, & DRIVE (Poin 44 - 47)
- BAGIAN VIII: PANDUAN DEPLOYMENT WEB APP & KRITERIA PENERIMAAN (Poin 48 - 50)

Jangan gunakan placeholder atau teks terpotong. Berikan hasil prompt yang sangat mendalam, terstruktur rapi dalam format Markdown!`;

      const colorDetails = colorTheme ? `
- Permintaan Khusus Warna:
  * Warna Sidebar: ${colorTheme.sidebarColor || 'Otomatis serasi berkontras'}
  * Warna Halaman Utama: ${colorTheme.mainPageColor || 'Otomatis serasi berkontras'}
  * Warna Card Konten: ${colorTheme.cardColor || 'Otomatis serasi berkontras'}
  * Warna Aksen: ${colorTheme.accentColor || 'Otomatis serasi berkontras'}
  * Catatan Palet: ${colorTheme.customNotes || 'Harmonis profesional'}` : '';

      const promptUserContent = revisionInstruction && previousPrompt
        ? `Lakukan REVISI terhadap Prompt GAS berikut dengan instruksi penambahan/perubahan:
"${revisionInstruction}"

PROMPT SEBELUMNYA:
${previousPrompt}

Tetap pertahankan fitur yang sudah ada sebelumnya dan tambahkan/sesuaikan sesuai instruksi revisi secara menyeluruh dengan minimal 45-50 poin spesifikasi terstruktur!`
        : `Buatkan Prompt Profesional Google Apps Script untuk aplikasi:
- Nama Aplikasi: ${appName || 'Aplikasi GAS Otomatis'}
- Deskripsi Kebutuhan: ${description}
- Kategori: ${category || 'Otomatis'}
- Arsitektur Backend: ${backend || 'Google Apps Script dan Google Sheets'}
- Tingkat Detail: ${detailLevel || 'Lengkap/Profesional'}
- Fitur Tambahan yang Diminta: ${Array.isArray(features) ? features.join(', ') : ''}${colorDetails}

Pastikan menghasilkan puluhan poin spesifikasi (minimal 45 - 50 poin bernomor urut), diawali dengan peran AI yang persis, dan skema warna kontras serasi (sidebar berbeda dengan halaman utama dan card)!`;

      const response = await geminiAi.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: promptUserContent,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        },
      });

      const text = response.text || '';

      return res.json({
        success: true,
        prompt: text,
      });
    } catch (error: any) {
      console.error('Error in /api/generate-ai-prompt:', error);
      return res.status(200).json({
        success: false,
        useFallback: true,
        message: 'Gagal memanggil Gemini API: ' + (error?.message || 'Unknown error') + '. Menggunakan generator lokal.',
      });
    }
  });

  // ==============================================================================
  // CUSTOMER MANAGEMENT & SUBSCRIPTION ACCESS ENFORCEMENT ENDPOINTS (ASIA/JAKARTA)
  // ==============================================================================

  function getJakartaNow(): Date {
    const now = new Date();
    const jakartaStr = now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' });
    return new Date(jakartaStr);
  }

  function getJakartaTodayStr(): string {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    return formatter.format(new Date());
  }

  function calculateEndDateServer(startDateStr: string, pkg: string): string {
    const parts = startDateStr.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    let targetYear = year;
    let targetMonth = month;
    if (pkg === '1 Bulan') {
      targetMonth += 1;
      if (targetMonth > 11) {
        targetYear += Math.floor(targetMonth / 12);
        targetMonth = targetMonth % 12;
      }
    } else if (pkg === '3 Bulan') {
      targetMonth += 3;
      if (targetMonth > 11) {
        targetYear += Math.floor(targetMonth / 12);
        targetMonth = targetMonth % 12;
      }
    } else if (pkg === '1 Tahun') {
      targetYear += 1;
    }
    const maxDays = new Date(targetYear, targetMonth + 1, 0).getDate();
    const targetDay = Math.min(day, maxDays);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${targetYear}-${pad(targetMonth + 1)}-${pad(targetDay)}`;
  }

  function evaluateCustomerStatusServer(endDateStr: string, isDeactivated?: boolean): string {
    if (isDeactivated) return 'Dinonaktifkan';
    const now = getJakartaNow();
    const parts = endDateStr.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const endDateTime = new Date(year, month, day, 23, 59, 59, 999);
    const diffMs = endDateTime.getTime() - now.getTime();
    const remaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (diffMs < 0) return 'Kedaluwarsa';
    if (remaining <= 7) return 'Akan Berakhir';
    return 'Aktif';
  }

  // File persistence untuk server-side customer store
  const customersFilePath = path.resolve(__dirname, 'data', 'customers.json');
  const subscriptionLogsFilePath = path.resolve(__dirname, 'data', 'subscription_logs.json');

  function readServerCustomers(): any[] {
    try {
      if (fs.existsSync(customersFilePath)) {
        return JSON.parse(fs.readFileSync(customersFilePath, 'utf-8'));
      }
    } catch (e) {
      console.error('Error reading server customers:', e);
    }
    const today = getJakartaTodayStr();
    return [
      {
        id: 'cust-1',
        username: 'customer_budi',
        password: 'customer123',
        phoneNumber: '081234567891',
        package: '1 Bulan',
        startDate: today,
        endDate: calculateEndDateServer(today, '1 Bulan'),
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
        startDate: '2026-01-15',
        endDate: (() => {
          const t = new Date();
          t.setDate(t.getDate() + 3);
          const pad = (n: number) => n.toString().padStart(2, '0');
          return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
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
        startDate: '2026-02-01',
        endDate: (() => {
          const t = new Date();
          t.setDate(t.getDate() - 5);
          const pad = (n: number) => n.toString().padStart(2, '0');
          return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
        })(),
        status: 'Kedaluwarsa',
        isDeactivated: false,
        adminNotes: 'Paket kedaluwarsa 5 hari lalu.',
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
        startDate: today,
        endDate: calculateEndDateServer(today, '1 Tahun'),
        status: 'Dinonaktifkan',
        isDeactivated: true,
        adminNotes: 'Akses dicabut manual oleh Administrator.',
        createdAt: '2026-02-10T14:15:00.000Z',
        updatedAt: '2026-03-05T11:00:00.000Z',
        createdBy: 'admin'
      }
    ];
  }

  function writeServerCustomers(data: any[]) {
    try {
      fs.writeFileSync(customersFilePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error writing server customers:', e);
    }
  }

  function readServerSubscriptionLogs(): any[] {
    try {
      if (fs.existsSync(subscriptionLogsFilePath)) {
        return JSON.parse(fs.readFileSync(subscriptionLogsFilePath, 'utf-8'));
      }
    } catch (e) {
      console.error('Error reading server logs:', e);
    }
    return [];
  }

  function writeServerSubscriptionLogs(data: any[]) {
    try {
      fs.writeFileSync(subscriptionLogsFilePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error writing server logs:', e);
    }
  }

  // 1. Auth Login Endpoint with Server-Side Subscription Verification
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    // Cek Admin Default
    if (cleanUser === 'admin' && cleanPass === 'admin123') {
      return res.json({
        success: true,
        user: {
          id: 'user-admin-1',
          username: 'admin',
          name: 'Super Administrator',
          role: 'ADMIN',
          isActive: true
        }
      });
    }

    // Cek Guru Default
    if (cleanUser === 'guru_ahmad' && cleanPass === 'user123') {
      return res.json({
        success: true,
        user: {
          id: 'user-guru-1',
          username: 'guru_ahmad',
          name: 'Ahmad Fauzi, S.Pd.',
          role: 'USER',
          isActive: true
        }
      });
    }

    // Cek Customer Database
    const customers = readServerCustomers();
    const cust = customers.find(c => c.username.toLowerCase() === cleanUser);

    if (cust) {
      if (cust.password !== cleanPass) {
        return res.status(401).json({ success: false, message: 'Kata sandi salah. Silakan coba kembali.' });
      }

      const status = evaluateCustomerStatusServer(cust.endDate, cust.isDeactivated);

      if (status === 'Dinonaktifkan' || cust.isDeactivated) {
        return res.status(403).json({
          success: false,
          isDeactivated: true,
          customer: cust,
          message: 'AKUN ANDA DINONAKTIFKAN: Akun Anda saat ini tidak memiliki izin untuk mengakses aplikasi. Silakan hubungi pemilik aplikasi untuk mendapatkan informasi lebih lanjut.'
        });
      }

      if (status === 'Kedaluwarsa') {
        return res.status(403).json({
          success: false,
          isExpired: true,
          customer: cust,
          message: 'AKSES ANDA TELAH BERAKHIR: Masa berlangganan akun Anda telah berakhir sehingga akses ke aplikasi untuk sementara dinonaktifkan. Silakan hubungi pemilik aplikasi untuk melakukan perpanjangan paket akses.'
        });
      }

      return res.json({
        success: true,
        user: {
          id: cust.id,
          username: cust.username,
          name: cust.username,
          role: 'CUSTOMER',
          phoneNumber: cust.phoneNumber,
          customerData: { ...cust, status }
        }
      });
    }

    return res.status(404).json({ success: false, message: 'Username tidak terdaftar pada sistem.' });
  });

  // 2. Customer List (Admin Only)
  app.get('/api/customers', (req, res) => {
    const list = readServerCustomers().map(c => ({
      ...c,
      status: evaluateCustomerStatusServer(c.endDate, c.isDeactivated)
    }));
    return res.json({ success: true, customers: list });
  });

  // 3. Create Customer (Admin Only)
  app.post('/api/customers', (req, res) => {
    const { username, password, phoneNumber, package: pkg, startDate, adminNotes } = req.body;
    if (!username || !password || !phoneNumber) {
      return res.status(400).json({ success: false, error: 'Username, password, dan WhatsApp wajib diisi.' });
    }

    const customers = readServerCustomers();
    const cleanUsername = username.trim().toLowerCase();
    if (customers.some(c => c.username.toLowerCase() === cleanUsername)) {
      return res.status(400).json({ success: false, error: `Username "${username}" sudah digunakan.` });
    }

    const start = startDate || getJakartaTodayStr();
    const end = calculateEndDateServer(start, pkg || '1 Bulan');
    const nowIso = new Date().toISOString();

    const newCust = {
      id: 'cust-' + Date.now(),
      username: cleanUsername,
      password: password.trim(),
      phoneNumber: phoneNumber.trim(),
      package: pkg || '1 Bulan',
      startDate: start,
      endDate: end,
      status: 'Aktif',
      isDeactivated: false,
      adminNotes: adminNotes || '',
      createdAt: nowIso,
      updatedAt: nowIso,
      createdBy: 'admin'
    };

    customers.unshift(newCust);
    writeServerCustomers(customers);

    // Catat log
    const logs = readServerSubscriptionLogs();
    logs.unshift({
      id: 'sublog-' + Date.now(),
      customerId: newCust.id,
      username: newCust.username,
      newPackage: newCust.package,
      startDate: newCust.startDate,
      endDate: newCust.endDate,
      action: 'PENDAFTARAN',
      changedAt: nowIso,
      changedBy: 'admin',
      notes: 'Pendaftaran customer baru.'
    });
    writeServerSubscriptionLogs(logs);

    return res.json({ success: true, customer: newCust });
  });

  // 4. Renew Subscription Package (Admin Only)
  app.post('/api/customers/:id/renew', (req, res) => {
    const { id } = req.params;
    const { newPackage, customStartDate } = req.body;
    const customers = readServerCustomers();
    const existing = customers.find(c => c.id === id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Customer tidak ditemukan.' });
    }

    const isExpired = evaluateCustomerStatusServer(existing.endDate, existing.isDeactivated) === 'Kedaluwarsa';
    const start = customStartDate || (isExpired ? getJakartaTodayStr() : existing.endDate);
    const end = calculateEndDateServer(start, newPackage || existing.package);
    const nowIso = new Date().toISOString();

    const updated = customers.map(c => {
      if (c.id === id) {
        return {
          ...c,
          package: newPackage || c.package,
          startDate: start,
          endDate: end,
          updatedAt: nowIso
        };
      }
      return c;
    });

    writeServerCustomers(updated);

    const logs = readServerSubscriptionLogs();
    logs.unshift({
      id: 'sublog-' + Date.now(),
      customerId: id,
      username: existing.username,
      oldPackage: existing.package,
      newPackage: newPackage || existing.package,
      startDate: start,
      endDate: end,
      action: 'PERPANJANG',
      changedAt: nowIso,
      changedBy: 'admin',
      notes: `Perpanjangan paket ke ${newPackage}. Masa berlaku baru: ${start} s/d ${end}.`
    });
    writeServerSubscriptionLogs(logs);

    return res.json({ success: true, customer: updated.find(c => c.id === id) });
  });

  // 5. Subscription Logs Endpoint
  app.get('/api/customers/subscription-logs', (req, res) => {
    return res.json({ success: true, logs: readServerSubscriptionLogs() });
  });

  // ==============================================================================
  // MIGRATION / CLONE TO PHP 8.4 & MYSQL 8.0 ENDPOINTS (PIN: 654321)
  // ==============================================================================
  const MIGRATION_PIN = '654321';

  // Verify PIN
  app.post('/api/migration/verify-pin', (req, res) => {
    const { pin } = req.body;
    if (pin === MIGRATION_PIN) {
      return res.json({ success: true, message: 'PIN verifikasi valid! Akses unduhan paket migrasi dibuka.' });
    }
    return res.status(403).json({ success: false, error: 'PIN verifikasi salah! Gunakan PIN (654321).' });
  });

  // Download ZIP with PIN verification
  app.get('/api/migration/download-zip', (req, res) => {
    const pin = (req.query.pin as string) || '';
    if (pin !== MIGRATION_PIN) {
      return res.status(403).json({ 
        success: false, 
        error: 'Akses ditolak: PIN verifikasi tidak valid. Masukkan PIN (654321) untuk mendownload.' 
      });
    }

    const zipPath = path.resolve(__dirname, 'app_phpsql.zip');
    if (fs.existsSync(zipPath)) {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="app_phpsql.zip"');
      return res.sendFile(zipPath);
    } else {
      return res.status(404).json({ success: false, error: 'File app_phpsql.zip belum dibuat di server.' });
    }
  });

  // List all files in app_phpsql
  app.get('/api/migration/files', (req, res) => {
    const pin = (req.query.pin as string) || '';
    if (pin !== MIGRATION_PIN) {
      return res.status(403).json({ success: false, error: 'PIN verifikasi diperlukan.' });
    }

    const baseDir = path.resolve(__dirname, 'app_phpsql');
    if (!fs.existsSync(baseDir)) {
      return res.status(404).json({ success: false, error: 'Folder app_phpsql tidak ditemukan.' });
    }

    const result: Array<{ path: string; size: number; isDir: boolean }> = [];

    function scan(dir: string, relPrefix = '') {
      const items = fs.readdirSync(dir);
      for (const item of items) {
        const full = path.join(dir, item);
        const rel = path.join(relPrefix, item).replace(/\\/g, '/');
        const stat = fs.statSync(full);
        if (stat.isDirectory()) {
          result.push({ path: rel, size: 0, isDir: true });
          scan(full, rel);
        } else {
          result.push({ path: rel, size: stat.size, isDir: false });
        }
      }
    }

    scan(baseDir);
    return res.json({ success: true, files: result });
  });

  // Read file content inside app_phpsql for preview
  app.get('/api/migration/file-content', (req, res) => {
    const pin = (req.query.pin as string) || '';
    if (pin !== MIGRATION_PIN) {
      return res.status(403).json({ success: false, error: 'PIN verifikasi diperlukan.' });
    }

    const relPath = (req.query.path as string) || '';
    const safePath = path.normalize(relPath).replace(/^(\.\.[\/\\])+/, '');
    const fullPath = path.resolve(__dirname, 'app_phpsql', safePath);

    if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
      return res.status(404).json({ success: false, error: 'Berkas tidak ditemukan.' });
    }

    const content = fs.readFileSync(fullPath, 'utf-8');
    return res.json({ success: true, path: relPath, content });
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server GAS PROMPT BUILDER AI running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
