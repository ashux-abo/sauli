use crate::{
    auth::AuthUser,
    db::AppState,
    models::{Entry, EntryInput, EntryPatch},
};
use axum::{
    Json, Router,
    extract::{Path, State},
    http::StatusCode,
    routing::get,
};
use uuid::Uuid;

type ApiError = (StatusCode, &'static str);

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(list_entries).post(create_entries))
        .route(
            "/{id}",
            get(get_entries_by_id)
                .put(update_entries)
                .patch(patch_entry),
        )
}

pub fn all_router() -> Router<AppState> {
    Router::new().route("/", get(list_all_entries))
}

fn db_error(_: sqlx::Error) -> ApiError {
    (StatusCode::INTERNAL_SERVER_ERROR, "database error")
}

fn validate(input: &EntryInput) -> Result<(), ApiError> {
    if input.direction.trim().is_empty() || input.entry_type.trim().is_empty() {
        return Err((StatusCode::BAD_REQUEST, "direction and type are required"));
    }
    if input.amount_centavos.is_some_and(|amount| amount <= 0) {
        return Err((StatusCode::BAD_REQUEST, "amount must be positive"));
    }
    Ok(())
}

async fn owns_person(state: &AppState, person_id: Uuid, user_id: Uuid) -> Result<bool, ApiError> {
    let exists = sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS(SELECT 1 FROM people WHERE id = $1 AND user_id = $2)",
    )
    .bind(person_id)
    .bind(user_id)
    .fetch_one(&state.db)
    .await
    .map_err(db_error)?;

    Ok(exists)
}

async fn list_entries(
    State(state): State<AppState>,
    user: AuthUser,
    Path(person_id): Path<Uuid>,
) -> Result<Json<Vec<Entry>>, ApiError> {
    let entries = sqlx::query_as::<_, Entry>(
        "SELECT e.* FROM entries e
         JOIN people p ON p.id = e.person_id
         WHERE e.person_id = $1 AND p.user_id = $2
         ORDER BY e.entry_date DESC",
    )
    .bind(person_id)
    .bind(user.id)
    .fetch_all(&state.db)
    .await
    .map_err(db_error)?;

    Ok(Json(entries))
}

async fn list_all_entries(
    State(state): State<AppState>,
    user: AuthUser,
) -> Result<Json<Vec<Entry>>, ApiError> {
    let entries = sqlx::query_as::<_, Entry>(
        "SELECT e.* FROM entries e
         JOIN people p ON p.id = e.person_id
         WHERE p.archived_at IS NULL AND p.user_id = $1
         ORDER BY e.entry_date DESC",
    )
    .bind(user.id)
    .fetch_all(&state.db)
    .await
    .map_err(db_error)?;

    Ok(Json(entries))
}

async fn create_entries(
    State(state): State<AppState>,
    user: AuthUser,
    Path(person_id): Path<Uuid>,
    Json(input): Json<EntryInput>,
) -> Result<(StatusCode, Json<Entry>), ApiError> {
    validate(&input)?;

    if !owns_person(&state, person_id, user.id).await? {
        return Err((StatusCode::NOT_FOUND, "Person not found."));
    }

    let entry = sqlx::query_as::<_, Entry>(include_str!("../sql/insert_entry.sql"))
        .bind(Uuid::new_v4())
        .bind(person_id)
        .bind(input.direction)
        .bind(input.entry_type)
        .bind(input.amount_centavos)
        .bind(input.note)
        .bind(input.entry_date)
        .bind(input.due_date)
        .fetch_one(&state.db)
        .await
        .map_err(|e| {
            eprintln!("INSERT FAILED: {e}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                "Insert failed, check terminal.",
            )
        })?;

    Ok((StatusCode::CREATED, Json(entry)))
}

async fn get_entries_by_id(
    State(state): State<AppState>,
    user: AuthUser,
    Path((person_id, id)): Path<(Uuid, Uuid)>,
) -> Result<Json<Entry>, ApiError> {
    let entry = sqlx::query_as::<_, Entry>(
        "SELECT e.* FROM entries e
         JOIN people p ON p.id = e.person_id
         WHERE e.id = $1 AND e.person_id = $2 AND p.user_id = $3",
    )
    .bind(id)
    .bind(person_id)
    .bind(user.id)
    .fetch_optional(&state.db)
    .await
    .map_err(db_error)?
    .ok_or((StatusCode::NOT_FOUND, "entry not found"))?;

    Ok(Json(entry))
}

async fn update_entries(
    State(state): State<AppState>,
    user: AuthUser,
    Path((person_id, id)): Path<(Uuid, Uuid)>,
    Json(input): Json<EntryInput>,
) -> Result<Json<Entry>, ApiError> {
    validate(&input)?;

    let entry = sqlx::query_as::<_, Entry>(
        "UPDATE entries
         SET direction = $1, type = $2, amount_centavos = $3,
             note = $4, entry_date = $5, due_date = $6
         WHERE id = $7 AND person_id = $8
           AND EXISTS (SELECT 1 FROM people WHERE id = $8 AND user_id = $9)
         RETURNING *",
    )
    .bind(input.direction)
    .bind(input.entry_type)
    .bind(input.amount_centavos)
    .bind(input.note)
    .bind(input.entry_date)
    .bind(input.due_date)
    .bind(id)
    .bind(person_id)
    .bind(user.id)
    .fetch_optional(&state.db)
    .await
    .map_err(db_error)?
    .ok_or((StatusCode::NOT_FOUND, "entry not found"))?;

    Ok(Json(entry))
}

async fn patch_entry(
    State(state): State<AppState>,
    user: AuthUser,
    Path((person_id, id)): Path<(Uuid, Uuid)>,
    Json(input): Json<EntryPatch>,
) -> Result<Json<Entry>, ApiError> {
    let note = input.note.as_deref().map(str::trim);

    if note == Some("") {
        return Err((StatusCode::BAD_REQUEST, "Note cannot be empty."));
    }

    let mut tx = state.db.begin().await.map_err(db_error)?;

    let current = sqlx::query_scalar::<_, Option<i64>>(
        "SELECT amount_centavos FROM entries
         WHERE id = $1 AND person_id = $2
           AND EXISTS (SELECT 1 FROM people WHERE id = $2 AND user_id = $3)
         FOR UPDATE",
    )
    .bind(id)
    .bind(person_id)
    .bind(user.id)
    .fetch_optional(&mut *tx)
    .await
    .map_err(|e| {
        eprintln!("Select amount centavos failed: {e}");
        (StatusCode::BAD_REQUEST, "Failed to request.")
    })?
    .ok_or((StatusCode::NOT_FOUND, "Entry not found."))?;

    if let Some(amount) = input.amount_centavos {
        let paid = sqlx::query_scalar::<_, i64>(
            "SELECT COALESCE(SUM(amount_centavos), 0)::BIGINT
             FROM payments WHERE entry_id = $1
            ",
        )
        .bind(id)
        .fetch_one(&mut *tx)
        .await
        .map_err(db_error)?;

        if current.is_none() || amount <= 0 || amount < paid {
            return Err((StatusCode::BAD_REQUEST, "Invalid amount."));
        }
    }

    let entry = sqlx::query_as::<_, Entry>(include_str!("../sql/patch_entry.sql"))
        .bind(input.amount_centavos)
        .bind(note)
        .bind(input.returned)
        .bind(id)
        .fetch_one(&mut *tx)
        .await
        .map_err(|e| {
            eprint!("Failed to patch entry.{e}");
            (StatusCode::INTERNAL_SERVER_ERROR, "Database Error.")
        })?;

    tx.commit().await.map_err(db_error)?;

    Ok(Json(entry))
}
