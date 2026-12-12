<?php
ini_set('display_errors', '0');
ini_set('log_errors', '1');

$allowed_origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '*';
header("Access-Control-Allow-Origin: $allowed_origin");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Auth-Token");
header("Content-Type: application/json; charset=utf-8");

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {
    require_once __DIR__ . '/config/database.php';
    require_once __DIR__ . '/utils/jwt_helper.php';
    require_once __DIR__ . '/utils/mailer.php';
    require_once __DIR__ . '/controllers/AuthController.php';
    require_once __DIR__ . '/controllers/NoteController.php';
    require_once __DIR__ . '/controllers/ShareController.php';
    require_once __DIR__ . '/controllers/ReminderController.php';
    require_once __DIR__ . '/controllers/AiAssistantController.php';

    $pdo = getDBConnection();
    $data = json_decode(file_get_contents('php://input'), true);

    if (!is_array($data) || !isset($data['action']) || !is_string($data['action'])) {
        http_response_code(400);
        echo json_encode(["success" => false, "error" => "Invalid request"]);
        exit;
    }

    $action = $data['action'];

    switch ($action) {
        case 'check_user': AuthController::checkUser($pdo, $data); break;
        // FIX: Matched the route name strictly to what React is sending
        case 'send_otp_email': AuthController::sendOtpEmail($pdo, $data); break; 
        case 'register': AuthController::register($pdo, $data); break;
        case 'login': AuthController::login($pdo, $data, JWT_SECRET); break;
        case 'reset_password': AuthController::resetPassword($pdo, $data); break;
        case 'verify_backup_code': AuthController::verifyBackupCode($pdo, $data); break;
        case 'get_shared_notes': ShareController::getSharedNotes($pdo, $data); break;
        case 'save_shared_note': ShareController::saveSharedNote($pdo, $data); break;
        
        default:
            $tokenData = verifyJWT(JWT_SECRET, $data['token'] ?? null);
            if (!$tokenData || !verifySession($pdo, $tokenData)) { 
                echo json_encode(["success" => false, "error" => "Session expired from another login"]); exit; 
            }
            switch ($action) {
                case 'enable_2fa': AuthController::enable2FA($pdo, $tokenData); break;
                case 'disable_2fa': AuthController::disable2FA($pdo, $tokenData); break;
                case 'get_notes': NoteController::getNotes($pdo, $tokenData); break;
                case 'save_note': NoteController::saveNote($pdo, $data, $tokenData); break;
                case 'delete_note': NoteController::deleteNote($pdo, $data, $tokenData); break;
                case 'delete_all_notes': NoteController::deleteAllNotes($pdo, $tokenData); break;
                case 'create_share': ShareController::createShare($pdo, $data, $tokenData); break;
                case 'get_reminders': ReminderController::getReminders($pdo, $tokenData); break;
                case 'create_reminder': ReminderController::createReminder($pdo, $data, $tokenData); break;
                case 'delete_reminder': ReminderController::deleteReminder($pdo, $data, $tokenData); break;
                case 'get_ai_history': AiAssistantController::getHistory($pdo, $tokenData); break;
                case 'ask_ai': AiAssistantController::ask($pdo, $data, $tokenData); break;
                case 'clear_ai_history': AiAssistantController::clearHistory($pdo, $tokenData); break;
                default: echo json_encode(["error" => "Unknown action"]);
            }
            break;
    }
} catch (Throwable $e) {
    error_log(sprintf(
        'DryPad API error: %s in %s:%d',
        $e->getMessage(),
        $e->getFile(),
        $e->getLine()
    ));
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "Server error occurred."]);
}
?>