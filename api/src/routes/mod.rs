mod entries;
mod payments;
mod people;

use crate::db::AppState;
use axum::Router;

pub fn create_router() -> Router<AppState> {
    Router::new()
        .nest("/api/people", people::router())
        .nest("/api/entries", entries::router().merge(payments::router()))
}
