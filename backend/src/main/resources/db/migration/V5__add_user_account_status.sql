ALTER TABLE users
ADD COLUMN account_status VARCHAR(20)
NOT NULL DEFAULT 'ACTIVE';

ALTER TABLE users
ADD CONSTRAINT chk_users_account_status
CHECK (account_status IN ('ACTIVE', 'DISABLED'));