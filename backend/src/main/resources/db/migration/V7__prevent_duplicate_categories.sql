-- Prevent duplicate category names for the same user.
-- Comparison ignores leading/trailing spaces and letter case.

CREATE UNIQUE INDEX uq_categories_user_normalized_name
ON categories (user_id, LOWER(BTRIM(name)));