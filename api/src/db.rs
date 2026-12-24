use sqlx::{PgPool, postgres::PgPoolOptions};

use dotenvy::dotenv;

#[derive(Clone)]
pub struct AppState {
    pub db: PgPool,
}

pub async fn connect() -> PgPool {
    dotenv().ok();
    let database_url = std::env::var("DATABASE_URL").expect("DATABASE_URL should be configured.");

    let pool = PgPoolOptions::new()
        .connect(&database_url)
        .await
        .expect("Failed to connect to a database.");

    sqlx::migrate!("./migrations")
        .run(&pool)
        .await
        .expect("Failed to run migrations.");

    pool
}
