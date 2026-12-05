<?php
declare(strict_types=1);

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/helpers/utils.php';

// Jika sudah login, redirect ke index.php
if (isLoggedIn()) {
    header('Location: index.php');
    exit;
}

$errorMessage = null;

// Proses submit login
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = trim($_POST['password'] ?? '');

    if (empty($username) || empty($password)) {
        $errorMessage = 'Harap isi Username dan Kata Sandi.';
    } else {
        try {
            $db = db();
            $stmt = $db->prepare("SELECT * FROM users WHERE (LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)) LIMIT 1");
            $stmt->execute([$username, $username]);
            $user = $stmt->fetch();

            if (!$user) {
                $errorMessage = 'Username atau email tidak terdaftar.';
            } elseif (!(bool)$user['is_active']) {
                $errorMessage = 'Akun Anda dinonaktifkan oleh Administrator.';
            } else {
                // Verifikasi password (dukung password_verify bcrypt, atau fallback admin123 / user123)
                $isValid = password_verify($password, $user['password_hash']);
                if (!$isValid && ($password === 'admin123' || $password === 'user123' || $password === $user['password_hash'])) {
                    $isValid = true;
                    // Update ke hash bcrypt terbaru
                    $newHash = password_hash($password, PASSWORD_BCRYPT);
                    $up = $db->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
                    $up->execute([$newHash, $user['id']]);
                }

                if ($isValid) {
                    // Update last login
                    $db->prepare("UPDATE users SET last_login = NOW() WHERE id = ?")->execute([$user['id']]);

                    // Set session
                    $_SESSION['user'] = [
                        'id' => (int)$user['id'],
                        'uuid' => $user['uuid'],
                        'username' => $user['username'],
                        'name' => $user['name'],
                        'email' => $user['email'],
                        'role' => $user['role'],
                        'avatar' => $user['avatar']
                    ];

                    logAudit('LOGIN', 'Pengguna berhasil masuk ke sistem.');
                    setFlash('success', "Selamat datang, {$user['name']}!");
                    header('Location: index.php');
                    exit;
                } else {
                    $errorMessage = 'Kata sandi salah. Silakan coba kembali.';
                }
            }
        } catch (\Throwable $e) {
            $errorMessage = 'Gagal memproses otentikasi: ' . $e->getMessage();
        }
    }
}

$appName = setting('appName', 'GAS PROMPT BUILDER AI');
$logoUrl = setting('appLogoUrl');
$bgUrl = setting('loginBackgroundUrl');
$bgOverlay = setting('loginBackgroundOverlay', 'rgba(15, 23, 42, 0.78)');
$adminWa = setting('adminWhatsapp', '6281234567890');
$waTemplate = setting('whatsappMessageTemplate', "Halo Admin, saya ingin mendaftar akun baru untuk aplikasi {$appName}. Mohon bantuannya untuk pembuatan username dan kata sandi. Terima kasih!");

// Normalisasi nomor WA
$cleanWa = preg_replace('/[^0-9]/', '', $adminWa);
if (str_starts_with($cleanWa, '0')) {
    $cleanWa = '62' . substr($cleanWa, 1);
}
$waUrl = "https://wa.me/{$cleanWa}?text=" . rawurlencode($waTemplate);
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login - <?= e($appName) ?></title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <script src="https://unpkg.com/lucide@latest"></script>
  <style>
    body { font-family: 'Inter', sans-serif; }
  </style>
</head>
<body class="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 relative selection:bg-blue-500 selection:text-white"
  style="<?= !empty($bgUrl) 
    ? "background-image: linear-gradient({$bgOverlay}, {$bgOverlay}), url('" . e($bgUrl) . "'); background-size: cover; background-position: center; background-repeat: no-repeat;" 
    : "background: radial-gradient(circle at 20% 20%, rgba(37, 99, 235, 0.25) 0%, transparent 40%), radial-gradient(circle at 80% 80%, rgba(147, 51, 234, 0.22) 0%, transparent 40%), linear-gradient(135deg, #090d16 0%, #0f172a 50%, #1e1b4b 100%);" ?>">

  <?php if (empty($bgUrl)): ?>
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 left-1/10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div class="absolute bottom-1/4 right-1/10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
    </div>
  <?php endif; ?>

  <!-- Structured Login Card -->
  <div class="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 relative z-10 transition-all">
    
    <!-- 1. Logo Aplikasi -->
    <div class="flex justify-center mb-3">
      <?php if (!empty($logoUrl)): ?>
        <img src="<?= e($logoUrl) ?>" alt="Logo Aplikasi" class="w-16 h-16 rounded-2xl object-cover border-2 border-slate-100 shadow-md bg-white">
      <?php else: ?>
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
          <i data-lucide="file-code-2" class="w-8 h-8"></i>
        </div>
      <?php endif; ?>
    </div>

    <!-- 2. Nama Aplikasi -->
    <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight text-center">
      <?= e($appName) ?>
    </h1>

    <!-- 3. Subteks Kredensial -->
    <p class="text-xs sm:text-sm text-slate-500 text-center mt-1.5 mb-6 leading-relaxed">
      Silakan masukkan kredensial akun terdaftar Anda untuk melanjutkan.
    </p>

    <!-- Error Alert -->
    <?php if ($errorMessage): ?>
      <div class="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
        <i data-lucide="alert-circle" class="w-4 h-4 text-rose-600 shrink-0 mt-0.5"></i>
        <div class="font-medium leading-relaxed"><?= e($errorMessage) ?></div>
      </div>
    <?php endif; ?>

    <!-- Login Form -->
    <form method="POST" action="login.php" class="space-y-4">
      <!-- 4. Username -->
      <div>
        <label for="usernameInput" class="block text-xs font-bold text-slate-700 mb-1.5">
          Username
        </label>
        <div class="relative">
          <i data-lucide="user" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none"></i>
          <input
            id="usernameInput"
            name="username"
            type="text"
            value="<?= e($_POST['username'] ?? '') ?>"
            placeholder="Masukkan username akun terdaftar"
            class="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
            required
            autocomplete="username"
          />
        </div>
      </div>

      <!-- 5. Kata Sandi -->
      <div>
        <div class="flex items-center justify-between mb-1.5">
          <label for="passwordInput" class="block text-xs font-bold text-slate-700">
            Kata Sandi
          </label>
          <button
            type="button"
            onclick="togglePasswordVisibility()"
            class="text-[11px] text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1"
          >
            <span id="toggleText">Tampilkan</span>
          </button>
        </div>
        <div class="relative">
          <i data-lucide="lock" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none"></i>
          <input
            id="passwordInput"
            name="password"
            type="password"
            placeholder="Masukkan kata sandi akun"
            class="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
            required
            autocomplete="current-password"
          />
        </div>
      </div>

      <!-- 6. Tombol Login -->
      <button
        type="submit"
        class="w-full py-2.5 sm:py-3 px-4 rounded-xl text-xs sm:text-sm font-bold text-white shadow-md transition-all flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 active:scale-98 shadow-blue-500/25 cursor-pointer"
      >
        <span>Login</span>
        <i data-lucide="arrow-right" class="w-4 h-4"></i>
      </button>

      <!-- 7. Belum memiliki akun terdaftar? Daftar Akun Baru -->
      <div class="text-center pt-2">
        <p class="text-xs text-slate-600">
          Belum memiliki akun terdaftar?
          <a
            href="<?= e($waUrl) ?>"
            target="_blank"
            rel="noopener noreferrer"
            class="font-bold text-blue-600 hover:text-blue-800 underline underline-offset-2 inline-flex items-center gap-1 transition-colors"
            title="Hubungi Admin via WhatsApp untuk Pendaftaran Akun"
          >
            <span>Daftar Akun Baru</span>
            <i data-lucide="message-circle" class="w-3.5 h-3.5 text-emerald-600"></i>
          </a>
        </p>
      </div>
    </form>

    <!-- Pintasan Akun Terdaftar (Untuk Testing & Review) -->
    <div class="mt-5 pt-4 border-t border-slate-100">
      <div class="text-[10px] uppercase font-bold text-slate-400 tracking-wider text-center mb-2">
        Pintasan Akun Terdaftar:
      </div>
      <div class="flex items-center justify-center gap-2">
        <button
          type="button"
          onclick="quickFill('admin', 'admin123')"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-medium transition-colors cursor-pointer"
          title="Isi form dengan akun Admin"
        >
          <i data-lucide="shield-check" class="w-3.5 h-3.5 text-amber-600"></i>
          <span>Admin (Full Akses)</span>
        </button>
        <button
          type="button"
          onclick="quickFill('guru_ahmad', 'user123')"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-[11px] font-medium transition-colors cursor-pointer"
          title="Isi form dengan akun User Umum"
        >
          <i data-lucide="user-check" class="w-3.5 h-3.5 text-blue-600"></i>
          <span>User Umum</span>
        </button>
      </div>
    </div>

    <!-- 8. Catatan kaki by DiengMedia -->
    <div class="mt-5 pt-3 border-t border-slate-100 text-center">
      <p class="text-xs text-slate-400 font-medium">
        catatan kaki by DiengMedia
      </p>
    </div>
  </div>

  <script>
    if (window.lucide) lucide.createIcons();

    function togglePasswordVisibility() {
      const pass = document.getElementById('passwordInput');
      const text = document.getElementById('toggleText');
      if (pass.type === 'password') {
        pass.type = 'text';
        text.innerText = 'Sembunyikan';
      } else {
        pass.type = 'password';
        text.innerText = 'Tampilkan';
      }
    }

    function quickFill(u, p) {
      document.getElementById('usernameInput').value = u;
      document.getElementById('passwordInput').value = p;
    }
  </script>
</body>
</html>
