use crate::{
    auth::AuthUser,
    db::AppState,
    models::{Payment, PaymentInput, PaymentWithDetails},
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
    Router::new().route("/", get(list_payments).post(create_payment))
}

pub fn all_router() -> Router<AppState> {
    Router::new().route("/", get(list_all_payments))
}

fn db_error(_: sqlx::Error) -> ApiError {
    (StatusCode::INTERNAL_SERVER_ERROR, "database error")
}

async fn list_all_payments(
    State(state): State<AppState>,
    user: AuthUser,
) -> Result<Json<Vec<PaymentWithDetails>>, ApiError> {
    let payments = sqlx::query_as::<_, PaymentWithDetails>(
        "SELECT p.id, p.entry_id, e.person_id, pe.name AS person_name, e.direction,
                p.amount_centavos, p.note, p.created_at
         FROM payments p
         JOIN entries e ON e.id = p.entry_id
         JOIN people pe ON pe.id = e.person_id
         WHERE pe.archived_at IS NULL AND pe.user_id = $1
         ORDER BY p.created_at DESC",
    )
    .bind(user.id)
    .fetch_all(&state.db)
    .await
    .map_err(db_error)?;

    Ok(Json(payments))
}

async fn list_payments(
    State(state): State<AppState>,
    user: AuthUser,
    Path((person_id, entry_id)): Path<(Uuid, Uuid)>,
) -> Result<Json<Vec<Payment>>, ApiError> {
    let payments = sqlx::query_as::<_, Payment>(
        "SELECT p.* FROM payments p
         JOIN entries e ON e.id = p.entry_id
         JOIN people pe ON pe.id = e.person_id
         WHERE e.id = $1 AND e.person_id = $2 AND pe.user_id = $3
         ORDER BY p.created_at",
    )
    .bind(entry_id)
    .bind(person_id)
    .bind(user.id)
    .fetch_all(&state.db)
    .await
    .map_err(db_error)?;

    Ok(Json(payments))
}

async fn create_payment(
    State(state): State<AppState>,
    user: AuthUser,
    Path((person_id, entry_id)): Path<(Uuid, Uuid)>,
    Json(input): Json<PaymentInput>,
) -> Result<(StatusCode, Json<Payment>), ApiError> {
    if input.amount_centavos <= 0 {
        return Err((StatusCode::BAD_REQUEST, "amount must be positive"));
    }

    let mut tx = state.db.begin().await.map_err(db_error)?;

    let total = sqlx::query_scalar::<_, Option<i64>>(
        "SELECT e.amount_centavos FROM entries e
         JOIN people p ON p.id = e.person_id
         WHERE e.id = $1 AND e.person_id = $2 AND p.user_id = $3
         FOR UPDATE OF e",
    )
    .bind(entry_id)
    .bind(person_id)
    .bind(user.id)
    .fetch_optional(&mut *tx)
    .await
    .map_err(db_error)?
    .ok_or((StatusCode::NOT_FOUND, "entry not found"))?
    .ok_or((StatusCode::BAD_REQUEST, "entry has no amount to pay"))?;

    let paid = sqlx::query_scalar::<_, i64>(
        "SELECT COALESCE(SUM(amount_centavos), 0)::BIGINT
         FROM payments WHERE entry_id = $1",
    )
    .bind(entry_id)
    .fetch_one(&mut *tx)
    .await
    .map_err(db_error)?;

    if input.amount_centavos > total - paid {
        return Err((StatusCode::CONFLICT, "payment exceeds remaining balance"));
    }

    let payment = sqlx::query_as::<_, Payment>(
        "INSERT INTO payments (id, entry_id, amount_centavos, note, created_at)
         VALUES ($1, $2, $3, $4, now())
         RETURNING *",
    )
    .bind(Uuid::new_v4())
    .bind(entry_id)
    .bind(input.amount_centavos)
    .bind(input.note)
    .fetch_one(&mut *tx)
    .await
    .map_err(db_error)?;

    tx.commit().await.map_err(db_error)?;

    Ok((StatusCode::CREATED, Json(payment)))
}
