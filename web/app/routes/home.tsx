import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Sauli" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  return <main>
    <h1>WOW</h1>
  </main>
}
