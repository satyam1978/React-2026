CREATE TABLE note_shares (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NOT NULL,
    token_hash CHAR(64) NOT NULL,
    permission ENUM('read', 'write') NOT NULL,
    expires_at DATETIME NULL,
    notes_json LONGTEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_note_shares_token_hash (token_hash),
    KEY idx_note_shares_owner_id (owner_id)
);

CREATE TABLE note_reminders (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NOT NULL,
    note_id BIGINT UNSIGNED NOT NULL,
    note_title VARCHAR(255) NOT NULL,
    email_subject VARCHAR(320) NOT NULL,
    recipients_json TEXT NOT NULL,
    scheduled_at DATETIME NOT NULL,
    status ENUM('scheduled', 'sending', 'sent', 'failed') NOT NULL DEFAULT 'scheduled',
    processing_at DATETIME NULL,
    sent_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_note_reminders_due (status, scheduled_at),
    KEY idx_note_reminders_owner_id (owner_id)
);

CREATE TABLE assistant_messages (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NOT NULL,
    role ENUM('user', 'assistant') NOT NULL,
    message_text LONGTEXT NOT NULL,
    time_zone VARCHAR(64) NOT NULL DEFAULT 'UTC',
    locale VARCHAR(35) NOT NULL DEFAULT 'en',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_assistant_messages_history (owner_id, id)
);
