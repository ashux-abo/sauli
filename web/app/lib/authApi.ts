import { request } from "./api"

export interface AuthUser {
  id: string
  username: string
  email: string
  onboarding_completed: boolean
  created_at?: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  email: string
  password: string
}

export interface UpdateAccountInput {
  username?: string
  email?: string
  password?: string
}

export interface CompleteOnboardingInput {
  username: string
}

export function register(input: RegisterInput) {
  return request<AuthUser>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export function login(input: LoginInput) {
  return request<AuthUser>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export function fetchMe() {
  return request<AuthUser>("/api/auth/me")
}

export function updateAccount(input: UpdateAccountInput) {
  return request<AuthUser>("/api/auth/me", {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}

export function completeOnboarding(input: CompleteOnboardingInput) {
  return request<AuthUser>("/api/auth/onboarding/complete", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export function logout() {
  return request<{ ok: boolean }>("/api/auth/logout", {
    method: "POST",
  })
}
