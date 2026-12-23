use axum::{Router, routing::get};

#[tokio::main]
async fn main() {
    //build application with a single route
    let app = Router::new()
        .route("/", get(|| async { "Hello, World" }))
        .route("/api/health", get(health));
    //listen to port 3000
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

async fn health() -> &'static str {
    "Health Check"
}
