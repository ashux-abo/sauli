use chrono::{DateTime, NaiveDate, Utc};
use serde::Deserialize;
use serde::Serialize;
use uuid::Uuid;

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct User {
    pub id: Uuid,
    pub username: String,
    pub email: String,
    pub onboarding_completed: bool,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct RegisterInput {
    pub email: String,
    pub password: String,
}

#[derive(Debug, Deserialize)]
pub struct CompleteOnboardingInput {
    pub username: String,
}

#[derive(Debug, Deserialize)]
pub struct LoginInput {
    pub email: String,
    pub password: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateAccountInput {
    pub username: Option<String>,
    pub email: Option<String>,
    pub password: Option<String>,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct People {
    pub id: Uuid,
    pub name: String,
    pub share_token: Option<String>,
    pub archived_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Deserialize)]
pub struct PeopleInput {
    pub name: String,
}

#[derive(Debug, Deserialize)]
pub struct PeoplePatch {
    pub name: Option<String>,
    pub archived: Option<bool>,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct Entry {
    pub id: Uuid,
    pub person_id: Uuid,
    pub direction: String,
    #[serde(rename = "type")]
    #[sqlx(rename = "type")]
    pub entry_type: String,
    pub amount_centavos: Option<i64>,
    pub note: String,
    pub entry_date: NaiveDate,
    pub due_date: Option<NaiveDate>,
    pub returned_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Deserialize)]
pub struct EntryInput {
    pub direction: String,
    #[serde(rename = "type")]
    pub entry_type: String,
    pub amount_centavos: Option<i64>,
    pub note: String,
    pub entry_date: Option<NaiveDate>,
    pub due_date: Option<NaiveDate>,
}

#[derive(Debug, Deserialize)]
pub struct EntryPatch {
    pub amount_centavos: Option<i64>,
    pub note: Option<String>,
    pub returned: Option<bool>,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct Payment {
    pub id: Uuid,
    pub entry_id: Uuid,
    pub amount_centavos: Option<i64>,
    pub note: Option<String>,
    pub created_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Deserialize)]
pub struct PaymentInput {
    pub amount_centavos: i64,
    pub note: Option<String>,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct PaymentWithDetails {
    pub id: Uuid,
    pub entry_id: Uuid,
    pub person_id: Uuid,
    pub person_name: String,
    pub direction: String,
    pub amount_centavos: i64,
    pub note: Option<String>,
    pub created_at: DateTime<Utc>,
}
