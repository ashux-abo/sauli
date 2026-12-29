use crate::{
    db::AppState,
    models::{People, PeopleInput, PeoplePatch},
};
use axum::{
    Json, Router,
    extract::{Path, State},
    http::StatusCode,
    routing::get,
};
use uuid::Uuid;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(list_people).post(create_people))
        .route(
            "/{id}",
            get(get_people).put(update_people).patch(patch_people),
        )
}

async fn list_people(
    State(state): State<AppState>,
) -> Result<Json<Vec<People>>, (StatusCode, &'static str)> {
    let result = sqlx::query_as::<_, People>(
        "SELECT id, name, share_token, archived_at FROM people
        WHERE archived_at IS NULL
        ORDER BY name",
    )
    .fetch_all(&state.db)
    .await
    .map_err(|_| (StatusCode::INTERNAL_SERVER_ERROR, "Database error."))?;

    Ok(Json(result))
}

async fn get_people(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<People>, (StatusCode, &'static str)> {
    let person = sqlx::query_as::<_, People>(
        "SELECT id, name, share_token, archived_at FROM people WHERE id = $1",
    )
    .bind(id)
    .fetch_optional(&state.db)
    .await
    .map_err(|_| (StatusCode::INTERNAL_SERVER_ERROR, "Database Error"))?
    .ok_or((StatusCode::NOT_FOUND, "Person not found."))?;

    Ok(Json(person))
}

async fn create_people(
    State(state): State<AppState>,
    Json(people): Json<PeopleInput>,
) -> Result<(StatusCode, Json<People>), (StatusCode, &'static str)> {
    let name = people.name.trim();

    if name.is_empty() {
        return Err((StatusCode::BAD_REQUEST, "Name cannot be blank."));
    }

    let person = sqlx::query_as::<_, People>(
        "INSERT INTO people (name) VALUES ($1)
        RETURNING id, name, share_token, archived_at",
    )
    .bind(name)
    .fetch_one(&state.db)
    .await
    .map_err(|e| {
        eprintln!("create_people failed: {e}");
        (StatusCode::INTERNAL_SERVER_ERROR, "Database Error.")
    })?;

    Ok((StatusCode::CREATED, Json(person)))
}

async fn update_people(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(people): Json<PeopleInput>,
) -> Result<&'static str, (StatusCode, &'static str)> {
    let name = people.name.trim();

    if name.is_empty() {
        return Err((StatusCode::BAD_REQUEST, "Name cannot be blank."));
    }

    let result = sqlx::query("UPDATE people SET name = $1 WHERE id = $2")
        .bind(name)
        .bind(id)
        .execute(&state.db)
        .await
        .map_err(|_| (StatusCode::INTERNAL_SERVER_ERROR, "Database error"))?;

    if result.rows_affected() == 0 {
        return Err((StatusCode::NOT_FOUND, "person not found"));
    }

    Ok("Successfully Updated")
}

async fn patch_people(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(input): Json<PeoplePatch>,
) -> Result<Json<People>, (StatusCode, &'static str)> {
    let name = input.name.as_deref().map(str::trim);

    if name == Some("") {
        return Err((StatusCode::BAD_REQUEST, "Name cannot be blank."));
    }

    let person = sqlx::query_as::<_, People>(include_str!("../sql/patch_people.sql"))
        .bind(name)
        .bind(input.archived)
        .bind(id)
        .fetch_optional(&state.db)
        .await
        .map_err(|e| {
            eprintln!("patch_people failed: {e}");
            (StatusCode::INTERNAL_SERVER_ERROR, "Database Error.")
        })?
        .ok_or((StatusCode::NOT_FOUND, "Person not found."))?;

    Ok(Json(person))
}
