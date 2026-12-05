<?php
declare(strict_types=1);

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/helpers/utils.php';

requireAuth();

$activeNav = 'history';
$user = currentUser();
$isAdminUser = isAdmin();

$pageTitle = $isAdminUser ? 'Riwayat Seluruh Prompt' : 'Prompt Semua Pengguna';
$topbarTitle = $pageTitle;
$topbarSubtitle = 'Arsip blueprint prompt yang telah dihasilkan oleh seluruh pengguna terdaftar';

$db = db();

// Handle Delete Prompt
if (isset($_GET['delete'])) {
    $deleteId = (int)$_GET['delete'];
    $stmt = $db->prepare("SELECT * FROM app_prompts WHERE id = ?");
    $stmt->execute([$deleteId]);
    $targetPrompt = $stmt->fetch();

    if ($targetPrompt) {
        // Hanya Admin atau Pembuat yang dapat menghapus
        if ($isAdminUser || ($targetPrompt['author_id'] == $user['id'])) {
            $db->prepare("DELETE FROM app_prompts WHERE id = ?")->execute([$deleteId]);
            logAudit('DELETE_PROMPT', "Menghapus prompt: {$targetPrompt['title']} (ID: {$deleteId})");
            setFlash('success', "Prompt '{$targetPrompt['title']}' berhasil dihapus.");
        } else {
            setFlash('error', "Anda tidak memiliki izin untuk menghapus prompt ini.");
        }
    }
    header('Location: history.php');
    exit;
}

$search = trim($_GET['q'] ?? '');

$sql = "SELECT * FROM app_prompts WHERE 1=1";
$params = [];

if (!empty($search)) {
    $sql .= " AND (title LIKE ? OR category LIKE ? OR author_name LIKE ? OR description LIKE ?)";
    $params[] = "%{$search}%";
    $params[] = "%{$search}%";
    $params[] = "%{$search}%";
    $params[] = "%{$search}%";
}

$sql .= " ORDER BY created_at DESC";
$stmt = $db->prepare($sql);
$stmt->execute($params);
$prompts = $stmt->fetchAll();

include __DIR__ . '/includes/header.php';
?>

<div class="flex flex-1 min-h-[calc(100vh-4rem)]">
  <?php include __DIR__ . '/includes/sidebar.php'; ?>

  <main class="flex-1 min-w-0 flex flex-col bg-slate-100/70">
    <?php include __DIR__ . '/includes/topbar.php'; ?>

    <div class="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">

      <!-- Header & Search -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-lg font-bold text-slate-900"><?= e($pageTitle) ?></h2>
          <p class="text-xs text-slate-500">Total <?= count($prompts) ?> blueprint prompt tersimpan di database MySQL 8.0</p>
        </div>

        <form method="GET" action="history.php" class="flex items-center gap-2 max-w-md w-full">
          <div class="relative w-full">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3"></i>
            <input 
              type="text" 
              name="q" 
              value="<?= e($search) ?>" 
              placeholder="Cari judul prompt, pembuat, atau kategori..." 
              class="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700">Cari</button>
          <?php if (!empty($search)): ?>
            <a href="history.php" class="px-3 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-200">Reset</a>
          <?php endif; ?>
        </form>
      </div>

      <!-- Prompts Table / List -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <?php if (empty($prompts)): ?>
          <div class="p-12 text-center space-y-3">
            <i data-lucide="inbox" class="w-12 h-12 text-slate-400 mx-auto"></i>
            <h3 class="text-sm font-bold text-slate-700">Belum ada riwayat prompt</h3>
            <p class="text-xs text-slate-500">Mulai buat prompt spesifikasi baru untuk menyimpannya di sini.</p>
            <a href="create.php" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs mt-2">
              <i data-lucide="plus-circle" class="w-4 h-4"></i> Buat Prompt Baru
            </a>
          </div>
        <?php else: ?>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th class="p-4">Aplikasi &amp; Judul</th>
                  <th class="p-4">Kategori</th>
                  <th class="p-4">Pembuat</th>
                  <th class="p-4">Versi</th>
                  <th class="p-4">Tanggal Dibuat</th>
                  <th class="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-600">
                <?php foreach ($prompts as $p): ?>
                  <tr class="hover:bg-slate-50/70 transition-colors">
                    <td class="p-4">
                      <a href="result.php?id=<?= $p['id'] ?>" class="font-bold text-slate-900 hover:text-blue-600 text-sm block leading-tight">
                        <?= e($p['title']) ?>
                      </a>
                      <span class="text-[11px] text-slate-400 line-clamp-1 mt-0.5"><?= e($p['description']) ?></span>
                    </td>
                    <td class="p-4">
                      <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        <?= e($p['category']) ?>
                      </span>
                    </td>
                    <td class="p-4">
                      <div class="font-semibold text-slate-800"><?= e($p['author_name']) ?></div>
                      <span class="text-[10px] <?= $p['author_role'] === 'ADMIN' ? 'text-amber-600 font-semibold' : 'text-slate-400' ?>">
                        <?= e($p['author_role']) ?>
                      </span>
                    </td>
                    <td class="p-4 font-mono font-semibold text-slate-700">
                      v<?= e($p['version']) ?>
                    </td>
                    <td class="p-4 text-slate-500 whitespace-nowrap">
                      <?= formatDate($p['created_at']) ?>
                    </td>
                    <td class="p-4 text-right whitespace-nowrap">
                      <div class="flex items-center justify-end gap-1.5">
                        <a href="result.php?id=<?= $p['id'] ?>" class="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors" title="Buka Prompt">
                          <i data-lucide="eye" class="w-4 h-4"></i>
                        </a>
                        <a href="result.php?id=<?= $p['id'] ?>&download=md" class="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors" title="Unduh Markdown">
                          <i data-lucide="download" class="w-4 h-4"></i>
                        </a>
                        <?php if ($isAdminUser || ($p['author_id'] == $user['id'])): ?>
                          <a 
                            href="history.php?delete=<?= $p['id'] ?>" 
                            onclick="return confirm('Apakah Anda yakin ingin menghapus prompt \'<?= addslashes(e($p['title'])) ?>\'?')"
                            class="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors" 
                            title="Hapus Prompt"
                          >
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                          </a>
                        <?php endif; ?>
                      </div>
                    </td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          </div>
        <?php endif; ?>
      </div>

    </div>

    <?php include __DIR__ . '/includes/footer.php'; ?>
  </main>
</div>
