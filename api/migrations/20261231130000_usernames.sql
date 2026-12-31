ALTER TABLE users ADD COLUMN username text;

UPDATE users
SET username = COALESCE(NULLIF(split_part(email, '@', 1), ''), 'User')
WHERE username IS NULL;

ALTER TABLE users ALTER COLUMN username SET NOT NULL;
