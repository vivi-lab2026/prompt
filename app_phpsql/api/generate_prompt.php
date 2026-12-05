<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../helpers/utils.php';
require_once __DIR__ . '/../helpers/prompt_generator.php';
require_once __DIR__ . '/../helpers/schema_generator.php';
require_once __DIR__ . '/../helpers/gas_generator.php';

requireAuth();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Metode HTTP tidak diizinkan.'], 405);
}

$input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

$appName = trim($input['appName'] ?? 'Aplikasi Google Apps Script');
$category = $input['category'] ?? 'Sistem Informasi';
$description = trim($input['description'] ?? '');
$backend = $input['backend'] ?? 'Google Apps Script dan Google Sheets';
$detailLevel = $input['detailLevel'] ?? 'Lengkap/Profesional';
$features = $input['features'] ?? [];
$colorTheme = $input['colorTheme'] ?? [];

if (empty($description)) {
    jsonResponse(['error' => 'Deskripsi kebutuhan aplikasi wajib diisi.'], 400);
}

try {
    $schemas = generateDatabaseSchema([
        'appName' => $appName,
        'description' => $description,
        'category' => $category,
        'selectedFeatures' => $features
    ]);

    $promptText = synthesizeMasterPrompt([
        'appName' => $appName,
        'category' => $category,
        'description' => $description,
        'backend' => $backend,
        'detailLevel' => $detailLevel,
        'selectedFeatures' => $features,
        'colorTheme' => $colorTheme,
        'databaseSchema' => $schemas
    ]);

    $gasCode = generateGasDatabaseSetupCode($appName, $schemas);

    jsonResponse([
        'success' => true,
        'prompt' => $promptText,
        'schemas' => $schemas,
        'gasCode' => $gasCode
    ]);
} catch (\Throwable $e) {
    jsonResponse(['error' => 'Gagal menghasilkan prompt: ' . $e->getMessage()], 500);
}
