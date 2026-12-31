import type { Route } from "./+types/login"
import { AuthForm } from "~/components/auth/AuthForm"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Sign in · Sauli" },
    { name: "description", content: "Sign in to your Sauli account." },
  ]
}

export default function Login() {
  return <AuthForm mode="login" />
}
