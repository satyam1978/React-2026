<?php
function getAuthorizationHeader() {
    $headers = null;
    if (isset($_SERVER['Authorization'])) { $headers = trim($_SERVER["Authorization"]); } 
    else if (isset($_SERVER['HTTP_AUTHORIZATION'])) { $headers = trim($_SERVER["HTTP_AUTHORIZATION"]); } 
    else if (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) { $headers = trim($_SERVER['REDIRECT_HTTP_AUTHORIZATION']); }
    elseif (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        $requestHeaders = array_combine(array_map('ucwords', array_keys($requestHeaders)), array_values($requestHeaders));
        if (isset($requestHeaders['Authorization'])) { $headers = trim($requestHeaders['Authorization']); }
    }
    return $headers;
}

function createJWT(array $payload, string $secret) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(json_encode($payload)));
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}

function verifyJWT(string $secret, ?string $token = null) {
    $authHeader = getAuthorizationHeader();
    if ($authHeader && preg_match('/^Bearer\s+(\S+)$/i', $authHeader, $matches)) {
        $jwt = $matches[1];
    } elseif (!empty($_SERVER['HTTP_X_AUTH_TOKEN'])) {
        $jwt = trim($_SERVER['HTTP_X_AUTH_TOKEN']);
    } elseif (is_string($token) && trim($token) !== '') {
        $jwt = trim($token);
    } else {
        return false;
    }
    $tokenParts = explode('.', $jwt);
    if (count($tokenParts) != 3) return false;
    $payload = base64_decode(str_replace(['-', '_'], ['+', '/'], $tokenParts[1]));
    $signatureProvided = $tokenParts[2];
    $signature = hash_hmac('sha256', $tokenParts[0] . "." . $tokenParts[1], $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    if ($base64UrlSignature === $signatureProvided) {
        $data = json_decode($payload, true);
        if (isset($data['exp']) && time() > $data['exp']) return false;
        return $data;
    }
    return false;
}

function verifySession(PDO $pdo, array $tokenData) {
    if (empty($tokenData)) return false;
    $column = $tokenData['device'] === 'mobile' ? 'mobile_token' : 'desktop_token';
    $stmt = $pdo->prepare("SELECT $column FROM users WHERE id = ?");
    $stmt->execute([$tokenData['id']]);
    return $stmt->fetchColumn() === $tokenData['session'];
}

function sanitize(string $input) {
    return htmlspecialchars(strip_tags(trim($input)), ENT_QUOTES, 'UTF-8');
}
?>