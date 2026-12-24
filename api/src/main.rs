mod db;
mod models;

use axum::extract::State;
use axum::{Router, routing::get};

#[tokio::main]
async fn main() {
    let pool = db::connect().await;
    let state = db::AppState { db: pool };

    //build application with a single route
    let app = Router::new()
        .route("/", get(|| async { "Hello, World" }))
        .route("/api/health", get(health))
        .with_state(state);
    //listen to port 3000
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

async fn health(State(state): State<db::AppState>) -> &'static str {
    match sqlx::query("select 1").execute(&state.db).await {
        Ok(_) => "ok",
        Err(_) => "database unreachable",
    }
}
