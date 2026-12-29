use crate::{
    db::AppState,
    models::{Entry, EntryInput},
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
        .route("/{id}", get(get_entries_by_id).put(update_entries))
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

async fn list_entries(
    State(state): State<AppState>,
    Path(person_id): Path<Uuid>,
) -> Result<Json<Vec<Entry>>, ApiError> {
    let entries = sqlx::query_as::<_, Entry>(
        "SELECT * FROM entries WHERE person_id = $1 ORDER BY entry_date DESC",
    )
    .bind(person_id)
    .fetch_all(&state.db)
    .await
    .map_err(db_error)?;

    Ok(Json(entries))
}

async fn create_entries(
    State(state): State<AppState>,
    Path(person_id): Path<Uuid>,
    Json(input): Json<EntryInput>,
) -> Result<(StatusCode, Json<Entry>), ApiError> {
    validate(&input)?;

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
    Path((person_id, id)): Path<(Uuid, Uuid)>,
) -> Result<Json<Entry>, ApiError> {
    let entry =
        sqlx::query_as::<_, Entry>("SELECT * FROM entries WHERE id = $1 AND person_id = $2")
            .bind(id)
            .bind(person_id)
            .fetch_optional(&state.db)
            .await
            .map_err(db_error)?
            .ok_or((StatusCode::NOT_FOUND, "entry not found"))?;

    Ok(Json(entry))
}

async fn update_entries(
    State(state): State<AppState>,
    Path((person_id, id)): Path<(Uuid, Uuid)>,
    Json(input): Json<EntryInput>,
) -> Result<Json<Entry>, ApiError> {
    validate(&input)?;

    let entry = sqlx::query_as::<_, Entry>(
        "UPDATE entries
         SET direction = $1, type = $2, amount_centavos = $3,
             note = $4, entry_date = $5, due_date = $6
         WHERE id = $7 AND person_id = $8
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
    .fetch_optional(&state.db)
    .await
    .map_err(db_error)?
    .ok_or((StatusCode::NOT_FOUND, "entry not found"))?;

    Ok(Json(entry))
}
