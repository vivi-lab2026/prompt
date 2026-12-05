<?php
declare(strict_types=1);

/**
 * Konfigurasi Global & Pengaturan Aplikasi dari MySQL (PHP 8.4)
 */

require_once __DIR__ . '/database.php';

class AppConfig {
    private static array $cache = [];
    private static bool $loaded = false;

    private static array $defaults = [
        'appName' => 'GAS PROMPT BUILDER AI',
        'authorName' => 'Pengembang GAS',
        'organizationName' => 'DiengMedia',
        'defaultTimezone' => 'Asia/Jakarta',
        'preferredCssFramework' => 'Bootstrap 5 CDN',
        'defaultDetailLevel' => 'Lengkap/Profesional',
        'exportFormat' => 'markdown',
        'sheetNamingStyle' => 'UPPERCASE',
        'useGeminiAiIfAvailable' => '1',
        'appLogoUrl' => '',
        'loginBackgroundUrl' => '',
        'loginBackgroundOverlay' => 'rgba(15, 23, 42, 0.75)',
        'adminWhatsapp' => '6281234567890',
        'whatsappMessageTemplate' => 'Halo Admin, saya ingin mendaftar akun baru untuk aplikasi GAS Prompt Builder AI. Mohon bantuannya untuk pembuatan username dan kata sandi. Terima kasih!',
        'migrationPin' => '654321'
    ];

    public static function load(): void {
        if (self::$loaded) return;
        try {
            $db = db();
            $stmt = $db->query("SELECT setting_key, setting_value FROM app_settings");
            $rows = $stmt->fetchAll();
            foreach ($rows as $row) {
                self::$cache[$row['setting_key']] = $row['setting_value'];
            }
            self::$loaded = true;
        } catch (\Throwable $e) {
            self::$cache = self::$defaults;
            self::$loaded = true;
        }
    }

    public static function get(string $key, mixed $fallback = null): mixed {
        self::load();
        return self::$cache[$key] ?? self::$defaults[$key] ?? $fallback;
    }

    public static function set(string $key, mixed $value): bool {
        self::load();
        try {
            $db = db();
            $stmt = $db->prepare("INSERT INTO app_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()");
            $res = $stmt->execute([$key, (string)$value]);
            self::$cache[$key] = (string)$value;
            return $res;
        } catch (\Throwable $e) {
            return false;
        }
    }
}

function setting(string $key, mixed $fallback = null): mixed {
    return AppConfig::get($key, $fallback);
}
