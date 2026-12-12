<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Require the manual files you provided
require_once __DIR__ . '/../PHPMailer/PHPMailer.php';
require_once __DIR__ . '/../PHPMailer/Exception.php';
require_once __DIR__ . '/../PHPMailer/SMTP.php';

// FIX: Added 'string' type hints to $to, $subject, and $body
function sendEmail(string $to, string $subject, string $body) {
    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host = 'smtp.gmail.com';
        $mail->SMTPAuth = true;
        
        // IMPORTANT: Replace with your actual Gmail and 16-character App Password
        $mail->Username = 'satyamtripathi20120130@gmail.com'; 
        $mail->Password = 'jwna gwsb bvhk unvt'; 
        
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = 587;

        $mail->setFrom('satyamtripathi20120130@gmail.com', 'DryPad Security');
        $mail->addAddress($to);

        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body    = $body;

        $mail->send();
        return true;
    } catch (Exception $e) {
        return false;
    }
}
?>