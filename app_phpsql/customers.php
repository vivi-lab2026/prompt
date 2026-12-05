<?php
declare(strict_types=1);

/**
 * Halaman Manajemen User Customer & Masa Akses Berlangganan (PHP 8.4 & MySQL 8.0)
 * Khusus Administrator dengan Hak Akses Penuh
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/helpers/utils.php';

requireAdmin();

$activeNav = 'customers';
$pageTitle = 'Manajemen User Customer';
$topbarTitle = 'Manajemen User Customer';
$topbarSubtitle = 'Pengelolaan akun pelanggan, status paket, dan masa akses berlangganan';

$db = db();
$successMsg = null;
$errorMsg = null;

// Helper kalkulasi tanggal berakhir paket
function calculateCustomerEndDate(string $startDate, string $pkg): string {
    $dt = new DateTime($startDate, new DateTimeZone('Asia/Jakarta'));
    if ($pkg === '1 Bulan') {
        $dt->modify('+1 month');
    } elseif ($pkg === '3 Bulan') {
        $dt->modify('+3 months');
    } elseif ($pkg === '1 Tahun') {
        $dt->modify('+1 year');
    }
    return $dt->format('Y-m-d');
}

// Helper evaluasi status
function evaluateStatus(string $endDate, int $isDeactivated): string {
    if ($isDeactivated === 1) return 'Dinonaktifkan';
    $today = (new DateTime('now', new DateTimeZone('Asia/Jakarta')))->format('Y-m-d');
    if ($today > $endDate) return 'Kedaluwarsa';
    
    $endDt = new DateTime($endDate, new DateTimeZone('Asia/Jakarta'));
    $nowDt = new DateTime('now', new DateTimeZone('Asia/Jakarta'));
    $diff = (int)$nowDt->diff($endDt)->format('%r%a');
    if ($diff <= 7 && $diff >= 0) return 'Akan Berakhir';
    return 'Aktif';
}

// Handle Form Submissions
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    // 1. TAMBAH CUSTOMER
    if ($action === 'create') {
        $username = strtolower(trim($_POST['username'] ?? ''));
        $password = trim($_POST['password'] ?? '');
        $noWa = trim($_POST['no_wa'] ?? '');
        $package = $_POST['paket_akses'] ?? '1 Bulan';
        $startDate = !empty($_POST['tanggal_mulai']) ? $_POST['tanggal_mulai'] : (new DateTime('now', new DateTimeZone('Asia/Jakarta')))->format('Y-m-d');
        $endDate = calculateCustomerEndDate($startDate, $package);
        $notes = trim($_POST['admin_notes'] ?? '');

        if (empty($username) || empty($password) || empty($noWa)) {
            $errorMsg = 'Username, kata sandi, dan nomor WhatsApp wajib diisi!';
        } else {
            // Cek keunikan
            $chk = $db->prepare("SELECT id_customer FROM customers WHERE username = ?");
            $chk->execute([$username]);
            if ($chk->fetch()) {
                $errorMsg = "Username '{$username}' sudah digunakan oleh customer lain!";
            } else {
                $hash = password_hash($password, PASSWORD_BCRYPT);
                $uuid = 'cust-' . bin2hex(random_bytes(8));
                $stmt = $db->prepare("
                    INSERT INTO customers (uuid, username, password_hash, no_wa, paket_akses, tanggal_mulai, tanggal_berakhir, status_akun, is_deactivated, admin_notes, created_by)
                    VALUES (?, ?, ?, ?, ?, ?, ?, 'Aktif', 0, ?, 'admin')
                ");
                $stmt->execute([$uuid, $username, $hash, $noWa, $package, $startDate, $endDate, $notes]);
                $newId = (int)$db->lastInsertId();

                // Catat log
                $logStmt = $db->prepare("
                    INSERT INTO subscription_logs (id_customer, username, new_package, start_date, end_date, action, changed_by, notes)
                    VALUES (?, ?, ?, ?, ?, 'PENDAFTARAN', 'admin', 'Pendaftaran customer baru.')
                ");
                $logStmt->execute([$newId, $username, $package, $startDate, $endDate]);

                $successMsg = "User Customer '{$username}' berhasil ditambahkan!";
            }
        }
    }

    // 2. PERPANJANG PAKET
    if ($action === 'renew') {
        $idCustomer = (int)($_POST['id_customer'] ?? 0);
        $newPackage = $_POST['new_package'] ?? '1 Bulan';

        $stmt = $db->prepare("SELECT * FROM customers WHERE id_customer = ?");
        $stmt->execute([$idCustomer]);
        $cust = $stmt->fetch();

        if ($cust) {
            $today = (new DateTime('now', new DateTimeZone('Asia/Jakarta')))->format('Y-m-d');
            $isExpired = ($today > $cust['tanggal_berakhir']);
            
            // Aturan perpanjangan: jika aktif dimulai dari tanggal berakhir sebelumnya, jika expired dari hari ini
            $startDate = $isExpired ? $today : $cust['tanggal_berakhir'];
            $endDate = calculateCustomerEndDate($startDate, $newPackage);
            $newStatus = evaluateStatus($endDate, (int)$cust['is_deactivated']);

            $upd = $db->prepare("
                UPDATE customers 
                SET paket_akses = ?, tanggal_mulai = ?, tanggal_berakhir = ?, status_akun = ?
                WHERE id_customer = ?
            ");
            $upd->execute([$newPackage, $startDate, $endDate, $newStatus, $idCustomer]);

            // Log
            $logStmt = $db->prepare("
                INSERT INTO subscription_logs (id_customer, username, old_package, new_package, start_date, end_date, action, changed_by, notes)
                VALUES (?, ?, ?, ?, ?, ?, 'PERPANJANG', 'admin', ?)
            ");
            $logStmt->execute([$idCustomer, $cust['username'], $cust['paket_akses'], $newPackage, $startDate, $endDate, "Perpanjangan paket ke {$newPackage}"]);

            $successMsg = "Paket customer '{$cust['username']}' berhasil diperpanjang ke {$newPackage}!";
        }
    }

    // 3. TOGGLE AKTIF / NONAKTIF
    if ($action === 'toggle_status') {
        $idCustomer = (int)($_POST['id_customer'] ?? 0);
        $stmt = $db->prepare("SELECT * FROM customers WHERE id_customer = ?");
        $stmt->execute([$idCustomer]);
        $cust = $stmt->fetch();

        if ($cust) {
            $newState = $cust['is_deactivated'] ? 0 : 1;
            $newStatus = evaluateStatus($cust['tanggal_berakhir'], $newState);

            $upd = $db->prepare("UPDATE customers SET is_deactivated = ?, status_akun = ? WHERE id_customer = ?");
            $upd->execute([$newState, $newStatus, $idCustomer]);

            $actionName = $newState ? 'NONAKTIF' : 'AKTIVASI';
            $logStmt = $db->prepare("
                INSERT INTO subscription_logs (id_customer, username, new_package, start_date, end_date, action, changed_by, notes)
                VALUES (?, ?, ?, ?, ?, ?, 'admin', ?)
            ");
            $logStmt->execute([$idCustomer, $cust['username'], $cust['paket_akses'], $cust['tanggal_mulai'], $cust['tanggal_berakhir'], $actionName, $newState ? 'Akses dicabut manual oleh admin' : 'Akses diaktifkan kembali']);

            $successMsg = $newState ? "Akses customer '{$cust['username']}' dinonaktifkan." : "Akses customer '{$cust['username']}' diaktifkan kembali.";
        }
    }

    // 4. RESET PASSWORD
    if ($action === 'reset_password') {
        $idCustomer = (int)($_POST['id_customer'] ?? 0);
        $newPass = trim($_POST['new_password'] ?? '');
        if (empty($newPass)) {
            $newPass = 'cust' . random_int(100000, 999999);
        }

        $hash = password_hash($newPass, PASSWORD_BCRYPT);
        $stmt = $db->prepare("UPDATE customers SET password_hash = ? WHERE id_customer = ?");
        $stmt->execute([$hash, $idCustomer]);

        $successMsg = "Kata sandi customer berhasil direset menjadi: {$newPass}";
    }

    // 5. HAPUS CUSTOMER
    if ($action === 'delete') {
        $idCustomer = (int)($_POST['id_customer'] ?? 0);
        $stmt = $db->prepare("DELETE FROM customers WHERE id_customer = ?");
        $stmt->execute([$idCustomer]);
        $successMsg = "Customer berhasil dihapus dari sistem.";
    }
}

// Ambil data pelanggan
$query = "SELECT * FROM customers ORDER BY id_customer DESC";
$customersList = $db->query($query)->fetchAll();

// Update status realtime di view
foreach ($customersList as &$c) {
    $c['status_akun'] = evaluateStatus($c['tanggal_berakhir'], (int)$c['is_deactivated']);
}
unset($c);

// Ambil riwayat
$logs = $db->query("SELECT * FROM subscription_logs ORDER BY id DESC LIMIT 50")->fetchAll();

include __DIR__ . '/includes/header.php';
?>

<div class="flex h-screen overflow-hidden bg-slate-900 font-sans text-slate-100">
  <?php include __DIR__ . '/includes/sidebar.php'; ?>

  <div class="flex-1 flex flex-col min-w-0 overflow-y-auto bg-slate-100 text-slate-900">
    <?php include __DIR__ . '/includes/topbar.php'; ?>

    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      
      <!-- Alert Pesan Sukses / Error -->
      <?php if ($successMsg): ?>
        <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <i data-lucide="check-circle" class="w-4 h-4 text-emerald-600 shrink-0"></i>
          <span><?= e($successMsg) ?></span>
        </div>
      <?php endif; ?>

      <?php if ($errorMsg): ?>
        <div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <i data-lucide="alert-circle" class="w-4 h-4 text-rose-600 shrink-0"></i>
          <span><?= e($errorMsg) ?></span>
        </div>
      <?php endif; ?>

      <!-- Header Card -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
            <i data-lucide="users" class="w-6 h-6"></i>
          </div>
          <div>
            <h1 class="text-xl font-black text-slate-900">Manajemen User Customer (Akses Umum)</h1>
            <p className="text-xs text-slate-500">Kelola masa berlangganan, paket akses, dan pembatasan otomatis</p>
          </div>
        </div>

        <div>
          <button 
            type="button" 
            onclick="document.getElementById('modalAddCustomer').classList.remove('hidden')" 
            class="px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/30 transition-all flex items-center gap-2"
          >
            <i data-lucide="user-plus" class="w-4 h-4"></i>
            <span>Tambah User Customer</span>
          </button>
        </div>
      </div>

      <!-- Tabel Daftar Customer -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 class="font-bold text-sm text-slate-900">Daftar Pelanggan Berlangganan (<?= count($customersList) ?>)</h2>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[11px]">
                <th class="py-3 px-3.5 text-center w-12">No.</th>
                <th class="py-3 px-3.5">Username</th>
                <th class="py-3 px-3.5">Password</th>
                <th class="py-3 px-3.5">Nomor WhatsApp</th>
                <th class="py-3 px-3.5 text-center">Paket Akses</th>
                <th class="py-3 px-3.5">Mulai Akses</th>
                <th class="py-3 px-3.5">Berakhir</th>
                <th class="py-3 px-3.5 text-center">Status Akses</th>
                <th class="py-3 px-3.5 text-center w-48">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <?php if (empty($customersList)): ?>
                <tr>
                  <td colspan="9" class="py-12 text-center text-slate-400">Belum ada user customer terdaftar.</td>
                </tr>
              <?php else: ?>
                <?php foreach ($customersList as $idx => $c): ?>
                  <tr class="hover:bg-slate-50/80">
                    <td class="py-3 px-3.5 text-center text-slate-400"><?= $idx + 1 ?></td>
                    <td class="py-3 px-3.5 font-bold font-mono text-blue-700"><?= e($c['username']) ?></td>
                    <td class="py-3 px-3.5 text-slate-500 font-mono">••••••••</td>
                    <td class="py-3 px-3.5">
                      <a href="https://wa.me/<?= preg_replace('/[^0-9]/', '', $c['no_wa']) ?>" target="_blank" class="text-emerald-700 font-medium hover:underline flex items-center gap-1">
                        <i data-lucide="phone" class="w-3 h-3 text-emerald-600"></i>
                        <span><?= e($c['no_wa']) ?></span>
                      </a>
                    </td>
                    <td class="py-3 px-3.5 text-center">
                      <span class="px-2 py-0.5 rounded font-bold text-[10px] bg-slate-100 border border-slate-200"><?= e($c['paket_akses']) ?></span>
                    </td>
                    <td class="py-3 px-3.5 text-slate-600"><?= e($c['tanggal_mulai']) ?></td>
                    <td class="py-3 px-3.5 font-bold text-slate-900"><?= e($c['tanggal_berakhir']) ?> (23:59 WIB)</td>
                    <td class="py-3 px-3.5 text-center">
                      <?php if ($c['status_akun'] === 'Aktif'): ?>
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Aktif</span>
                      <?php elseif ($c['status_akun'] === 'Akan Berakhir'): ?>
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Akan Berakhir</span>
                      <?php elseif ($c['status_akun'] === 'Kedaluwarsa'): ?>
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Kedaluwarsa</span>
                      <?php else: ?>
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-300">Dinonaktifkan</span>
                      <?php endif; ?>
                    </td>
                    <td class="py-3 px-3.5 text-center">
                      <div class="flex items-center justify-center gap-1">
                        <!-- Perpanjang Modal Trigger -->
                        <button 
                          onclick="openRenewModal(<?= $c['id_customer'] ?>, '<?= e($c['username']) ?>', '<?= e($c['paket_akses']) ?>')"
                          class="px-2 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold hover:bg-emerald-100"
                        >
                          Perpanjang
                        </button>

                        <!-- Toggle Status -->
                        <form method="POST" onsubmit="return confirm('Ubah status aktif/nonaktif akun ini?')" class="inline">
                          <input type="hidden" name="action" value="toggle_status">
                          <input type="hidden" name="id_customer" value="<?= $c['id_customer'] ?>">
                          <button type="submit" class="p-1 rounded <?= $c['is_deactivated'] ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700' ?>" title="Toggle Aktif/Nonaktif">
                            <i data-lucide="power" class="w-3.5 h-3.5"></i>
                          </button>
                        </form>

                        <!-- Reset Password -->
                        <form method="POST" onsubmit="return confirm('Reset password akun ini?')" class="inline">
                          <input type="hidden" name="action" value="reset_password">
                          <input type="hidden" name="id_customer" value="<?= $c['id_customer'] ?>">
                          <button type="submit" class="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600" title="Reset Password">
                            <i data-lucide="key" class="w-3.5 h-3.5"></i>
                          </button>
                        </form>

                        <!-- Hapus -->
                        <form method="POST" onsubmit="return confirm('Hapus customer ini secara permanen?')" class="inline">
                          <input type="hidden" name="action" value="delete">
                          <input type="hidden" name="id_customer" value="<?= $c['id_customer'] ?>">
                          <button type="submit" class="p-1 rounded bg-slate-100 hover:bg-rose-50 text-rose-600" title="Hapus">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                <?php endforeach; ?>
              <?php endif; ?>
            </tbody>
          </table>
        </div>
      </div>

    </main>

    <?php include __DIR__ . '/includes/footer.php'; ?>
  </div>
</div>

<!-- Modal Tambah Customer -->
<div id="modalAddCustomer" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
  <div class="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl">
    <div class="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
      <h3 class="font-bold text-sm text-slate-900">Tambah Customer Baru</h3>
      <button onclick="document.getElementById('modalAddCustomer').classList.add('hidden')" class="text-slate-400 hover:text-slate-700">&times;</button>
    </div>
    <form method="POST" class="space-y-3 text-xs">
      <input type="hidden" name="action" value="create">
      <div>
        <label class="block font-bold text-slate-700 mb-1">Username (Unik)</label>
        <input type="text" name="username" required placeholder="pt_sukses_abadi" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono">
      </div>
      <div>
        <label class="block font-bold text-slate-700 mb-1">Kata Sandi</label>
        <input type="text" name="password" required value="customer123" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono">
      </div>
      <div>
        <label class="block font-bold text-slate-700 mb-1">Nomor WhatsApp</label>
        <input type="tel" name="no_wa" required placeholder="081234567890" class="w-full px-3 py-2 rounded-xl border border-slate-300">
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="block font-bold text-slate-700 mb-1">Paket Akses</label>
          <select name="paket_akses" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold">
            <option value="1 Bulan">1 Bulan</option>
            <option value="3 Bulan">3 Bulan</option>
            <option value="1 Tahun">1 Tahun</option>
          </select>
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">Tanggal Mulai</label>
          <input type="date" name="tanggal_mulai" value="<?= (new DateTime('now', new DateTimeZone('Asia/Jakarta')))->format('Y-m-d') ?>" class="w-full px-3 py-2 rounded-xl border border-slate-300">
        </div>
      </div>
      <div>
        <label class="block font-bold text-slate-700 mb-1">Catatan Admin</label>
        <textarea name="admin_notes" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-300"></textarea>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="document.getElementById('modalAddCustomer').classList.add('hidden')" class="px-4 py-2 rounded-xl text-slate-600">Batal</button>
        <button type="submit" class="px-4 py-2 rounded-xl font-bold bg-blue-600 text-white">Simpan Customer</button>
      </div>
    </form>
  </div>
</div>

<!-- Modal Perpanjang Paket -->
<div id="modalRenewCustomer" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
  <div class="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl">
    <div class="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
      <h3 class="font-bold text-sm text-slate-900">Perpanjang Paket</h3>
      <button onclick="document.getElementById('modalRenewCustomer').classList.add('hidden')" class="text-slate-400 hover:text-slate-700">&times;</button>
    </div>
    <form method="POST" class="space-y-3 text-xs">
      <input type="hidden" name="action" value="renew">
      <input type="hidden" name="id_customer" id="renewIdCustomer" value="">
      <p id="renewUsernameLabel" class="font-bold text-slate-800 text-sm font-mono"></p>
      <div>
        <label class="block font-bold text-slate-700 mb-1">Pilih Paket Baru:</label>
        <select name="new_package" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold">
          <option value="1 Bulan">1 Bulan</option>
          <option value="3 Bulan">3 Bulan</option>
          <option value="1 Tahun">1 Tahun</option>
        </select>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="document.getElementById('modalRenewCustomer').classList.add('hidden')" class="px-4 py-2 rounded-xl text-slate-600">Batal</button>
        <button type="submit" class="px-4 py-2 rounded-xl font-bold bg-emerald-600 text-white">Simpan Perpanjangan</button>
      </div>
    </form>
  </div>
</div>

<script>
function openRenewModal(id, username, pkg) {
  document.getElementById('renewIdCustomer').value = id;
  document.getElementById('renewUsernameLabel').innerText = '@' + username;
  document.getElementById('modalRenewCustomer').classList.remove('hidden');
}
</script>
