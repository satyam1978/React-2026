# DryPad backend setup

## Reminder email delivery

1. Run `schema.sql` once against the DryPad database to create the share and reminder tables.
2. Configure the SMTP account used by `utils/mailer.php`.
3. Configure the hosting provider's cron scheduler to run this command every minute:

   ```sh
   php /path/to/drypad_backend/reminder_worker.php
   ```

The worker is CLI-only. It sends due reminder emails and updates their status. The API stores reminders in UTC and only allows users to access reminders attached to their own account and active notes.

## Notes assistant

1. For a fresh database, run `schema.sql`. If the existing share and reminder tables are already installed, run only the `CREATE TABLE assistant_messages` statement from that file.
2. Set `GEMINI_API_KEY` in the PHP hosting environment. Optionally set `GEMINI_MODEL`; it defaults to `gemini-2.5-flash`.
3. Ensure the PHP cURL extension is enabled.

Assistant exchanges are stored as readable text per signed-in account in `assistant_messages`. The server records UTC timestamps along with the browser's locale and timezone; it does not collect device coordinates. Questions and active-note context are sent to Google Gemini. Successful exchanges are retained until the user clears their assistant history, so review your hosting and Gemini data-retention policies before production use.
