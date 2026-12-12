<?php
class ReminderController {
    public static function getReminders(PDO $pdo, array $tokenData) {
        $stmt = $pdo->prepare(
            "SELECT id, note_id, note_title, recipients_json, scheduled_at, status, created_at
             FROM note_reminders WHERE owner_id = ? ORDER BY scheduled_at ASC"
        );
        $stmt->execute([$tokenData['id']]);
        $reminders = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $recipients = json_decode($row['recipients_json'], true);
            if (!is_array($recipients)) {
                throw new RuntimeException("Stored reminder recipients are invalid.");
            }
            $reminders[] = self::formatReminder($row, $recipients);
        }
        echo json_encode(["success" => true, "reminders" => $reminders]);
    }

    public static function createReminder(PDO $pdo, array $data, array $tokenData) {
        $noteId = isset($data['note_id']) ? (string)$data['note_id'] : '';
        $recipients = $data['recipients'] ?? null;
        $scheduledAtInput = $data['scheduled_at'] ?? null;
        if (!ctype_digit($noteId) || (int)$noteId < 1) {
            echo json_encode(["success" => false, "error" => "Select a valid note."]);
            return;
        }
        if (!is_array($recipients) || count($recipients) < 1 || count($recipients) > 20) {
            echo json_encode(["success" => false, "error" => "Add between 1 and 20 email recipients."]);
            return;
        }
        if (!is_string($scheduledAtInput) || trim($scheduledAtInput) === '') {
            echo json_encode(["success" => false, "error" => "Choose a valid reminder date and time."]);
            return;
        }

        $validatedRecipients = [];
        foreach ($recipients as $recipient) {
            if (!is_string($recipient)) {
                echo json_encode(["success" => false, "error" => "One or more email addresses are invalid."]);
                return;
            }
            $email = strtolower(trim($recipient));
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                echo json_encode(["success" => false, "error" => "One or more email addresses are invalid."]);
                return;
            }
            $validatedRecipients[$email] = $email;
        }
        $validatedRecipients = array_values($validatedRecipients);

        $scheduledAt = new DateTimeImmutable($scheduledAtInput);
        $now = new DateTimeImmutable('now', new DateTimeZone('UTC'));
        if ($scheduledAt <= $now) {
            echo json_encode(["success" => false, "error" => "Choose a date and time in the future."]);
            return;
        }
        $scheduledAtUtc = $scheduledAt->setTimezone(new DateTimeZone('UTC'));

        $stmt = $pdo->prepare(
            "SELECT title FROM notes WHERE id = ? AND user_id = ? AND is_deleted = 0 LIMIT 1"
        );
        $stmt->execute([$noteId, $tokenData['id']]);
        $noteTitle = $stmt->fetchColumn();
        if ($noteTitle === false) {
            echo json_encode(["success" => false, "error" => "That note is unavailable or has been deleted."]);
            return;
        }
        $noteTitle = trim((string)$noteTitle) !== '' ? $noteTitle : 'Untitled note';

        $recipientsJson = json_encode($validatedRecipients);
        if ($recipientsJson === false) {
            throw new RuntimeException("Could not encode reminder recipients.");
        }

        $stmt = $pdo->prepare(
            "INSERT INTO note_reminders
             (owner_id, note_id, note_title, email_subject, recipients_json, scheduled_at, status)
             VALUES (?, ?, ?, ?, ?, ?, 'scheduled')"
        );
        $stmt->execute([
            $tokenData['id'],
            $noteId,
            $noteTitle,
            'DryPad note reminder: ' . $noteTitle,
            $recipientsJson,
            $scheduledAtUtc->format('Y-m-d H:i:s')
        ]);

        $stmt = $pdo->prepare(
            "SELECT id, note_id, note_title, recipients_json, scheduled_at, status, created_at
             FROM note_reminders WHERE id = ? AND owner_id = ?"
        );
        $stmt->execute([$pdo->lastInsertId(), $tokenData['id']]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$row) {
            throw new RuntimeException("Could not load the saved reminder.");
        }
        echo json_encode([
            "success" => true,
            "reminder" => self::formatReminder($row, $validatedRecipients)
        ]);
    }

    public static function deleteReminder(PDO $pdo, array $data, array $tokenData) {
        $id = isset($data['id']) ? (string)$data['id'] : '';
        if (!ctype_digit($id) || (int)$id < 1) {
            echo json_encode(["success" => false, "error" => "Invalid reminder."]);
            return;
        }

        $stmt = $pdo->prepare(
            "DELETE FROM note_reminders WHERE id = ? AND owner_id = ? AND status <> 'sending'"
        );
        $stmt->execute([$id, $tokenData['id']]);
        if ($stmt->rowCount() < 1) {
            echo json_encode(["success" => false, "error" => "Reminder not found or email delivery has already started."]);
            return;
        }
        echo json_encode(["success" => true]);
    }

    private static function formatReminder(array $row, array $recipients) {
        $scheduledAt = new DateTimeImmutable($row['scheduled_at'], new DateTimeZone('UTC'));
        $createdAt = new DateTimeImmutable($row['created_at'], new DateTimeZone('UTC'));
        return [
            "id" => (string)$row['id'],
            "noteId" => (string)$row['note_id'],
            "noteTitle" => $row['note_title'],
            "emailSubject" => 'DryPad note reminder: ' . $row['note_title'],
            "recipients" => $recipients,
            "scheduledAt" => $scheduledAt->format(DateTimeInterface::ATOM),
            "createdAt" => $createdAt->format(DateTimeInterface::ATOM),
            "emailStatus" => $row['status']
        ];
    }
}
?>
