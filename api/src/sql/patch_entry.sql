UPDATE entries SET
    amount_centavos = COALESCE($1, amount_centavos),
    note = COALESCE($2, note),
    returned_at = CASE
        WHEN $3 IS TRUE THEN COALESCE(returned_at, now())
        WHEN $3 IS FALSE THEN NULL
        ELSE returned_at
    END
WHERE id = $4
RETURNING *
