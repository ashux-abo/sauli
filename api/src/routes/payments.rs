use crate::db::AppState;
use axum::{Json, Router, extract::Path, routing::post};
use serde::Deserialize;

#[derive(Deserialize)]
pub struct PaymentRequest {
    amount: f64,
}

pub fn router() -> Router<AppState> {
    Router::new().route("/{id}/payment", post(create_payment))
}

async fn create_payment(Path(id): Path<i32>, Json(body): Json<PaymentRequest>) -> String {
    format!("Person {id} paid {}", body.amount)
}
