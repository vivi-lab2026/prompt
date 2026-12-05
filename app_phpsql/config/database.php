<?php
declare(strict_types=1);

/**
 * Konfigurasi Koneksi Database MySQL 8.0 via PDO (PHP 8.4)
 * GAS PROMPT BUILDER AI - Clone PHP Native
 */

class Database {
    private static ?PDO $instance = null;

    public static function getConnection(): PDO {
        if (self::$instance !== null) {
            return self::$instance;
        }

        // Baca dari environment atau default XAMPP/Laragon
        $host = getenv('DB_HOST') ?: '127.0.0.1';
        $port = getenv('DB_PORT') ?: '3306';
        $dbname = getenv('DB_NAME') ?: 'gas_prompt_builder';
        $username = getenv('DB_USER') ?: 'root';
        $password = getenv('DB_PASS') !== false ? getenv('DB_PASS') : '';

        $dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
        ];

        try {
            self::$instance = new PDO($dsn, $username, $password, $options);
            return self::$instance;
        } catch (PDOException $e) {
            // Cek jika database belum dibuat, berikan panduan instan
            $errorMsg = $e->getMessage();
            if (str_contains($errorMsg, 'Unknown database') || $e->getCode() === 1049) {
                header('Location: migrate.php?auto_create=1');
                exit;
            }
            throw new RuntimeException("Koneksi MySQL Gagal: " . $e->getMessage(), (int)$e->getCode());
        }
    }
}

function db(): PDO {
    return Database::getConnection();
}
