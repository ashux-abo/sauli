mod entries;
mod payments;
mod people;

use crate::db::AppState;
use axum::Router;

pub fn create_router() -> Router<AppState> {
    Router::new()
        .nest("/api/people", people::router()) // people.rs
        .nest("/api/entries", entries::all_router()) // entries.rs (all entries)
        .nest("/api/people/{person_id}/entries", entries::router()) // entries.rs
        .nest(
            "/api/people/{person_id}/entries/{entry_id}/payments",
            payments::router(),
        ) // payments.rs
}
