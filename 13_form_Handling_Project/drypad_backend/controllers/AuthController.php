<?php
class AuthController {
    public static function checkUser(PDO $pdo, array $data) {
        $email = filter_var(sanitize($data['email']), FILTER_SANITIZE_EMAIL);
        $phone = sanitize($data['phone']);
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? OR phone = ?");
        $stmt->execute([$email, $phone]);
        echo json_encode(["success" => true, "exists" => (bool)$stmt->fetch()]);
    }

    // --- FIX: Renamed to sendOtpEmail and safely grabs the code from React ---
    public static function sendOtpEmail(PDO $pdo, array $data) {
        $loginId = sanitize($data['loginId']);
        $code = sanitize($data['code']); // Grabs the exact code React generated
        $emailTo = $loginId;
        
        if (!filter_var($loginId, FILTER_VALIDATE_EMAIL)) {
            $stmt = $pdo->prepare("SELECT email FROM users WHERE phone = ?");
            $stmt->execute([$loginId]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($user) { $emailTo = $user['email']; } 
            else { echo json_encode(["success" => false, "error" => "User not found"]); return; }
        }

        $subject = "Your DryPad Verification Code";
        $body = "<h2>DryPad Security</h2><p>Your secure verification code is: <strong style='font-size: 24px; letter-spacing: 2px;'>$code</strong></p><p>This code is valid for your current session.</p>";
        
        if (sendEmail($emailTo, $subject, $body)) {
            echo json_encode(["success" => true]);
        } else {
            echo json_encode(["success" => false, "error" => "Failed to send email."]);
        }
    }

    public static function register(PDO $pdo, array $data) {
        $name = sanitize($data['name']);
        $email = filter_var(sanitize($data['email']), FILTER_SANITIZE_EMAIL);
        $phone = sanitize($data['phone']);
        $gender = sanitize($data['gender']);
        
        $stmt = $pdo->prepare("INSERT INTO users (name, email, phone, gender, password, has_2fa) VALUES (?, ?, ?, ?, ?, 0)");
        $stmt->execute([$name, $email, $phone, $gender, password_hash($data['password'], PASSWORD_DEFAULT)]);
        
        // --- Auto-send Welcome Email ---
        $subject = "Welcome to DryPad!";
        $body = "<h2>Welcome aboard, $name!</h2><p>Your DryPad account has been successfully created. You can now securely lock, encrypt, and sync your notes.</p>";
        sendEmail($email, $subject, $body);

        echo json_encode(["success" => true]);
    }

    public static function login(PDO $pdo, array $data, string $secret) {
        $loginId = sanitize($data['loginId']);
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ? OR phone = ?");
        $stmt->execute([$loginId, $loginId]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user && password_verify($data['password'], $user['password'])) {
            unset($user['password']); unset($user['backup_codes']); unset($user['desktop_token']); unset($user['mobile_token']);
            
            $userAgent = $_SERVER['HTTP_USER_AGENT'] ?? '';
            $isMobile = preg_match('/Mobile|Android|BlackBerry|iPhone|iPad|iPod/i', $userAgent);
            $deviceType = $isMobile ? 'mobile' : 'desktop';
            $expTime = $isMobile ? (time() + 172800) : (time() + 345600); 
            $sessionToken = bin2hex(random_bytes(16)); 

            $column = $isMobile ? 'mobile_token' : 'desktop_token';
            $stmt = $pdo->prepare("UPDATE users SET $column = ? WHERE id = ?");
            $stmt->execute([$sessionToken, $user['id']]);

            $token = createJWT(['id' => $user['id'], 'email' => $user['email'], 'device' => $deviceType, 'session' => $sessionToken, 'exp' => $expTime], $secret);
            echo json_encode(["success" => true, "user" => $user, "token" => $token]);
        } else {
            echo json_encode(["success" => false, "error" => "Invalid credentials"]);
        }
    }

    public static function resetPassword(PDO $pdo, array $data) {
        $loginId = sanitize($data['loginId']);
        $newPassword = password_hash($data['password'], PASSWORD_DEFAULT);
        $stmt = $pdo->prepare("UPDATE users SET password = ?, desktop_token = NULL, mobile_token = NULL WHERE email = ? OR phone = ?");
        $stmt->execute([$newPassword, $loginId, $loginId]);
        echo json_encode(["success" => true]);
    }

    public static function verifyBackupCode(PDO $pdo, array $data) {
        $email = sanitize($data['email']);
        $code = sanitize($data['code']);
        $stmt = $pdo->prepare("SELECT id, backup_codes FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user && $user['backup_codes']) {
            $codes = json_decode($user['backup_codes'], true);
            if (in_array($code, $codes)) {
                $codes = array_values(array_diff($codes, [$code]));
                $stmt2 = $pdo->prepare("UPDATE users SET backup_codes = ? WHERE id = ?");
                $stmt2->execute([json_encode($codes), $user['id']]);
                echo json_encode(["success" => true]);
                return;
            }
        }
        echo json_encode(["success" => false, "error" => "Invalid code"]);
    }

    public static function enable2FA(PDO $pdo, array $tokenData) {
        $codes = [];
        for ($i = 0; $i < 8; $i++) { $codes[] = (string) random_int(10000000, 99999999); }
        $stmt = $pdo->prepare("UPDATE users SET has_2fa = 1, backup_codes = ? WHERE id = ?");
        $stmt->execute([json_encode($codes), $tokenData['id']]);
        echo json_encode(["success" => true, "codes" => $codes]);
    }

    public static function disable2FA(PDO $pdo, array $tokenData) {
        $stmt = $pdo->prepare("UPDATE users SET has_2fa = 0, backup_codes = NULL WHERE id = ?");
        $stmt->execute([$tokenData['id']]);
        echo json_encode(["success" => true]);
    }
}
?>