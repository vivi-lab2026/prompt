<?php
declare(strict_types=1);

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/helpers/utils.php';

requireAdmin();

$activeNav = 'settings';
$pageTitle = 'Pengaturan Administrator';
$topbarTitle = 'Pengaturan Administrator';
$topbarSubtitle = 'Kustomisasi logo, latar belakang login, nomor WA admin, dan manajemen akun pengguna';

$user = currentUser();
$db = db();

// Handle User Management Actions (Add, Edit, Toggle, Delete)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['user_action'])) {
    $action = $_POST['user_action'];

    if ($action === 'add_user') {
        $newName = trim($_POST['new_name'] ?? '');
        $newUsername = strtolower(trim($_POST['new_username'] ?? ''));
        $newEmail = strtolower(trim($_POST['new_email'] ?? ''));
        $newPassword = trim($_POST['new_password'] ?? '');
        $newRole = ($_POST['new_role'] ?? 'USER') === 'ADMIN' ? 'ADMIN' : 'USER';

        if (empty($newName) || empty($newUsername) || empty($newPassword)) {
            setFlash('error', 'Semua kolom pengguna baru wajib diisi.');
        } else {
            try {
                $hash = password_hash($newPassword, PASSWORD_BCRYPT);
                $uuid = 'user-' . time() . '-' . bin2hex(random_bytes(2));
                $stmt = $db->prepare("INSERT INTO users (uuid, username, password_hash, name, email, role, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, NOW())");
                $stmt->execute([$uuid, $newUsername, $hash, $newName, $newEmail ?: "{$newUsername}@app.local", $newRole]);
                logAudit('ADD_USER', "Menambahkan user baru: {$newUsername} ({$newRole})");
                setFlash('success', "Pengguna {$newUsername} berhasil ditambahkan!");
            } catch (\Throwable $e) {
                setFlash('error', 'Gagal menambahkan pengguna: ' . $e->getMessage());
            }
        }
    } elseif ($action === 'toggle_user') {
        $targetId = (int)$_POST['target_user_id'];
        if ($targetId === 1) {
            setFlash('error', 'Akun Super Admin utama tidak boleh dinonaktifkan.');
        } else {
            $db->prepare("UPDATE users SET is_active = IF(is_active = 1, 0, 1) WHERE id = ?")->execute([$targetId]);
            setFlash('success', 'Status pengguna berhasil diperbarui.');
        }
    } elseif ($action === 'delete_user') {
        $targetId = (int)$_POST['target_user_id'];
        if ($targetId === 1) {
            setFlash('error', 'Akun Super Admin utama tidak boleh dihapus.');
        } else {
            $db->prepare("DELETE FROM users WHERE id = ?")->execute([$targetId]);
            logAudit('DELETE_USER', "Menghapus user ID: {$targetId}");
            setFlash('success', 'Pengguna berhasil dihapus.');
        }
    }
    header('Location: settings.php');
    exit;
}

// Handle General Settings Update & File Uploads (Logo & Login Background)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['save_settings'])) {
    $appName = trim($_POST['appName'] ?? 'GAS PROMPT BUILDER AI');
    $authorName = trim($_POST['authorName'] ?? 'Pengembang GAS');
    $organizationName = trim($_POST['organizationName'] ?? 'DiengMedia');
    $adminWhatsapp = trim($_POST['adminWhatsapp'] ?? '6281234567890');
    $whatsappMessageTemplate = trim($_POST['whatsappMessageTemplate'] ?? '');
    $loginBackgroundOverlay = trim($_POST['loginBackgroundOverlay'] ?? 'rgba(15, 23, 42, 0.75)');

    AppConfig::set('appName', $appName);
    AppConfig::set('authorName', $authorName);
    AppConfig::set('organizationName', $organizationName);
    AppConfig::set('adminWhatsapp', $adminWhatsapp);
    AppConfig::set('whatsappMessageTemplate', $whatsappMessageTemplate);
    AppConfig::set('loginBackgroundOverlay', $loginBackgroundOverlay);

    // Cek upload Logo Aplikasi
    try {
        if (!empty($_FILES['logo_file']['name'])) {
            $uploadedLogo = handleFileUpload('logo_file', __DIR__ . '/uploads/');
            if ($uploadedLogo) {
                AppConfig::set('appLogoUrl', $uploadedLogo);
            }
        } elseif (isset($_POST['appLogoUrl'])) {
            AppConfig::set('appLogoUrl', trim($_POST['appLogoUrl']));
        }

        // Cek upload Background Login
        if (!empty($_FILES['bg_file']['name'])) {
            $uploadedBg = handleFileUpload('bg_file', __DIR__ . '/uploads/');
            if ($uploadedBg) {
                AppConfig::set('loginBackgroundUrl', $uploadedBg);
            }
        } elseif (isset($_POST['loginBackgroundUrl'])) {
            AppConfig::set('loginBackgroundUrl', trim($_POST['loginBackgroundUrl']));
        }

        logAudit('UPDATE_SETTINGS', 'Memperbarui pengaturan aplikasi, logo, dan background');
        setFlash('success', 'Pengaturan aplikasi berhasil disimpan!');
    } catch (\Throwable $e) {
        setFlash('error', 'Gagal mengupload berkas: ' . $e->getMessage());
    }

    header('Location: settings.php');
    exit;
}

// Ambil data users
$allUsers = $db->query("SELECT * FROM users ORDER BY id ASC")->fetchAll();

include __DIR__ . '/includes/header.php';
?>

<div class="flex flex-1 min-h-[calc(100vh-4rem)]">
  <?php include __DIR__ . '/includes/sidebar.php'; ?>

  <main class="flex-1 min-w-0 flex flex-col bg-slate-100/70">
    <?php include __DIR__ . '/includes/topbar.php'; ?>

    <div class="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-8">

      <!-- Form Pengaturan Aplikasi & Branding -->
      <form method="POST" action="settings.php" enctype="multipart/form-data" class="space-y-6">
        <input type="hidden" name="save_settings" value="1" />

        <!-- CARD 1: Identitas & WhatsApp Admin -->
        <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div class="border-b border-slate-100 pb-4">
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <i data-lucide="sliders" class="w-5 h-5 text-blue-600"></i>
              <span>Identitas Sistem &amp; Kontak Admin</span>
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">Konfigurasi nama aplikasi, catatan kaki, serta nomor WhatsApp tujuan pendaftaran akun pengguna baru.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Nama Aplikasi</label>
              <input type="text" name="appName" value="<?= e(setting('appName')) ?>" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" required />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Organisasi / Catatan Kaki</label>
              <input type="text" name="organizationName" value="<?= e(setting('organizationName')) ?>" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" required />
              <p class="text-[11px] text-slate-400 mt-0.5">Menentukan teks "catatan kaki by [Organisasi]" di footer dan login.</p>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Nomor WhatsApp Admin (Daftar Akun Baru)</label>
              <input type="text" name="adminWhatsapp" value="<?= e(setting('adminWhatsapp')) ?>" placeholder="Contoh: 6281234567890" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono" required />
              <p class="text-[11px] text-slate-400 mt-0.5">Akan dituju ketika pengunjung mengklik "Daftar Akun Baru" di halaman login.</p>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Template Pesan WhatsApp</label>
              <input type="text" name="whatsappMessageTemplate" value="<?= e(setting('whatsappMessageTemplate')) ?>" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
            </div>
          </div>
        </div>

        <!-- CARD 2: Upload Logo Aplikasi & Background Login -->
        <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div class="border-b border-slate-100 pb-4">
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <i data-lucide="image" class="w-5 h-5 text-indigo-600"></i>
              <span>Kustomisasi Logo &amp; Background Halaman Login</span>
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">Unggah gambar logo dan atur background kustom untuk halaman masuk pengguna.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- 1. Logo Aplikasi -->
            <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
              <label class="block text-xs font-bold text-slate-800">Logo Aplikasi</label>
              <div class="flex items-center gap-4">
                <?php if ($logo = setting('appLogoUrl')): ?>
                  <img src="<?= e($logo) ?>" alt="Logo" class="w-16 h-16 rounded-xl object-contain bg-white p-1 border border-slate-200 shadow-sm shrink-0" />
                <?php else: ?>
                  <div class="w-16 h-16 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <i data-lucide="file-code-2" class="w-8 h-8"></i>
                  </div>
                <?php endif; ?>
                <div class="space-y-1.5 min-w-0 flex-1">
                  <input type="file" name="logo_file" accept="image/*" class="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer" />
                  <input type="text" name="appLogoUrl" value="<?= e(setting('appLogoUrl')) ?>" placeholder="Atau tempel URL gambar logo..." class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white" />
                </div>
              </div>
            </div>

            <!-- 2. Background Login -->
            <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
              <label class="block text-xs font-bold text-slate-800">Background Halaman Login</label>
              <div class="flex items-center gap-4">
                <?php if ($bg = setting('loginBackgroundUrl')): ?>
                  <img src="<?= e($bg) ?>" alt="Background" class="w-16 h-16 rounded-xl object-cover border border-slate-200 shadow-sm shrink-0" />
                <?php else: ?>
                  <div class="w-16 h-16 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center shrink-0">
                    <i data-lucide="image" class="w-8 h-8"></i>
                  </div>
                <?php endif; ?>
                <div class="space-y-1.5 min-w-0 flex-1">
                  <input type="file" name="bg_file" accept="image/*" class="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer" />
                  <input type="text" name="loginBackgroundUrl" value="<?= e(setting('loginBackgroundUrl')) ?>" placeholder="Atau tempel URL gambar latar..." class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white" />
                </div>
              </div>
            </div>
          </div>

          <div class="flex justify-end pt-2">
            <button type="submit" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer">
              Simpan Pengaturan &amp; Berkas
            </button>
          </div>
        </div>
      </form>

      <!-- CARD 3: Manajemen Akun Pengguna Terdaftar (RBAC) -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-5">
        <div class="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <i data-lucide="users" class="w-5 h-5 text-emerald-600"></i>
              <span>Manajemen Akun Terdaftar (Multi-User)</span>
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">Kelola kredensial akun, peranan (ADMIN vs USER), serta status aktif pengguna.</p>
          </div>
          <button onclick="toggleAddUserModal()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer">
            <i data-lucide="user-plus" class="w-4 h-4"></i> Tambah Pengguna Baru
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th class="p-3.5">Nama &amp; Email</th>
                <th class="p-3.5">Username</th>
                <th class="p-3.5">Peranan (Role)</th>
                <th class="p-3.5">Status</th>
                <th class="p-3.5">Login Terakhir</th>
                <th class="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-600">
              <?php foreach ($allUsers as $u): ?>
                <tr class="hover:bg-slate-50/70">
                  <td class="p-3.5">
                    <div class="font-bold text-slate-900"><?= e($u['name']) ?></div>
                    <span class="text-[11px] text-slate-400"><?= e($u['email']) ?></span>
                  </td>
                  <td class="p-3.5 font-mono font-semibold text-slate-800">
                    <?= e($u['username']) ?>
                  </td>
                  <td class="p-3.5">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold <?= $u['role'] === 'ADMIN' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-blue-100 text-blue-800 border border-blue-200' ?>">
                      <?= e($u['role']) ?>
                    </span>
                  </td>
                  <td class="p-3.5">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold <?= (bool)$u['is_active'] ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800' ?>">
                      <?= (bool)$u['is_active'] ? 'Aktif' : 'Nonaktif' ?>
                    </span>
                  </td>
                  <td class="p-3.5 text-slate-500 whitespace-nowrap">
                    <?= formatDate($u['last_login']) ?>
                  </td>
                  <td class="p-3.5 text-right whitespace-nowrap">
                    <?php if ((int)$u['id'] !== 1): ?>
                      <div class="flex items-center justify-end gap-1.5">
                        <form method="POST" action="settings.php" class="inline">
                          <input type="hidden" name="user_action" value="toggle_user" />
                          <input type="hidden" name="target_user_id" value="<?= $u['id'] ?>" />
                          <button type="submit" class="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer" title="Ubah Status Aktif">
                            <i data-lucide="power" class="w-3.5 h-3.5"></i>
                          </button>
                        </form>
                        <form method="POST" action="settings.php" class="inline" onsubmit="return confirm('Hapus pengguna \'<?= addslashes(e($u['username'])) ?>\'?')">
                          <input type="hidden" name="user_action" value="delete_user" />
                          <input type="hidden" name="target_user_id" value="<?= $u['id'] ?>" />
                          <button type="submit" class="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer" title="Hapus Pengguna">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                          </button>
                        </form>
                      </div>
                    <?php else: ?>
                      <span class="text-[10px] text-slate-400 font-semibold italic">Akun Utama</span>
                    <?php endif; ?>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      </div>

    </div>

    <!-- Modal Tambah Pengguna Baru -->
    <div id="addUserModal" class="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 hidden">
      <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
            <i data-lucide="user-plus" class="w-4 h-4 text-emerald-600"></i>
            <span>Tambah Pengguna Terdaftar</span>
          </h3>
          <button onclick="toggleAddUserModal()" class="text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-5 h-5"></i></button>
        </div>
        <form method="POST" action="settings.php" class="space-y-3">
          <input type="hidden" name="user_action" value="add_user" />
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
            <input type="text" name="new_name" placeholder="Contoh: Budi Santoso, M.Pd" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Username (Tanpa spasi)</label>
            <input type="text" name="new_username" placeholder="budi_guru" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-mono" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Email</label>
            <input type="email" name="new_email" placeholder="budi@sekolah.sch.id" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Kata Sandi</label>
            <input type="password" name="new_password" placeholder="Minimal 6 karakter" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Peranan (Hak Akses)</label>
            <select name="new_role" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl">
              <option value="USER">User Umum (Dashboard, Buat Prompt, Template, Riwayat)</option>
              <option value="ADMIN">Administrator (Full Akses Termasuk Pengaturan)</option>
            </select>
          </div>
          <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onclick="toggleAddUserModal()" class="px-4 py-2 border rounded-xl text-xs font-semibold">Batal</button>
            <button type="submit" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold">Simpan Pengguna</button>
          </div>
        </form>
      </div>
    </div>

    <?php include __DIR__ . '/includes/footer.php'; ?>
  </main>
</div>

<script>
  function toggleAddUserModal() {
    document.getElementById('addUserModal').classList.toggle('hidden');
  }
</script>
