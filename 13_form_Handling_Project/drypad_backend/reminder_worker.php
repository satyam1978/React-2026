<?php
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/mailer.php';

$pdo = getDBConnection();
$pdo->exec("SET time_zone = '+00:00'");
$stmt = $pdo->query(
    "SELECT id, note_title, email_subject, recipients_json, scheduled_at
     FROM note_reminders
     WHERE (status = 'scheduled' AND scheduled_at <= UTC_TIMESTAMP())
        OR (status = 'sending' AND processing_at < UTC_TIMESTAMP() - INTERVAL 15 MINUTE)
     ORDER BY scheduled_at ASC
     LIMIT 50"
);
$dueReminders = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($dueReminders as $reminder) {
    $claim = $pdo->prepare(
        "UPDATE note_reminders SET status = 'sending', processing_at = UTC_TIMESTAMP()
         WHERE id = ? AND (
             (status = 'scheduled' AND scheduled_at <= UTC_TIMESTAMP())
             OR (status = 'sending' AND processing_at < UTC_TIMESTAMP() - INTERVAL 15 MINUTE)
         )"
    );
    $claim->execute([$reminder['id']]);
    if ($claim->rowCount() !== 1) {
        continue;
    }

    $recipients = json_decode($reminder['recipients_json'], true);
    if (!is_array($recipients) || count($recipients) === 0) {
        $complete = false;
    } else {
        $scheduledDate = new DateTimeImmutable($reminder['scheduled_at'], new DateTimeZone('UTC'));
        $dateText = $scheduledDate->format('D, M j, Y \a\t g:i A') . ' UTC';
        $title = htmlspecialchars($reminder['note_title'], ENT_QUOTES, 'UTF-8');
        $emailSubject = preg_replace('/[\r\n]+/', ' ', $reminder['email_subject']);
        $body = '<h2>DryPad note reminder</h2>'
            . '<p>It is time to review your note: <strong>' . $title . '</strong>.</p>'
            . '<p>Scheduled for ' . htmlspecialchars($dateText, ENT_QUOTES, 'UTF-8') . '.</p>'
            . '<p><a href="https://drypad.site/signin">Open DryPad</a></p>';

        $complete = true;
        foreach ($recipients as $recipient) {
            if (!is_string($recipient) || !sendEmail($recipient, $emailSubject, $body)) {
                $complete = false;
            }
        }
    }

    $status = $complete ? 'sent' : 'failed';
    $finish = $pdo->prepare(
        "UPDATE note_reminders SET status = ?, processing_at = NULL, sent_at = ?
         WHERE id = ? AND status = 'sending'"
    );
    $finish->execute([
        $status,
        $complete ? gmdate('Y-m-d H:i:s') : null,
        $reminder['id']
    ]);

    if (!$complete) {
        fwrite(STDERR, "Reminder {$reminder['id']} could not be delivered to every recipient.\n");
    }
}
?>
