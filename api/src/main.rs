mod auth;
mod db;
mod models;
mod routes;

use axum::{extract::State, routing::get};

#[tokio::main]
async fn main() {
    let pool = db::connect().await;
    let state = db::AppState { db: pool };

    //build application with a single route
    let app = routes::create_router()
        .route("/health", get(health))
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
