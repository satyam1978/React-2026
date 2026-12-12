<?php
class ShareController {
    public static function createShare(PDO $pdo, array $data, array $tokenData) {
        $noteIds = $data['note_ids'] ?? null;
        $permission = $data['permission'] ?? null;
        $sharedNotes = $data['shared_notes'] ?? [];

        if (!is_array($noteIds) || count($noteIds) < 1 || count($noteIds) > 100) {
            echo json_encode(["success" => false, "error" => "Select between 1 and 100 notes to share."]);
            return;
        }
        if (!in_array($permission, ['read', 'write'], true)) {
            echo json_encode(["success" => false, "error" => "Invalid sharing permission."]);
            return;
        }
        if (!is_array($sharedNotes)) {
            echo json_encode(["success" => false, "error" => "Invalid shared note data."]);
            return;
        }

        $ids = [];
        foreach ($noteIds as $id) {
            $id = (string)$id;
            if (!ctype_digit($id) || (int)$id < 1) {
                echo json_encode(["success" => false, "error" => "Invalid note selection."]);
                return;
            }
            $ids[$id] = $id;
        }
        $ids = array_values($ids);

        $expiresAt = null;
        if (isset($data['expires_at']) && $data['expires_at'] !== null) {
            if (!is_string($data['expires_at']) || trim($data['expires_at']) === '') {
                echo json_encode(["success" => false, "error" => "Invalid share expiration."]);
                return;
            }
            $expiry = new DateTimeImmutable($data['expires_at']);
            $now = new DateTimeImmutable('now', new DateTimeZone('UTC'));
            if ($expiry <= $now) {
                echo json_encode(["success" => false, "error" => "Share expiration must be in the future."]);
                return;
            }
            $expiresAt = $expiry->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s');
        }

        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmt = $pdo->prepare(
            "SELECT id, title, content, color, date, is_important, is_deleted, is_encrypted
             FROM notes WHERE user_id = ? AND id IN ($placeholders)"
        );
        $stmt->execute(array_merge([$tokenData['id']], $ids));
        $ownedNotes = $stmt->fetchAll(PDO::FETCH_ASSOC);
        if (count($ownedNotes) !== count($ids)) {
            echo json_encode(["success" => false, "error" => "One or more selected notes are unavailable."]);
            return;
        }

        $clearContents = [];
        foreach ($sharedNotes as $sharedNote) {
            if (is_array($sharedNote) && isset($sharedNote['id']) && is_string($sharedNote['content'] ?? null)) {
                $clearContents[(string)$sharedNote['id']] = $sharedNote['content'];
            }
        }

        $snapshot = [];
        foreach ($ownedNotes as $note) {
            if ((bool)$note['is_deleted']) {
                echo json_encode(["success" => false, "error" => "Deleted notes cannot be shared."]);
                return;
            }

            $id = (string)$note['id'];
            if (
                (bool)$note['is_encrypted'] &&
                (!array_key_exists($id, $clearContents) ||
                    strpos($clearContents[$id], '[Locked - Enter PIN]') !== false ||
                    strpos($clearContents[$id], '[Decryption Failed]') !== false)
            ) {
                echo json_encode(["success" => false, "error" => "Unlock encrypted notes before sharing them."]);
                return;
            }

            $snapshot[] = [
                "id" => $id,
                "title" => $note['title'],
                "content" => (bool)$note['is_encrypted'] ? $clearContents[$id] : $note['content'],
                "color" => $note['color'],
                "date" => $note['date'],
                "isImportant" => (bool)$note['is_important']
            ];
        }

        $notesJson = json_encode($snapshot);
        if ($notesJson === false) {
            throw new RuntimeException("Could not encode shared notes.");
        }

        $shareToken = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $shareToken);
        $stmt = $pdo->prepare(
            "INSERT INTO note_shares (owner_id, token_hash, permission, expires_at, notes_json)
             VALUES (?, ?, ?, ?, ?)"
        );
        $stmt->execute([$tokenData['id'], $tokenHash, $permission, $expiresAt, $notesJson]);

        echo json_encode(["success" => true, "token" => $shareToken]);
    }

    public static function getSharedNotes(PDO $pdo, array $data) {
        $share = self::findActiveShare($pdo, $data['token'] ?? null);
        if (!$share) {
            echo json_encode(["success" => false, "error" => "This share link is invalid or has expired."]);
            return;
        }

        $notes = json_decode($share['notes_json'], true);
        if (!is_array($notes)) {
            throw new RuntimeException("Stored share data is invalid.");
        }

        echo json_encode([
            "success" => true,
            "permission" => $share['permission'],
            "notes" => $notes
        ]);
    }

    public static function saveSharedNote(PDO $pdo, array $data) {
        $share = self::findActiveShare($pdo, $data['token'] ?? null);
        if (!$share) {
            echo json_encode(["success" => false, "error" => "This share link is invalid or has expired."]);
            return;
        }
        if ($share['permission'] !== 'write') {
            echo json_encode(["success" => false, "error" => "This share link is read-only."]);
            return;
        }

        $noteId = isset($data['note_id']) ? (string)$data['note_id'] : '';
        $title = $data['title'] ?? null;
        $content = $data['content'] ?? null;
        if ($noteId === '' || !is_string($title) || !is_string($content) ||
            strlen($title) > 1020 || strlen($content) > 1000000) {
            echo json_encode(["success" => false, "error" => "Invalid shared note update."]);
            return;
        }

        $notes = json_decode($share['notes_json'], true);
        if (!is_array($notes)) {
            throw new RuntimeException("Stored share data is invalid.");
        }

        $found = false;
        foreach ($notes as &$note) {
            if ((string)($note['id'] ?? '') === $noteId) {
                $note['title'] = $title;
                $note['content'] = $content;
                $found = true;
                break;
            }
        }
        unset($note);
        if (!$found) {
            echo json_encode(["success" => false, "error" => "That note is not part of this share."]);
            return;
        }

        $notesJson = json_encode($notes);
        if ($notesJson === false) {
            throw new RuntimeException("Could not encode shared notes.");
        }

        $stmt = $pdo->prepare("UPDATE note_shares SET notes_json = ? WHERE id = ?");
        $stmt->execute([$notesJson, $share['id']]);
        echo json_encode(["success" => true, "notes" => $notes]);
    }

    private static function findActiveShare(PDO $pdo, $token) {
        if (!is_string($token) || !preg_match('/^[a-f0-9]{64}$/', $token)) {
            return false;
        }

        $stmt = $pdo->prepare(
            "SELECT id, permission, expires_at, notes_json FROM note_shares WHERE token_hash = ? LIMIT 1"
        );
        $stmt->execute([hash('sha256', $token)]);
        $share = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$share) {
            return false;
        }

        if ($share['expires_at'] !== null) {
            $expiry = new DateTimeImmutable($share['expires_at'], new DateTimeZone('UTC'));
            if ($expiry <= new DateTimeImmutable('now', new DateTimeZone('UTC'))) {
                return false;
            }
        }
        return $share;
    }
}
?>
