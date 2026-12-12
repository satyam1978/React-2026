<?php
define('DB_HOST', getenv('DB_HOST') ?: 'sql211.infinityfree.com');
define('DB_USER', getenv('DB_USER') ?: 'if0_42518492');
define('DB_PASS', getenv('DB_PASS') ?: 'Ss3WeLbV2d');
define('DB_NAME', getenv('DB_NAME') ?: 'if0_42518492_drypad_db');
define('JWT_SECRET', getenv('JWT_SECRET') ?: 'super_secret_drypad_key_change_this_in_production');

function getDBConnection() {
    try {
        $pdo = new PDO(
            "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]
        );
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->exec("SET time_zone = '+00:00'");
        return $pdo;
    } catch (PDOException $e) {
        error_log('DryPad database connection failed: ' . $e->getMessage());
        throw new RuntimeException('Database connection failed');
    }
}
?>