import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  route("onboarding", "routes/onboarding.tsx"),
  layout("./layouts/AppShell.tsx", [
    index("routes/dashboard.tsx"),
    route("home", "routes/home.tsx"),
    route("profile", "routes/profile.tsx"),
  ]),
] satisfies RouteConfig;
