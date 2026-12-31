ALTER TABLE users
ADD COLUMN onboarding_completed boolean NOT NULL DEFAULT false;

-- Accounts that existed before onboarding was added are considered set up.
UPDATE users SET onboarding_completed = true;
