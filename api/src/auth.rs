use crate::{
    db::AppState,
    models::{AuthInput, User},
};
use argon2::{
    Argon2,
    password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
};
use rand_core::OsRng;
use axum::{
    Json, Router,
    extract::FromRequestParts,
    http::{HeaderMap, HeaderValue, StatusCode, header, request::Parts},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use chrono::{Duration, Utc};
use sha2::{Digest, Sha256};
use sqlx::FromRow;
use uuid::Uuid;

type ApiError = (StatusCode, &'static str);

const SESSION_COOKIE: &str = "sauli_session";
const SESSION_DAYS: i64 = 30;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/register", post(register))
        .route("/login", post(login))
        .route("/logout", post(logout))
        .route("/me", get(me))
}

#[derive(Debug, serde::Serialize, FromRow)]
pub struct AuthUser {
    pub id: Uuid,
    pub email: String,
}

#[derive(Debug, FromRow)]
struct UserWithHash {
    id: Uuid,
    email: String,
    password_hash: String,
    created_at: chrono::DateTime<Utc>,
}

fn db_error(_: sqlx::Error) -> ApiError {
    (StatusCode::INTERNAL_SERVER_ERROR, "Database error.")
}

fn hash_token(token: &str) -> String {
    hex::encode(Sha256::digest(token.as_bytes()))
}

fn hash_password(password: &str) -> Result<String, String> {
    let salt = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(password.as_bytes(), &salt)
        .map(|hash| hash.to_string())
        .map_err(|_| "Could not hash password.".to_string())
}

fn verify_password(password: &str, hash: &str) -> bool {
    PasswordHash::new(hash)
        .map(|parsed| {
            Argon2::default()
                .verify_password(password.as_bytes(), &parsed)
                .is_ok()
        })
        .unwrap_or(false)
}

fn normalize_email(email: &str) -> String {
    email.trim().to_lowercase()
}

fn valid_email(email: &str) -> bool {
    let mut parts = email.split('@');
    let (Some(local), Some(domain), None) = (parts.next(), parts.next(), parts.next()) else {
        return false;
    };
    !local.is_empty() && domain.contains('.') && !domain.starts_with('.') && !domain.ends_with('.')
}

fn cookie_secure() -> bool {
    std::env::var("COOKIE_SECURE")
        .map(|value| value.eq_ignore_ascii_case("true") || value == "1")
        .unwrap_or(false)
}

fn session_cookie(token: &str) -> String {
    let max_age = SESSION_DAYS * 24 * 60 * 60;
    let secure = if cookie_secure() { "; Secure" } else { "" };
    format!(
        "{SESSION_COOKIE}={token}; HttpOnly; SameSite=Lax; Path=/; Max-Age={max_age}{secure}"
    )
}

fn clear_session_cookie() -> String {
    let secure = if cookie_secure() { "; Secure" } else { "" };
    format!("{SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0{secure}")
}

fn session_token_from_headers(headers: &HeaderMap) -> Option<String> {
    for value in headers.get_all(header::COOKIE) {
        let Ok(cookie_text) = value.to_str() else {
            continue;
        };
        for part in cookie_text.split(';') {
            let mut kv = part.trim().splitn(2, '=');
            if let (Some(name), Some(value)) = (kv.next(), kv.next()) {
                if name == SESSION_COOKIE && !value.is_empty() {
                    return Some(value.to_string());
                }
            }
        }
    }
    None
}

fn response_with_cookie<T: serde::Serialize>(
    status: StatusCode,
    cookie: String,
    body: T,
) -> Response {
    let mut response = Json(body).into_response();
    *response.status_mut() = status;
    if let Ok(value) = HeaderValue::from_str(&cookie) {
        response.headers_mut().insert(header::SET_COOKIE, value);
    }
    response
}

async fn create_session(state: &AppState, user_id: Uuid) -> Result<String, ApiError> {
    let token = format!(
        "{}{}",
        Uuid::new_v4().simple(),
        Uuid::new_v4().simple()
    );
    let expires_at = Utc::now() + Duration::days(SESSION_DAYS);

    sqlx::query("INSERT INTO sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)")
        .bind(user_id)
        .bind(hash_token(&token))
        .bind(expires_at)
        .execute(&state.db)
        .await
        .map_err(db_error)?;

    Ok(token)
}

impl FromRequestParts<AppState> for AuthUser {
    type Rejection = ApiError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let token = session_token_from_headers(&parts.headers)
            .ok_or((StatusCode::UNAUTHORIZED, "Please sign in to continue."))?;

        let user = sqlx::query_as::<_, AuthUser>(
            "SELECT u.id, u.email
             FROM sessions s
             JOIN users u ON u.id = s.user_id
             WHERE s.token_hash = $1 AND s.expires_at > now()",
        )
        .bind(hash_token(&token))
        .fetch_optional(&state.db)
        .await
        .map_err(db_error)?
        .ok_or((StatusCode::UNAUTHORIZED, "Please sign in to continue."))?;

        Ok(user)
    }
}

async fn register(
    axum::extract::State(state): axum::extract::State<AppState>,
    Json(input): Json<AuthInput>,
) -> Result<Response, ApiError> {
    let email = normalize_email(&input.email);
    if email.is_empty() {
        return Err((StatusCode::BAD_REQUEST, "Email is required."));
    }
    if !valid_email(&email) {
        return Err((StatusCode::BAD_REQUEST, "Enter a valid email address."));
    }
    if input.password.len() < 8 {
        return Err((
            StatusCode::BAD_REQUEST,
            "Password must be at least 8 characters.",
        ));
    }

    let exists = sqlx::query_scalar::<_, bool>("SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)")
        .bind(&email)
        .fetch_one(&state.db)
        .await
        .map_err(db_error)?;
    if exists {
        return Err((
            StatusCode::CONFLICT,
            "An account with this email already exists.",
        ));
    }

    let password = input.password.clone();
    let password_hash = tokio::task::spawn_blocking(move || hash_password(&password))
        .await
        .map_err(|_| (StatusCode::INTERNAL_SERVER_ERROR, "Could not hash password."))?
        .map_err(|_| (StatusCode::INTERNAL_SERVER_ERROR, "Could not hash password."))?;

    let user = sqlx::query_as::<_, User>(
        "INSERT INTO users (email, password_hash) VALUES ($1, $2)
         RETURNING id, email, created_at",
    )
    .bind(&email)
    .bind(&password_hash)
    .fetch_one(&state.db)
    .await
    .map_err(db_error)?;

    let token = create_session(&state, user.id).await?;
    let cookie = session_cookie(&token);
    Ok(response_with_cookie(StatusCode::CREATED, cookie, user))
}

async fn login(
    axum::extract::State(state): axum::extract::State<AppState>,
    Json(input): Json<AuthInput>,
) -> Result<Response, ApiError> {
    let email = normalize_email(&input.email);

    let user = sqlx::query_as::<_, UserWithHash>(
        "SELECT id, email, password_hash, created_at FROM users WHERE email = $1",
    )
    .bind(&email)
    .fetch_optional(&state.db)
    .await
    .map_err(db_error)?;

    let Some(user) = user else {
        return Err((StatusCode::UNAUTHORIZED, "Invalid email or password."));
    };

    let password = input.password;
    let password_hash = user.password_hash.clone();
    let valid = tokio::task::spawn_blocking(move || verify_password(&password, &password_hash))
        .await
        .map_err(|_| (StatusCode::INTERNAL_SERVER_ERROR, "Could not verify password."))?;

    if !valid {
        return Err((StatusCode::UNAUTHORIZED, "Invalid email or password."));
    }

    let token = create_session(&state, user.id).await?;
    let cookie = session_cookie(&token);
    let body = User {
        id: user.id,
        email: user.email,
        created_at: user.created_at,
    };
    Ok(response_with_cookie(StatusCode::OK, cookie, body))
}

async fn logout(
    axum::extract::State(state): axum::extract::State<AppState>,
    headers: HeaderMap,
) -> Result<Response, ApiError> {
    if let Some(token) = session_token_from_headers(&headers) {
        sqlx::query("DELETE FROM sessions WHERE token_hash = $1")
            .bind(hash_token(&token))
            .execute(&state.db)
            .await
            .map_err(db_error)?;
    }

    let cookie = clear_session_cookie();
    Ok(response_with_cookie(
        StatusCode::OK,
        cookie,
        serde_json::json!({ "ok": true }),
    ))
}

async fn me(user: AuthUser) -> Json<AuthUser> {
    Json(user)
}
