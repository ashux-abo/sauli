use chrono::{DateTime, NaiveDate, Utc};
use serde::Deserialize;
use serde::Serialize;
use uuid::Uuid;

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

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct Entries {
    pub id: Uuid,
    pub person_id: Uuid,
    pub direction: String,
    pub _type: String,
    pub amount_centavos: Option<i64>,
    pub note: String,
    pub entry_date: NaiveDate,
    pub due_date: Option<NaiveDate>,
    pub returned_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct Payments {
    pub id: Uuid,
    pub entry_id: Uuid,
    pub amount_centavos: Option<i64>,
    pub note: Option<String>,
    pub created_at: Option<DateTime<Utc>>,
}
