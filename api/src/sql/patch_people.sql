UPDATE people set
    name = COALESCE($1, name),
    archived_at = CASE
        WHEN $2 IS TRUE THEN COALESCE(archived_at, now())
        WHEN $2 IS FALSE THEN NULL
        ELSE archived_at
        END
    WHERE id = $3 AND user_id = $4
    RETURNING id, name, share_token, archived_at
