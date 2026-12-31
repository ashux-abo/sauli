import type { Route } from "./+types/register"
import { AuthForm } from "~/components/auth/AuthForm"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Create account · Sauli" },
    { name: "description", content: "Create your Sauli account." },
  ]
}

export default function Register() {
  return <AuthForm mode="register" />
}
