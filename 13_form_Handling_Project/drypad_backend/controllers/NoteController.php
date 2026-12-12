<?php
class NoteController {
    public static function getNotes(PDO $pdo, array $tokenData) {
        $stmt = $pdo->prepare("SELECT * FROM notes WHERE user_id = ? ORDER BY id DESC");
        $stmt->execute([$tokenData['id']]);
        $notes = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($notes as &$note) {
            $note['isImportant'] = (bool)$note['is_important'];
            $note['isDeleted'] = (bool)$note['is_deleted'];
            $note['isEncrypted'] = (bool)$note['is_encrypted'];
        }
        echo json_encode(["success" => true, "notes" => $notes]);
    }

    public static function saveNote(PDO $pdo, array $data, array $tokenData) {
        $note = $data['note'];
        $title = sanitize($note['title']);
        $content = $note['content']; 
        $color = sanitize($note['color']);
        $isImp = $note['isImportant'] ? 1 : 0;
        $isDel = $note['isDeleted'] ? 1 : 0;
        $isEnc = $note['isEncrypted'] ? 1 : 0;

        if (isset($note['id']) && $note['id'] !== null) {
            $stmt = $pdo->prepare("UPDATE notes SET title=?, content=?, color=?, is_important=?, is_deleted=?, date=?, is_encrypted=? WHERE id=? AND user_id=?");
            $stmt->execute([$title, $content, $color, $isImp, $isDel, $note['date'], $isEnc, $note['id'], $tokenData['id']]);
            echo json_encode(["success" => true, "id" => $note['id']]);
        } else {
            $stmt = $pdo->prepare("INSERT INTO notes (user_id, title, content, color, is_important, is_deleted, date, is_encrypted) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([$tokenData['id'], $title, $content, $color, $isImp, 0, $note['date'], $isEnc]);
            echo json_encode(["success" => true, "id" => $pdo->lastInsertId()]);
        }
    }

    public static function deleteNote(PDO $pdo, array $data, array $tokenData) {
        $stmt = $pdo->prepare("DELETE FROM notes WHERE id = ? AND user_id = ?");
        $stmt->execute([$data['id'], $tokenData['id']]);
        echo json_encode(["success" => true]);
    }

    public static function deleteAllNotes(PDO $pdo, array $tokenData) {
        $stmt = $pdo->prepare("DELETE FROM notes WHERE user_id = ?");
        $stmt->execute([$tokenData['id']]);
        echo json_encode(["success" => true]);
    }
}
?>