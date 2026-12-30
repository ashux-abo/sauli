INSERT INTO entries
    (id, person_id, direction, type, amount_centavos, note, entry_date, due_date)
VALUES
    ($1, $2, $3, $4, $5, $6, COALESCE($7, CURRENT_DATE), $8)
RETURNING *
