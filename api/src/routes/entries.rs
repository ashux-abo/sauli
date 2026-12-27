use crate::db::AppState;
use axum::{Router, extract::Path, routing::get};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(list_entries).post(create_entries))
        .route("/{id}", get(get_entries_by_id).put(update_entries))
}

async fn list_entries() -> &'static str {
    "Get Entries"
}

async fn create_entries() -> &'static str {
    "Create Entries"
}

async fn get_entries_by_id(Path(id): Path<u32>) -> String {
    format!("Get entries by id")
}

async fn update_entries() -> &'static str {
    "Update Entries"
}
